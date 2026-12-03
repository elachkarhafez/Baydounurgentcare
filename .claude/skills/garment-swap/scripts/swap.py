#!/usr/bin/env python3
"""Swap the top someone is wearing in a real photo, keeping the person untouched.

FASHN VTON v1.5 (Apache-2.0, open weights) does the try-on on an upper-body crop.
composite.py then pastes ONLY the new garment back into the full-resolution photo;
face, hijab/scarf, hair, hands, glasses and jewelry are copied from the original
and checked to be bit-identical.

    python swap.py --person photo.jpg --garment hoodie.jpg --out runs/hoodie \
        [--garment-type model|flat-lay] [--samples 4] [--steps 30] [--seed 42]

Outputs per sample: final_N.jpg (full res), raw_N.png (model output),
qa_N.jpg (original | raw | final | where model pixels were used), run.json.
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import time
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

sys.path.insert(0, str(Path(__file__).resolve().parent))
from composite import composite, crop_box, qa_sheet  # noqa: E402

PARSE_LONG_SIDE = 1600  # parser runs at 384x576 internally; this is just for the crop box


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


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--person", required=True)
    ap.add_argument("--garment", required=True, help="product photo: flat lay or worn")
    ap.add_argument("--garment-type", choices=["model", "flat-lay"], default="flat-lay")
    ap.add_argument("--out", required=True)
    ap.add_argument("--weights", default=os.environ.get("GARMENT_SWAP_WEIGHTS", str(Path.home() / "garment-swap/weights")))
    ap.add_argument("--device", default="auto", help="auto | mps | cuda | cpu")
    ap.add_argument("--samples", type=int, default=4, help="variations to pick from (1-4)")
    ap.add_argument("--steps", type=int, default=30, help="20 fast, 30 balanced, 50 quality")
    ap.add_argument("--guidance", type=float, default=1.5)
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--no-grain", action="store_true")
    ap.add_argument("--hem-room", type=float, default=0.30, help="extra crop below the current hem (hoodies are longer)")
    ap.add_argument("--export-long-side", type=int, default=0, help="also save a resized copy, e.g. 2160 for Instagram")
    args = ap.parse_args()

    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    t0 = time.time()

    person, icc = load_rgb(args.person)
    garment, _ = load_rgb(args.garment)
    W, H = person.size
    original = np.array(person)

    from fashn_human_parser import FashnHumanParser
    from fashn_vton import TryOnPipeline

    device = pick_device(args.device)
    print(f"device: {device}")
    parser = FashnHumanParser(device="cuda" if device == "cuda" else "cpu")

    # 1. crop box from a parse of the whole (downscaled) photo
    s = PARSE_LONG_SIDE / max(W, H)
    small = np.array(person.resize((round(W * s), round(H * s)), Image.LANCZOS))
    lab_small = parser.predict(small)
    bx0, by0, bx1, by1 = crop_box(lab_small, hem_room=args.hem_room)
    box = (round(bx0 / s), round(by0 / s), min(W, round(bx1 / s)), min(H, round(by1 / s)))
    crop_img = person.crop(box)
    print(f"crop box: {box} ({box[2]-box[0]}x{box[3]-box[1]})")

    # 2. try-on on the crop
    pipe = TryOnPipeline(weights_dir=args.weights, device=device)
    res = pipe(
        person_image=crop_img, garment_image=garment, category="tops",
        garment_photo_type=args.garment_type, num_samples=args.samples,
        num_timesteps=args.steps, guidance_scale=args.guidance, seed=args.seed,
        segmentation_free=True,
    )

    # 3. identity-locked paste-back for each variation
    crop_small = np.array(crop_img.resize(res.images[0].size, Image.LANCZOS))
    orig_labels = parser.predict(crop_small)
    report = {"person": args.person, "garment": args.garment, "garment_type": args.garment_type,
              "device": device, "box": box, "steps": args.steps, "seed": args.seed, "samples": []}
    for i, raw in enumerate(res.images, 1):
        raw_np = np.array(raw.convert("RGB"))
        raw.save(out / f"raw_{i}.png")
        model_labels = parser.predict(raw_np)
        r = composite(original, box, raw_np, orig_labels, model_labels,
                      grain=not args.no_grain, seed=args.seed + i)
        final = Image.fromarray(r.image)
        final.save(out / f"final_{i}.jpg", quality=95, subsampling=0, icc_profile=icc)
        if args.export_long_side:
            k = args.export_long_side / max(final.size)
            final.resize((round(final.width * k), round(final.height * k)), Image.LANCZOS).save(
                out / f"final_{i}_{args.export_long_side}.jpg", quality=92, icc_profile=icc)
        x0, y0, x1, y1 = box
        qa_sheet(original[y0:y1, x0:x1], raw_np, r.image[y0:y1, x0:x1], r.alpha).save(out / f"qa_{i}.jpg", quality=88)
        ok = r.protected_max_diff == 0
        report["samples"].append({"n": i, "protected_pixels_identical": ok,
                                  "changed_fraction_of_crop": round(r.changed_fraction, 3)})
        print(f"sample {i}: face/hijab/hands identical={ok}, swapped {r.changed_fraction:.0%} of crop")

    report["seconds"] = round(time.time() - t0, 1)
    (out / "run.json").write_text(json.dumps(report, indent=2))
    print(f"done in {report['seconds']}s -> {out}")


if __name__ == "__main__":
    main()
