"""Full-resolution, identity-locked paste-back for virtual try-on results.

The try-on model works at 576x864. Running it on a whole 24 MP studio photo and
keeping its output would soften and slightly redraw the face, hijab and hands.
So we only keep the model's pixels where the clothing changed, and every pixel
the parser marks as face, hair, scarf/hijab, hands, hat, glasses or jewelry is
copied straight from the original photo. Those areas come out bit-identical.

Pure numpy/PIL/OpenCV so it can be tested without the model.
"""

from __future__ import annotations

from dataclasses import dataclass

import cv2
import numpy as np
from PIL import Image

# FASHN human parser label ids (fashn-ai/fashn-human-parser)
LABELS = {
    "background": 0, "face": 1, "hair": 2, "top": 3, "dress": 4, "skirt": 5,
    "pants": 6, "belt": 7, "bag": 8, "hat": 9, "scarf": 10, "glasses": 11,
    "arms": 12, "hands": 13, "legs": 14, "feet": 15, "torso": 16, "jewelry": 17,
}
PROTECT = ("face", "hair", "hat", "scarf", "glasses", "jewelry", "hands")
GARMENT = ("top", "dress")


def ids(names) -> list[int]:
    return [LABELS[n] for n in names]


def crop_box(labels: np.ndarray, aspect_w_h: float = 576 / 864, hem_room: float = 0.30,
             side_pad: float = 0.10) -> tuple[int, int, int, int]:
    """Upper-body crop (x0, y0, x1, y1) in label-map pixels, at the model's aspect.

    Covers head to hips plus room below the current hem, so a longer hoodie
    has somewhere to go. The model then spends its pixels on the torso instead
    of the wall and the jeans.
    """
    H, W = labels.shape
    upper = np.isin(labels, ids(("face", "hair", "hat", "scarf", "top", "dress", "arms", "hands", "torso")))
    ys, xs = np.nonzero(upper)
    if len(ys) == 0:
        return 0, 0, W, H
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    h = y1 - y0
    y0 = max(0, int(y0 - 0.06 * h))
    y1 = min(H, int(y1 + hem_room * h))
    pad = int(side_pad * (x1 - x0))
    x0, x1 = max(0, x0 - pad), min(W, x1 + pad)
    # grow to the model's aspect ratio, centred, clamped to the image
    bw, bh = x1 - x0, y1 - y0
    if bw / bh < aspect_w_h:
        need = int(round(bh * aspect_w_h)) - bw
        x0, x1 = x0 - need // 2, x1 + (need - need // 2)
    else:
        need = int(round(bw / aspect_w_h)) - bh
        y0, y1 = y0 - need // 2, y1 + (need - need // 2)
    dx = max(0, -x0) - max(0, x1 - W)
    dy = max(0, -y0) - max(0, y1 - H)
    x0, x1, y0, y1 = x0 + dx, x1 + dx, y0 + dy, y1 + dy
    return max(0, x0), max(0, y0), min(W, x1), min(H, y1)


def noise_sigma(img: np.ndarray, region: np.ndarray) -> float:
    """Sensor-grain estimate: std of the high-pass on a flat region (the studio wall)."""
    g = img.astype(np.float32).mean(axis=2)
    hp = g - cv2.GaussianBlur(g, (0, 0), 2.0)
    vals = hp[region]
    if vals.size < 500:
        return 1.5
    lo, hi = np.percentile(vals, [5, 95])
    vals = vals[(vals > lo) & (vals < hi)]
    return float(np.clip(vals.std(), 0.5, 6.0))


@dataclass
class CompositeResult:
    image: np.ndarray          # full-res RGB uint8
    alpha: np.ndarray          # crop-size float32 0..1 (where model pixels were used)
    protected_max_diff: int    # must be 0: max |final - original| over protected pixels
    changed_fraction: float    # share of the crop that took model pixels


