#!/usr/bin/env python3
"""Swap the top someone is wearing in a real photo, keeping the person untouched.

FASHN VTON v1.5 (Apache-2.0, open weights) does the try-on on an upper-body crop.
composite.py then pastes ONLY the new garment back into the full-resolution photo;
face, hijab/scarf, hair, hands, glasses and jewelry are copied from the original.

    python swap.py --person photo.jpg --garment hoodie.jpg --out runs/hoodie \
        [--garment-type model|flat-lay] [--logo logo.png] [--samples 4] [--steps 30]

Work in this order, it saves a lot of waiting:

    --plan-only     5 seconds, no model. Writes plan.jpg: cyan = locked to the original,
                    magenta = the garment that will be replaced. Check the hijab is cyan.
    --preview       1 quick sample (about a minute on Apple silicon) to see the fit.
    (full run)      4 samples, ranked best first.
    --recomposite   redo only the paste-back from the saved raw_N.png (seconds), e.g. after
                    adding --logo or --protect-mask. The model is not run again.

Outputs: plan.jpg, garment_used.png, raw_N.png (model output), final_N.jpg (full res),
qa_N.jpg (original | raw | final | cyan locked + magenta swapped), all.jpg (every final
side by side, best first), best.jpg, run.json.
"""

from __future__ import annotations

import argparse
import json
import os
import shutil
import sys
import time
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageOps

sys.path.insert(0, str(Path(__file__).resolve().parent))
from composite import GARMENT, LABELS, PROTECT, composite, crop_box, ids, overlay, qa_sheet  # noqa: E402
from garment import colour_distance, prep_garment, score  # noqa: E402
from protect import head_covering, load_mask, snap_to_full  # noqa: E402
from length import hem_target_y, lengthen, target_share  # noqa: E402
import logo as logo_mod  # noqa: E402
import upscaler  # noqa: E402

PARSE_LONG_SIDE = 1600   # parser runs at 384x576 internally; this is just for the crop box
WORK = (1152, 1728)      # (w, h) the mask logic runs at: 2x the model's output


def load_rgb(path: str) -> tuple[Image.Image, bytes | None]:
    im = Image.open(path)
    icc = im.info.get("icc_profile")
    return ImageOps.exif_transpose(im).convert("RGB"), icc


def pick_device(arg: str) -> str:
    import torch
    if arg != "auto":
        return arg
    if torch.cuda.is_available():
        return "cuda"
    if getattr(torch.backends, "mps", None) and torch.backends.mps.is_available():
        return "mps"
    return "cpu"


def run_model(args, device: str, crop_img: Image.Image, garment: Image.Image) -> tuple[list[Image.Image], str]:
    """Run the try-on. On Apple silicon it runs in half precision (about 2.6x faster, half the
    memory) and falls back to full precision by itself if the output comes out broken."""
    import torch
    from fashn_vton import TryOnPipeline

    pipe = TryOnPipeline(weights_dir=args.weights, device=device)
    precision = args.precision
    if precision == "auto":
        precision = "fp16" if device == "mps" else "default"

    def go() -> list[Image.Image]:
        # Draw the starting noise on the CPU in float32 whatever the device and precision,
        # so one seed gives the same picture in fp16 and fp32 (and on Mac and NVIDIA).
        real_randn = torch.randn

        def randn(*size, dtype=None, device=None, **kw):
            return real_randn(*size, dtype=torch.float32, device="cpu", **kw).to(device=device, dtype=dtype or torch.float32)

        torch.randn = randn
        try:
            return pipe(
                person_image=crop_img, garment_image=garment, category="tops",
                garment_photo_type=args.garment_type, num_samples=args.samples,
                num_timesteps=args.steps, guidance_scale=args.guidance, seed=args.seed,
                segmentation_free=True,
            ).images
        finally:
            torch.randn = real_randn

    def broken(images) -> bool:
        return any(np.array(im.convert("L")).std() < 4 for im in images)

    if precision == "fp16":
        pipe.tryon_model.to(dtype=torch.float16)
        pipe.inference_dtype = torch.float16
        try:
            images = go()
            if not broken(images):
                return images, "fp16"
            print("half precision gave a blank image; running again in full precision")
        except RuntimeError as e:
            print(f"half precision failed ({str(e)[:120]}); running again in full precision")
        pipe.tryon_model.to(dtype=torch.float32)
        pipe.inference_dtype = torch.float32
        return go(), "fp32"
    if precision == "fp32":
        pipe.tryon_model.to(dtype=torch.float32)
        pipe.inference_dtype = torch.float32
        return go(), "fp32"
    return go(), str(pipe.inference_dtype).replace("torch.", "")


