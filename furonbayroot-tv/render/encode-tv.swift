// TV masters for the menu boards, from 2160x3840 JPEG frames (render/frames.cjs with SCALE=2).
//
//   encode-tv <framesDir> <outBase> <fps> <repeats>
//
// One pass over the frames writes two 60 s loops:
//   <outBase>-4k.mp4     2160x3840 HEVC Main, 30 Mbps   (4K TVs)
//   <outBase>-1080.mp4   1080x1920 H.264 High, 20 Mbps  (plays on any TV or stick; downscaled from 4K, so extra sharp)
// Then each loop is copied <repeats> times, without re-encoding, into one long file with clean timing
// (no B-frames and a keyframe every second, so the joins are seamless and TV players seek easily).
import AVFoundation
import CoreGraphics
import ImageIO
import VideoToolbox
import Foundation

let a = CommandLine.arguments
let dir = URL(fileURLWithPath: a[1]), base = a[2], FPS = Int32(a[3])!, REPEATS = Int(a[4])!
let files = try FileManager.default.contentsOfDirectory(atPath: dir.path).filter { $0.hasSuffix(".jpg") }.sorted()
let color: [String: Any] = [AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2,
                            AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2,
                            AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2]

struct Out { let w: AVAssetWriter; let input: AVAssetWriterInput; let ad: AVAssetWriterInputPixelBufferAdaptor; let W: Int; let H: Int; let url: URL }

func makeOut(_ url: URL, _ codec: AVVideoCodecType, _ W: Int, _ H: Int, _ bps: Int, _ profile: String) throws -> Out {
  try? FileManager.default.removeItem(at: url)
  let w = try AVAssetWriter(outputURL: url, fileType: .mp4)
  let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
    AVVideoCodecKey: codec, AVVideoWidthKey: W, AVVideoHeightKey: H, AVVideoColorPropertiesKey: color,
    AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: bps, AVVideoProfileLevelKey: profile,
                                      AVVideoMaxKeyFrameIntervalKey: Int(FPS), AVVideoAllowFrameReorderingKey: false,
                                      AVVideoExpectedSourceFrameRateKey: Int(FPS)]])
  input.expectsMediaDataInRealTime = false
  let ad = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA, kCVPixelBufferWidthKey as String: W, kCVPixelBufferHeightKey as String: H])
  w.add(input); w.startWriting(); w.startSession(atSourceTime: .zero)
  return Out(w: w, input: input, ad: ad, W: W, H: H, url: url)
}

func finish(_ o: Out) {
  o.input.markAsFinished()
  let s = DispatchSemaphore(value: 0); o.w.finishWriting { s.signal() }; s.wait()
  if o.w.status != .completed { fatalError("failed \(o.url.lastPathComponent): \(String(describing: o.w.error))") }
}

let cs = CGColorSpace(name: CGColorSpace.sRGB)!
func put(_ o: Out, _ img: CGImage, _ i: Int) {
  while !o.input.isReadyForMoreMediaData { Thread.sleep(forTimeInterval: 0.002) }
  var pb: CVPixelBuffer?
  CVPixelBufferPoolCreatePixelBuffer(nil, o.ad.pixelBufferPool!, &pb)
  let buf = pb!
  CVPixelBufferLockBaseAddress(buf, [])
  let ctx = CGContext(data: CVPixelBufferGetBaseAddress(buf), width: o.W, height: o.H, bitsPerComponent: 8,
                      bytesPerRow: CVPixelBufferGetBytesPerRow(buf), space: cs,
                      bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)!
  ctx.interpolationQuality = .high
  ctx.draw(img, in: CGRect(x: 0, y: 0, width: o.W, height: o.H))
  CVPixelBufferUnlockBaseAddress(buf, [])
  if !o.ad.append(buf, withPresentationTime: CMTime(value: CMTimeValue(i), timescale: FPS)) { fatalError("append \(i): \(String(describing: o.w.error))") }
}

// 1) Encode one 60 s loop at both sizes.
let tmp = FileManager.default.temporaryDirectory
let seg4k = tmp.appendingPathComponent(UUID().uuidString + "-4k.mp4"), seg1080 = tmp.appendingPathComponent(UUID().uuidString + "-1080.mp4")
let o4k = try makeOut(seg4k, .hevc, 2160, 3840, 30_000_000, kVTProfileLevel_HEVC_Main_AutoLevel as String)
let o1080 = try makeOut(seg1080, .h264, 1080, 1920, 20_000_000, AVVideoProfileLevelH264HighAutoLevel)
for (i, f) in files.enumerated() {
  autoreleasepool {
    guard let src = CGImageSourceCreateWithURL(dir.appendingPathComponent(f) as CFURL, nil),
          let img = CGImageSourceCreateImageAtIndex(src, 0, nil) else { fatalError("bad frame \(f)") }
    put(o4k, img, i); put(o1080, img, i)
  }
  if i % 600 == 0 { print("encode \(i)/\(files.count)") }
}
finish(o4k); finish(o1080)

// 2) Repeat each loop into the long file by copying the compressed frames with new timestamps.
func loop(_ seg: URL, _ out: URL) throws {
  let asset = AVURLAsset(url: seg)
  let track = asset.tracks(withMediaType: .video)[0]
  try? FileManager.default.removeItem(at: out)
  let w = try AVAssetWriter(outputURL: out, fileType: .mp4)
  let input = AVAssetWriterInput(mediaType: .video, outputSettings: nil, sourceFormatHint: (track.formatDescriptions[0] as! CMFormatDescription))
  input.expectsMediaDataInRealTime = false
  w.add(input); w.startWriting(); w.startSession(atSourceTime: .zero)
  let frameDur = CMTime(value: 1, timescale: FPS)
  var n: Int64 = 0
  for _ in 0..<REPEATS {
    let r = try AVAssetReader(asset: asset)
    let ro = AVAssetReaderTrackOutput(track: track, outputSettings: nil)
    r.add(ro); r.startReading()
    while let sb = ro.copyNextSampleBuffer() {
      if CMSampleBufferGetNumSamples(sb) == 0 { continue }
      let t = CMTime(value: n, timescale: FPS)
      var timing = CMSampleTimingInfo(duration: frameDur, presentationTimeStamp: t, decodeTimeStamp: t)
      var copy: CMSampleBuffer?
      CMSampleBufferCreateCopyWithNewTiming(allocator: nil, sampleBuffer: sb, sampleTimingEntryCount: 1, sampleTimingArray: &timing, sampleBufferOut: &copy)
      while !input.isReadyForMoreMediaData { Thread.sleep(forTimeInterval: 0.002) }
      if !input.append(copy!) { fatalError("loop append \(n): \(String(describing: w.error))") }
      n += 1
    }
    if r.status != .completed { fatalError("read failed: \(String(describing: r.error))") }
  }
  input.markAsFinished()
  let s = DispatchSemaphore(value: 0); w.finishWriting { s.signal() }; s.wait()
  if w.status != .completed { fatalError("loop failed: \(String(describing: w.error))") }
  try? FileManager.default.removeItem(at: seg)
  print("ok \(n) frames (\(Double(n) / Double(FPS)) s) -> \(out.path)")
}
try loop(seg4k, URL(fileURLWithPath: base + "-4k.mp4"))
try loop(seg1080, URL(fileURLWithPath: base + "-1080.mp4"))