def composite(original: np.ndarray, box: tuple[int, int, int, int], model_crop: np.ndarray,
              orig_labels: np.ndarray, model_labels: np.ndarray, feather_frac: float = 0.0025,
              grain: bool = True, sharpen: float = 0.6, seed: int = 0) -> CompositeResult:
    """Paste the model's garment into the full-res original.

    original      full-res RGB uint8 (H, W, 3)
    box           crop box (x0, y0, x1, y1) in full-res pixels
    model_crop    model output for that crop, any size (resized here)
    orig_labels   parser labels for the ORIGINAL crop, any size (nearest-resized)
    model_labels  parser labels for the MODEL output, any size (nearest-resized)
    """
    x0, y0, x1, y1 = box
    cw, ch = x1 - x0, y1 - y0
    crop = original[y0:y1, x0:x1]

    up = cv2.resize(model_crop, (cw, ch), interpolation=cv2.INTER_LANCZOS4)
    if sharpen > 0:  # win back a little edge after the ~4-7x upscale
        blur = cv2.GaussianBlur(up, (0, 0), max(1.0, ch / 1500))
        up = cv2.addWeighted(up, 1 + sharpen, blur, -sharpen, 0)

    ol = cv2.resize(orig_labels.astype(np.uint8), (cw, ch), interpolation=cv2.INTER_NEAREST)
    ml = cv2.resize(model_labels.astype(np.uint8), (cw, ch), interpolation=cv2.INTER_NEAREST)

    protect = np.isin(ol, ids(PROTECT))
    change = np.isin(ol, ids(GARMENT)) | np.isin(ml, ids(GARMENT))
    # close pinholes so the swap reads as one garment, not confetti
    k = max(3, int(ch * 0.004) | 1)
    change = cv2.morphologyEx(change.astype(np.uint8), cv2.MORPH_CLOSE,
                              cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))).astype(bool)
    mask = change & ~protect

    sig = max(1.0, feather_frac * ch)
    alpha = cv2.GaussianBlur(mask.astype(np.float32), (0, 0), sig)
    alpha[protect] = 0.0          # identity areas: exact original pixels
    alpha = np.clip(alpha, 0, 1)

    if grain:  # match the camera's grain so the swapped area isn't plasticky
        flat = (ol == LABELS["background"])
        s = noise_sigma(crop, flat)
        rng = np.random.default_rng(seed)
        n = rng.normal(0, s, size=up.shape[:2]).astype(np.float32)[..., None]
        up = np.clip(up.astype(np.float32) + n, 0, 255)

    a = alpha[..., None]
    mixed = (a * up.astype(np.float32) + (1 - a) * crop.astype(np.float32))
    mixed = np.where(a > 0, np.round(mixed), crop).astype(np.uint8)

    out = original.copy()
    out[y0:y1, x0:x1] = mixed
    diff = np.abs(out[y0:y1, x0:x1].astype(int) - crop.astype(int))[protect]
    return CompositeResult(
        image=out,
        alpha=alpha,
        protected_max_diff=int(diff.max()) if diff.size else 0,
        changed_fraction=float((alpha > 0.5).mean()),
    )


def qa_sheet(original_crop: np.ndarray, model_raw: np.ndarray, final_crop: np.ndarray,
             alpha: np.ndarray, height: int = 1200) -> Image.Image:
    """Side by side: original | model raw | final | where model pixels were used."""
    def fit(a):
        im = Image.fromarray(a)
        return im.resize((int(im.width * height / im.height), height), Image.LANCZOS)
    tint = original_crop.copy()
    m = alpha > 0.02
    tint[m] = (0.45 * tint[m] + 0.55 * np.array([255, 60, 120])).astype(np.uint8)
    panels = [fit(original_crop), fit(model_raw), fit(final_crop), fit(tint)]
    sheet = Image.new("RGB", (sum(p.width for p in panels) + 30, height), "white")
    x = 0
    for p in panels:
        sheet.paste(p, (x, 0))
        x += p.width + 10
    return sheet