_pose = {}


def chest_points(rgb: np.ndarray, weights: str):
    """Shoulders and hips (pixels) from DWPose, for placing a logo on a blank garment. None if not found."""
    try:
        if "det" not in _pose:
            from fashn_vton.dwpose import DWposeDetector
            _pose["det"] = DWposeDetector(checkpoints_dir=os.path.join(weights, "dwpose"), device="cpu")
        pose = _pose["det"](rgb[..., ::-1])
    except Exception as e:  # missing weights, onnx trouble: the logo is simply not placed
        print(f"pose detection unavailable ({str(e)[:100]})")
        return None
    cand, vis = pose["bodies"]["candidate"], pose["bodies"]["subset"][0]
    h, w = rgb.shape[:2]
    pt = lambda i: (float(cand[i][0] * w), float(cand[i][1] * h)) if vis[i] >= 0 else None
    r_sh, l_sh, r_hip, l_hip = pt(2), pt(5), pt(8), pt(11)
    if r_sh is None or l_sh is None:
        return None
    if r_hip is None or l_hip is None:
        r_hip = l_hip = None
    return r_sh, l_sh, r_hip, l_hip


def body_points(rgb: np.ndarray, weights: str) -> dict | None:
    """Shoulders, hips and knees (pixels) from DWPose, for the hem length. None if not found."""
    try:
        if "det" not in _pose:
            from fashn_vton.dwpose import DWposeDetector
            _pose["det"] = DWposeDetector(checkpoints_dir=os.path.join(weights, "dwpose"), device="cpu")
        pose = _pose["det"](rgb[..., ::-1])
    except Exception as e:
        print(f"pose detection unavailable ({str(e)[:100]})")
        return None
    cand, vis = pose["bodies"]["candidate"], pose["bodies"]["subset"][0]
    h, w = rgb.shape[:2]
    pt = lambda i: (float(cand[i][0] * w), float(cand[i][1] * h)) if vis[i] >= 0 and cand[i][1] <= 1.15 else None
    return {"r_sh": pt(2), "l_sh": pt(5), "r_hip": pt(8), "l_hip": pt(11), "r_knee": pt(9), "l_knee": pt(12)}


