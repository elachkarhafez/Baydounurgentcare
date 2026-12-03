#!/usr/bin/env python3
"""Offline check of the paste-back, no model or parser needed.

Makes rough colour-threshold labels for a studio photo (white wall, dark top,
light hijab), fakes a "model output" by repainting and widening the top, runs
composite(), and asserts that every protected pixel is bit-identical.

    python test_composite.py --person photo.jpg --out /tmp/gs-test
"""

import argparse
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageOps

sys.path.insert(0, str(Path(__file__).resolve().parent))
from composite import LABELS, composite, crop_box, qa_sheet  # noqa: E402


def rough_labels(rgb: np.ndarray) -> np.ndarray:
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
    h, s, v = hsv[..., 0], hsv[..., 1].astype(int), hsv[..., 2].astype(int)
    lab = np.zeros(rgb.shape[:2], np.uint8)
    H, W = lab.shape
    lab[(v > 200) & (s < 25)] = LABELS["background"]
    top = (v < 60)
    lab[top] = LABELS["top"]
    jeans = (h > 95) & (h < 125) & (s > 35) & (v > 90)
    lab[jeans] = LABELS["pants"]
    beige = (s >= 25) & (s < 80) & (v > 120) & (h < 30)
    skin = (s >= 80) & (h < 25) & (v > 80)
    yy = np.arange(H)[:, None].repeat(W, 1)
    lab[beige] = LABELS["scarf"]
    lab[skin & (yy < 0.42 * H)] = LABELS["face"]
    lab[skin & (yy >= 0.42 * H)] = LABELS["hands"]
    return lab


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--person", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)

    person = ImageOps.exif_transpose(Image.open(a.person)).convert("RGB")
    orig = np.array(person)
    H, W = orig.shape[:2]
    s = 1600 / max(W, H)
    small = cv2.resize(orig, (round(W * s), round(H * s)), interpolation=cv2.INTER_AREA)
    bx = crop_box(rough_labels(small))
    box = (round(bx[0] / s), round(bx[1] / s), min(W, round(bx[2] / s)), min(H, round(bx[3] / s)))
    crop = orig[box[1]:box[3], box[0]:box[2]]

    # fake model output at the model's resolution: heather-grey top, widened like a hoodie
    m_in = cv2.resize(crop, (576, 864), interpolation=cv2.INTER_AREA)
    ol = rough_labels(m_in)
    top = (ol == LABELS["top"]).astype(np.uint8)
    wide = cv2.dilate(top, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25))) & (ol != LABELS["scarf"]) & (ol != LABELS["face"]) & (ol != LABELS["hands"])
    fake = m_in.copy()
    shade = cv2.GaussianBlur(m_in.mean(axis=2), (0, 0), 6)
    grey = np.clip(150 + 0.6 * (shade - shade[wide > 0].mean()), 60, 230)
    fake[wide > 0] = np.stack([grey, grey, grey + 4], -1)[wide > 0].clip(0, 255).astype(np.uint8)
    # a few model-side changes OUTSIDE the garment, which must be thrown away
    fake[ol == LABELS["face"]] = (fake[ol == LABELS["face"]] * 0.8).astype(np.uint8)
    fake[ol == LABELS["scarf"]] = 255 - fake[ol == LABELS["scarf"]]
    ml = ol.copy()
    ml[wide > 0] = LABELS["top"]

    r = composite(orig, box, fake, ol, ml, seed=1)
    Image.fromarray(r.image).resize((W // 3, H // 3), Image.LANCZOS).save(out / "test_final_third.jpg", quality=90)
    qa_sheet(crop, fake, r.image[box[1]:box[3], box[0]:box[2]], r.alpha, height=900).save(out / "test_qa.jpg", quality=88)

    olf = cv2.resize(ol, (crop.shape[1], crop.shape[0]), interpolation=cv2.INTER_NEAREST)
    prot = np.isin(olf, [LABELS[k] for k in ("face", "scarf", "hands")])
    outside = np.ones((H, W), bool)
    outside[box[1]:box[3], box[0]:box[2]] = False
    same_outside = bool((r.image[outside] == orig[outside]).all())
    print(f"crop box {box}, protected pixels: {int(prot.sum())}, max diff on them: {r.protected_max_diff}")
    print(f"pixels outside the crop untouched: {same_outside}; swapped share of crop: {r.changed_fraction:.0%}")
    assert r.protected_max_diff == 0, "protected pixels changed"
    assert same_outside, "pixels outside the crop changed"
    print("PASS")


if __name__ == "__main__":
    main()