def garment_mask(img: Image.Image, parser, garment_type: str) -> tuple[np.ndarray, np.ndarray]:
    """(rgb, mask) of the product photo's garment, small, for the colour comparison."""
    k = min(1.0, 900 / max(img.size))
    rgb = np.array(img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS))
    if garment_type == "model":
        return rgb, np.isin(parser.predict(rgb), ids(GARMENT))
    edge = np.concatenate([rgb[:6].reshape(-1, 3), rgb[-6:].reshape(-1, 3)]).astype(np.float32)
    return rgb, np.abs(rgb.astype(np.float32) - np.median(edge, axis=0)).max(-1) > 22


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--person", required=True)
    ap.add_argument("--garment", help="product photo: flat lay or worn (not needed with --plan-only)")
    ap.add_argument("--garment-type", choices=["model", "flat-lay"], default="flat-lay")
    ap.add_argument("--out", required=True)
    ap.add_argument("--logo", help="the brand's real logo (transparent PNG/WebP, in the printed colours); "
                                   "replaces the print the model redraws")
    ap.add_argument("--logo-place", choices=["auto", "print", "chest"], default="auto",
                    help="print = over the print the model drew; chest = by body position (for a blank garment); "
                         "auto = print when the model drew one, else chest")
    ap.add_argument("--logo-width", type=float, default=0.70, help="chest placement: logo width as a share of shoulder width")
    ap.add_argument("--logo-drop", type=float, default=0.28, help="chest placement: how far below the shoulders the logo's centre sits (share of shoulder-to-hip)")
    ap.add_argument("--length", default="as-drawn",
                    help="hem length of the new garment: as-drawn (whatever the model draws, usually the old top's length), "
                         "hip, thigh (upper leg, oversized), or a number 0-1 = share of the way from hips to knees")
    ap.add_argument("--no-cover", action="store_true",
                    help="do not extend the new garment over parts of the old top it fails to cover")
    ap.add_argument("--wipe-other-prints", action="store_true",
                    help="also remove prints the model drew away from the chest (sleeve, hem), which usually come out garbled")
    ap.add_argument("--protect-mask", help="image, white = keep the original there (whole-photo or crop sized)")
    ap.add_argument("--no-auto-protect", action="store_true", help="do not look for hijab/hair the parser filed under the top")
    ap.add_argument("--plan-only", action="store_true", help="write plan.jpg and stop (no model)")
    ap.add_argument("--preview", action="store_true", help="1 sample, 14 steps: a quick look before the full run")
    ap.add_argument("--recomposite", action="store_true", help="reuse raw_N.png in --out; only redo the paste-back")
    ap.add_argument("--weights", default=os.environ.get("GARMENT_SWAP_WEIGHTS", str(Path.home() / "garment-swap/weights")))
    ap.add_argument("--device", default="auto", help="auto | mps | cuda | cpu")
    ap.add_argument("--precision", choices=["auto", "fp16", "fp32"], default="auto",
                    help="auto = half precision on Apple silicon, the model's default elsewhere")
    ap.add_argument("--upscaler", choices=["auto", "realesrgan", "lanczos"], default="auto",
                    help="auto = Real-ESRGAN x4 when its weights are installed and a GPU is there, else plain resampling")
    ap.add_argument("--samples", type=int, default=None, help="variations to pick from (1-4, default 4)")
    ap.add_argument("--steps", type=int, default=None, help="20 fast, 30 balanced (default), 50 quality")
    ap.add_argument("--guidance", type=float, default=1.5)
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--no-grain", action="store_true")
    ap.add_argument("--no-garment-crop", action="store_true", help="feed the product photo as it is")
    ap.add_argument("--hem-room", type=float, default=0.30, help="extra crop below the current hem (hoodies are longer)")
    ap.add_argument("--export-long-side", type=int, default=0, help="also save a resized copy, e.g. 2160 for Instagram")
    ap.add_argument("--png", action="store_true", help="also save final_N.png (lossless, large)")
    args = ap.parse_args()
    args.samples = args.samples or (1 if args.preview else 4)
    args.steps = args.steps or (14 if args.preview else 30)
    if not args.plan_only and not args.recomposite and not args.garment:
        ap.error("--garment is required (unless --plan-only or --recomposite)")

    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    t0 = time.time()
    warnings: list[str] = []
    prev = {}
    if args.recomposite:
        if not (out / "run.json").exists() or not sorted(out.glob("raw_*.png")):
            sys.exit(f"--recomposite needs an earlier run in {out} (run.json and raw_N.png)")
        prev = json.loads((out / "run.json").read_text())

    person, icc = load_rgb(args.person)
    W, H = person.size
    original = np.array(person)

    from fashn_human_parser import FashnHumanParser
    parser = FashnHumanParser(device="cpu")

    # 1. crop box from a parse of the whole (downscaled) photo
    if args.recomposite and prev.get("box"):
        box = tuple(prev["box"])
    else:
        s = PARSE_LONG_SIDE / max(W, H)
        small = np.array(person.resize((round(W * s), round(H * s)), Image.LANCZOS))
        bx0, by0, bx1, by1 = crop_box(parser.predict(small), hem_room=args.hem_room)
        box = (round(bx0 / s), round(by0 / s), min(W, round(bx1 / s)), min(H, round(by1 / s)))
    x0, y0, x1, y1 = box
    cw, ch = x1 - x0, y1 - y0
    crop_img = person.crop(box)
    crop_np = original[y0:y1, x0:x1]
    print(f"crop box: {box} ({cw}x{ch})")

    # 2. what gets locked to the original, decided and shown BEFORE the slow part
    work = np.array(crop_img.resize(WORK, Image.LANCZOS))
    orig_labels = parser.predict(work)
    extra = np.zeros((ch, cw), np.float32)      # keep map: 1 = locked to the original
    pinfo = {"head_covering_fraction": 0.0, "added_fraction": 0.0, "warning": None}
    if not args.no_auto_protect:
        m, cmodel, pinfo = head_covering(work, orig_labels)
        extra = snap_to_full(m, crop_np, orig_labels) if m.any() else extra
        if pinfo["warning"]:
            warnings.append(pinfo["warning"])
    if args.protect_mask:
        extra = np.maximum(extra, load_mask(args.protect_mask, box, (W, H)).astype(np.float32))
    found = [n for n in PROTECT if (orig_labels == LABELS[n]).mean() > 0.001]
    locked = np.isin(orig_labels, ids(PROTECT))
    extra_w = cv2.resize(extra, WORK, interpolation=cv2.INTER_AREA) > 0.5
    old_w = np.isin(orig_labels, ids(GARMENT)) & ~extra_w
    Image.fromarray(overlay(work, old_w, locked | extra_w)).save(out / "plan.jpg", quality=90)
    print(f"locked to the original: {', '.join(found) or 'nothing found'}"
          + (f" + {extra_w.mean():.1%} of the crop the parser had filed under the garment (hijab drape / hair)" if extra_w.any() else ""))
    print(f"to be replaced: {old_w.mean():.1%} of the crop  ->  look at {out / 'plan.jpg'} (cyan = locked, magenta = replaced)")
    if not old_w.any():
        warnings.append("the parser found no top or dress to replace in this photo")
    if not any(n in found for n in ("hat", "scarf", "hair")):
        warnings.append("no hair or head covering was found: check plan.jpg before trusting the result")
    report = {"person": args.person, "garment": args.garment or prev.get("garment"),
              "garment_type": args.garment_type, "box": list(box), "steps": args.steps, "seed": args.seed,
              "locked_classes": found, "locked_fraction_of_crop": round(float((locked | extra_w).mean()), 4),
              "recovered_head_covering_fraction": round(float(extra_w.mean()), 4)}
    if args.plan_only:
        for w in warnings:
            print("WARNING:", w)
        report["warnings"] = warnings
        (out / "plan.json").write_text(json.dumps(report, indent=2))
        print(f"plan only, {time.time() - t0:.1f}s")
        return

    # 3. the garment, cropped so it fills the model's frame
    ginfo = prev.get("garment_prep", {})
    device = pick_device(args.device)
    if args.recomposite:
        raws = [Image.open(p).convert("RGB") for p in sorted(out.glob("raw_*.png"))]
        precision = prev.get("precision", "?")
        report.update({k: prev[k] for k in ("garment", "garment_type", "steps", "seed", "device", "model_seconds") if k in prev})
        gpath = out / "garment_used.png"
        garment = Image.open(gpath).convert("RGB") if gpath.exists() else (load_rgb(report["garment"])[0] if report.get("garment") else None)
    else:
        garment, _ = load_rgb(args.garment)
        if not args.no_garment_crop:
            garment, ginfo = prep_garment(garment, parser, args.garment_type)
            if ginfo.get("cropped"):
                print(f"product photo cropped to the garment: it filled {ginfo['garment_share_before']:.0%} of the frame, now {ginfo['garment_share_after']:.0%}")
        garment.save(out / "garment_used.png")
        print(f"device: {device}, {args.samples} sample(s) x {args.steps} steps")
        for old in out.glob("raw_*.png"):
            old.unlink()
        tm = time.time()
        model_in = crop_img
        share = target_share(args.length)
        if share is not None:
            pts = body_points(work, args.weights)
            ty = hem_target_y(pts, share, WORK[1]) if pts else None
            if ty is None:
                warnings.append("could not find her hips, so --length was ignored")
            else:
                longer, painted = lengthen(work, orig_labels, ty)
                if painted.any():
                    Image.fromarray(longer).save(out / "model_input.jpg", quality=90)
                    model_in = Image.fromarray(longer).resize(crop_img.size, Image.LANCZOS)
                    report["length"] = {"setting": args.length, "hem_y_full_res": int(y0 + ty * ch / WORK[1])}
                    print(f"length {args.length}: the model sees the top painted on down to y={report['length']['hem_y_full_res']} (model_input.jpg)")
        raws, precision = run_model(args, device, model_in, garment)
        report.update({"device": device, "model_seconds": round(time.time() - tm, 1)})
        print(f"model: {report['model_seconds']}s ({precision})")
        for i, raw in enumerate(raws, 1):
            raw.convert("RGB").save(out / f"raw_{i}.png")
    warnings += ginfo.get("warnings", [])
    report.update({"precision": precision, "garment_prep": ginfo})
    g_rgb, g_mask = garment_mask(garment, parser, report["garment_type"]) if garment is not None else (None, None)

    art = logo_mod.load_art(args.logo) if args.logo else None
    report["logo"] = args.logo

    # 4. identity-locked paste-back for each variation
    samples = []
    for stale in list(out.glob("final_*")) + list(out.glob("qa_*.jpg")) + list(out.glob("best*")):
        stale.unlink()
    for i, raw in enumerate(raws, 1):
        raw_np = np.array(raw.convert("RGB"))
        rh, rw = raw_np.shape[:2]
        model_labels = parser.predict(cv2.resize(raw_np, WORK, interpolation=cv2.INTER_LANCZOS4))
        g_small = cv2.resize(np.isin(model_labels, ids(GARMENT)).astype(np.float32), (rw, rh), interpolation=cv2.INTER_AREA) > 0.5

        entry = {"n": i, "logo_fit": None, "other_prints": 0}
        clean = raw_np

        # the new garment must cover everything the old one covered: where the model drew it shorter
        # (and invented a waistband or bare skin under it), extend the fabric down over that area
        new_w = np.isin(model_labels, ids(GARMENT))
        # only where the model shows a body or other clothing instead (waistband, skin): where it shows wall,
        # the wall is right. Thin slivers are parser noise along edges, not a short hem.
        shows_body = ~np.isin(model_labels, ids(GARMENT)) & (model_labels != LABELS["background"])
        gap_w = old_w & ~new_w & ~locked & ~extra_w & shows_body
        kk = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))
        gap_w = cv2.morphologyEx(gap_w.astype(np.uint8), cv2.MORPH_OPEN, kk).astype(bool)
        entry["covered_fraction"] = 0.0
        if not args.no_cover and gap_w.sum() > 0.003 * max(old_w.sum(), 1):
            gap = cv2.resize(gap_w.astype(np.float32), (rw, rh), interpolation=cv2.INTER_AREA) > 0.5
            gap = cv2.dilate(gap.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & ~g_small
            clean = logo_mod.fill_fabric(clean, g_small | gap, gap, keep_outline=False)
            g_small = g_small | gap
            model_labels = model_labels.copy()
            model_labels[gap_w] = LABELS["top"]
            entry["covered_fraction"] = round(float(gap_w.sum() / max(old_w.sum(), 1)), 3)

        fit = None
        if art is not None and args.logo_place in ("auto", "print"):
            fit = logo_mod.fit_logo(raw_np, g_small, art)
            if fit is not None and args.logo_place == "auto" and fit.score < 0.35:
                fit = None                      # that was fabric shading, not a print
        if art is not None and fit is None and args.logo_place in ("auto", "chest"):
            pts = chest_points(raw_np, args.weights)
            if pts is not None:
                fit = logo_mod.place_on_chest(art, g_small, *pts, width=args.logo_width, drop=args.logo_drop)
                entry["logo_placed_by"] = "body position"
        chest = fit.chest if fit is not None else logo_mod.find_print(raw_np, g_small)[0]
        others, n_other = (logo_mod.other_prints(raw_np, g_small, chest) if (chest.any() or args.wipe_other_prints)
                           else (np.zeros((rh, rw), bool), 0))
        entry["other_prints"] = n_other
        entry["has_print"] = bool(chest.any())
        if fit is not None:
            entry["logo_fit"] = fit.score if chest.any() else None
            entry["logo_on_garment"] = fit.on_garment
            if fit.note:
                entry["logo_note"] = fit.note
            if chest.any() or (args.wipe_other_prints and n_other):
                clean = logo_mod.erase_print(clean, g_small, fit, art, also=others if args.wipe_other_prints else None) \
                    if chest.any() else logo_mod.fill_fabric(clean, g_small, cv2.dilate(others.astype(np.uint8), np.ones((7, 7), np.uint8)).astype(bool) & g_small)
        elif args.wipe_other_prints and n_other:
            grow = cv2.dilate(others.astype(np.uint8), np.ones((7, 7), np.uint8)).astype(bool) & g_small
            clean = logo_mod.fill_fabric(clean, g_small, grow)
        if art is not None and fit is None:
            entry["logo_note"] = "no print and no shoulders found, so the logo was not placed"
        if args.wipe_other_prints:
            entry["other_prints_wiped"] = n_other

        up, up_method = upscaler.upscale(clean, (cw, ch), device, args.upscaler)
        entry["upscaler"] = up_method
        if fit is not None:
            up = logo_mod.draw_logo(up, fit, art, g_small)
        r = composite(original, box, up, orig_labels, model_labels, protect_extra=extra,
                      grain=not args.no_grain, seed=args.seed + i)
        final = Image.fromarray(r.image)
        fpath = out / f"final_{i}.jpg"
        final.save(fpath, quality=95, subsampling=0, icc_profile=icc)
        if args.png:
            final.save(out / f"final_{i}.png", icc_profile=icc)
        if args.export_long_side:
            k = args.export_long_side / max(final.size)
            final.resize((round(final.width * k), round(final.height * k)), Image.LANCZOS).save(
                out / f"final_{i}_{args.export_long_side}.jpg", quality=92, icc_profile=icc)
        qa_sheet(crop_np, raw_np, r.image[y0:y1, x0:x1], r.alpha, protect=r.protect).save(out / f"qa_{i}.jpg", quality=88)

        # what the saved JPEG really did to the locked pixels (re-encoding is never bit-exact)
        saved = np.array(Image.open(fpath).convert("RGB"))[y0:y1, x0:x1]
        jd = np.abs(saved.astype(np.int16) - crop_np.astype(np.int16))[r.protect]
        entry.update({
            "locked_pixels_identical_before_saving": r.protected_max_diff == 0,
            "locked_pixels_mean_change_in_saved_jpeg": round(float(jd.mean()), 3) if jd.size else 0.0,
            "changed_fraction_of_crop": round(r.changed_fraction, 3),
            "revealed_fraction": round(r.revealed_fraction, 3),
            "dropped_fraction": round(r.dropped_fraction, 4),
            "hem_drop": round(r.hem_drop, 3),
            "exposes_skin": r.bare_torso_fraction > 0.01,
            "colour_distance": None,
        })
        if g_rgb is not None:
            cd = colour_distance(raw_np, g_small, g_rgb, g_mask)
            entry["colour_distance"] = None if cd is None else round(cd, 1)
        entry["score"] = score(entry)
        samples.append(entry)
        bits = [f"locked pixels identical={entry['locked_pixels_identical_before_saving']}",
                f"swapped {r.changed_fraction:.0%} of crop"]
        if entry["logo_fit"] is not None:
            bits.append(f"logo fit {entry['logo_fit']:.2f}")
        if entry["colour_distance"] is not None:
            bits.append(f"colour off by {entry['colour_distance']:.0f}")
        if entry["exposes_skin"]:
            bits.append("REJECT: the model left bare skin (midriff/chest) where the old top was")
        if entry.get("logo_note"):
            bits.append(entry["logo_note"])
        if entry["covered_fraction"] > 0.03:
            bits.append(f"hoodie extended over {entry['covered_fraction']:.0%} of the old top the model left uncovered")
        if r.revealed_fraction > 0.03:
            bits.append(f"{r.revealed_fraction:.0%} of the old top is not covered (model invented what is under it)")
        if n_other:
            bits.append(f"{n_other} other print(s) {'wiped' if args.wipe_other_prints else 'left as drawn'}")
        print(f"sample {i}: " + ", ".join(bits))

    # 5. rank, pick, contact sheet
    order = [e["n"] for e in sorted(samples, key=lambda e: -e["score"])]
    best = order[0]
    shutil.copyfile(out / f"final_{best}.jpg", out / "best.jpg")
    if args.export_long_side:
        shutil.copyfile(out / f"final_{best}_{args.export_long_side}.jpg", out / f"best_{args.export_long_side}.jpg")
    th = 1080
    tiles = [Image.open(out / f"final_{n}.jpg") for n in order]
    tiles = [t.resize((round(t.width * th / t.height), th), Image.LANCZOS) for t in tiles]
    sheet = Image.new("RGB", (sum(t.width for t in tiles) + 8 * (len(tiles) - 1), th), "white")
    x = 0
    for t in tiles:
        sheet.paste(t, (x, 0))
        x += t.width + 8
    sheet.save(out / "all.jpg", quality=88)

    if samples and all(e["exposes_skin"] for e in samples):
        warnings.append("every sample shows bare skin the photo never had; do not deliver any of them. "
                        "The product photo probably hides the garment's hem: use a full-length flat lay, or try another --seed")
    elif any(e["exposes_skin"] for e in samples):
        warnings.append("some samples show bare skin the photo never had (marked REJECT); they are ranked last")
    if any(e["other_prints"] for e in samples) and not args.wipe_other_prints:
        warnings.append("the model drew prints away from the chest (sleeve/hem) that usually come out garbled; "
                        "look at them, or pass --wipe-other-prints with --recomposite to remove them")
    if art is None and any(e["has_print"] for e in samples):
        warnings.append("the garment has a print and no --logo was given: check every letter, the model redraws them")
    report.update({"samples": samples, "ranking_best_first": order, "best": best, "warnings": warnings,
                   "seconds": round(time.time() - t0, 1)})
    (out / "run.json").write_text(json.dumps(report, indent=2))
    for w in warnings:
        print("WARNING:", w)
    print(f"upscaler: {samples[0]['upscaler']}")
    print(f"best first: {order} (a guide for which to open first; still look at each)")
    print(f"done in {report['seconds']}s -> {out}")


if __name__ == "__main__":
    main()
