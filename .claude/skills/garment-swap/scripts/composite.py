"""Full-resolution, identity-locked paste-back for virtual try-on results.

The try-on model works at 576x864. Running it on a whole 24 MP studio photo and
keeping its output would soften and slightly redraw the face, hijab and hands.
So we only keep the model's pixels where the clothing changed, and every pixel
the parser marks as face, hair, scarf/hijab, hands, hat, glasses or jewelry is
copied straight from the original photo. Those areas come out bit-identical.

The parser is not always right about what is hijab and what is top (see
protect.py), so the caller can pass extra pixels to protect, and the QA sheet
shows the protected area in cyan so a person can check it.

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


def up_mask(mask: np.ndarray, size_wh: tuple[int, int]) -> np.ndarray:
    """Upscale a boolean mask with smooth (not stair-stepped) edges."""
    if mask.shape[::-1] == tuple(size_wh):
        return mask.astype(bool)
    return cv2.resize(mask.astype(np.float32), size_wh, interpolation=cv2.INTER_LINEAR) > 0.5


def _ellipse(d: float) -> np.ndarray:
    d = max(3, int(round(d)) | 1)
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (d, d))


def harmonise(up: np.ndarray, crop: np.ndarray, both_bg: np.ndarray) -> tuple[np.ndarray, float]:
    """Match the model render's exposure and white balance to the photo.

    The wall is visible in both, so the ratio photo/render on the wall gives a
    smooth gain field. Applying it to the render removes the faint halo where
    render and photo meet. Returns (corrected render, largest gain change).
    """
    if both_bg.mean() < 0.03:
        return up, 0.0
    h, w = crop.shape[:2]
    f = max(1, round(max(h, w) / 400))
    sw, sh = max(8, w // f), max(8, h // f)
    c = cv2.resize(crop, (sw, sh), interpolation=cv2.INTER_AREA).astype(np.float32)
    u = cv2.resize(up, (sw, sh), interpolation=cv2.INTER_AREA).astype(np.float32)
    m = cv2.resize(both_bg.astype(np.float32), (sw, sh), interpolation=cv2.INTER_AREA)
    m = (m > 0.98).astype(np.float32)[..., None]          # stay off the edges
    if m.mean() < 0.02:
        return up, 0.0
    sig = 0.08 * sh
    blur = lambda a: cv2.GaussianBlur(a, (0, 0), sig)
    num, den = blur(c * m), blur(u * m)
    g_all = (c * m).sum((0, 1)) / np.maximum((u * m).sum((0, 1)), 1e-3)
    reg = 0.05 * (u * m).sum((0, 1)) / max(m.sum(), 1.0)  # pull towards the global gain far from any wall
    gain = np.clip((num + reg * g_all) / np.maximum(den + reg, 1e-3), 0.8, 1.25)
    gain = cv2.resize(gain, (w, h), interpolation=cv2.INTER_LINEAR)
    out = np.clip(up.astype(np.float32) * gain, 0, 255).astype(np.uint8)
    return out, float(np.abs(gain - 1).max())


def upscale(model_crop: np.ndarray, size_wh: tuple[int, int], sharpen: float = 0.6) -> np.ndarray:
    """Model output (576x864) up to the crop's real size, with a little edge won back."""
    up = cv2.resize(model_crop, size_wh, interpolation=cv2.INTER_LANCZOS4)
    if sharpen > 0:
        blur = cv2.GaussianBlur(up, (0, 0), max(1.0, size_wh[1] / 1500))
        up = cv2.addWeighted(up, 1 + sharpen, blur, -sharpen, 0)
    return up


@dataclass
class CompositeResult:
    image: np.ndarray          # full-res RGB uint8
    alpha: np.ndarray          # crop-size float32 0..1 (where model pixels were used)
    protected_max_diff: int    # must be 0: max |final - original| over protected pixels
    changed_fraction: float    # share of the crop that took model pixels
    protect: np.ndarray | None = None   # crop-size bool: pixels forced to the original
    revealed_fraction: float = 0.0      # share of the old garment the new one does not cover (model had to invent what is there)
    dropped_fraction: float = 0.0       # stray new-garment blobs over the wall that were thrown away, as share of the crop
    protected_fraction: float = 0.0     # share of the crop that is protected
    bare_torso_fraction: float = 0.0    # share of the old garment where the model shows bare torso skin instead
    hem_drop: float = 0.0               # how far the new hem hangs below the old one, as a share of the crop height (negative = shorter)


def composite(original: np.ndarray, box: tuple[int, int, int, int], model_crop: np.ndarray,
              orig_labels: np.ndarray, model_labels: np.ndarray, feather_frac: float = 0.0025,
              grain: bool = True, sharpen: float = 0.6, seed: int = 0,
              protect_extra: np.ndarray | None = None, harmonise_tone: bool = True,
              drop_islands: bool = True) -> CompositeResult:
    """Paste the model's garment into the full-res original.

    original       full-res RGB uint8 (H, W, 3)
    box            crop box (x0, y0, x1, y1) in full-res pixels
    model_crop     model output for that crop. Any size: resized and lightly sharpened here,
                   unless it already has the crop's size (then it is used as is)
    orig_labels    parser labels for the ORIGINAL crop, any size
    model_labels   parser labels for the MODEL output, any size
    protect_extra  bool mask (crop size or label size) of more pixels to keep from the original,
                   e.g. a hijab drape the parser called "top"
    """
    x0, y0, x1, y1 = box
    cw, ch = x1 - x0, y1 - y0
    size = (cw, ch)
    crop = original[y0:y1, x0:x1]

    if model_crop.shape[:2] == (ch, cw):
        up = model_crop.copy()
    else:
        up = upscale(model_crop, size, sharpen)

    # --- mask logic at label resolution (cheap), upscaled with smooth edges afterwards
    ol = orig_labels.astype(np.uint8)
    lh, lw = ol.shape
    ml = model_labels.astype(np.uint8)
    if ml.shape != ol.shape:
        ml = cv2.resize(ml, (lw, lh), interpolation=cv2.INTER_NEAREST)
    pe_full = keep = None
    prot_l = np.isin(ol, ids(PROTECT))
    if protect_extra is not None:
        if protect_extra.shape == (ch, cw):
            # full-res keep map: 1 = locked, in between = a soft fabric edge (see protect.snap_to_full)
            keep = protect_extra.astype(np.float32)
            pe_full = keep >= 0.999
            prot_l |= cv2.resize(keep, (lw, lh), interpolation=cv2.INTER_AREA) > 0.5
        else:
            pe = protect_extra.astype(bool)
            if pe.shape != ol.shape:
                pe = up_mask(pe, (lw, lh))
            prot_l |= pe
    old = np.isin(ol, ids(GARMENT)) & ~prot_l       # the garment that has to go
    new = np.isin(ml, ids(GARMENT)) & ~prot_l       # where the model put the new one
    obg = (ol == LABELS["background"]) & ~prot_l
    mbg = ml == LABELS["background"]

    dropped = np.zeros_like(old)
    if drop_islands and old.any():
        # a blob of new garment that floats over the wall and never touches the old garment
        # (e.g. a hood poking out behind a protected scarf) is an artefact: keep the wall
        body = cv2.morphologyEx((old | new).astype(np.uint8), cv2.MORPH_CLOSE, _ellipse(lh * 0.004))
        n, cc = cv2.connectedComponents(body, connectivity=8)
        if n > 2:
            flat = cc.ravel()
            tot = np.bincount(flat, minlength=n).astype(np.float64)
            on_bg = np.bincount(flat, weights=obg.ravel().astype(np.float64), minlength=n)
            has_old = np.zeros(n, bool)
            has_old[np.unique(cc[old])] = True
            drop_ids = [i for i in range(1, n) if not has_old[i] and on_bg[i] / max(tot[i], 1) > 0.6]
            if drop_ids:
                dropped = np.isin(cc, drop_ids) & new
                new &= ~dropped

    hem_drop = 0.0
    if old.any() and new.any():
        # hem of the body, not the sleeves: lowest garment pixel in the middle columns
        cols = np.nonzero(old.any(axis=0))[0]
        c0, c1 = cols.min(), cols.max()
        mid = slice(int(c0 + 0.3 * (c1 - c0)), int(c0 + 0.7 * (c1 - c0)) + 1)

        def hem(m: np.ndarray) -> float:
            sub = m[:, mid]
            has = sub.any(axis=0)
            if not has.any():
                return 0.0
            return float(np.median((lh - 1 - np.argmax(sub[::-1], axis=0))[has]))

        hem_drop = (hem(new) - hem(old)) / lh

    change = old | new
    # close pinholes so the swap reads as one garment, not confetti
    change = cv2.morphologyEx(change.astype(np.uint8), cv2.MORPH_CLOSE, _ellipse(lh * 0.004)).astype(bool) & ~prot_l
    revealed = old & ~new

    sig = max(1.0, feather_frac * ch)
    k = lh / ch
    # Over the wall the feather is wide and pushed outwards, so the garment keeps its own edge and
    # render-wall fades into photo-wall. Beside jeans, arms and skin it is tight: the render's
    # version of those is softer than the photo, so as little of it as possible is used.
    ring = cv2.dilate(change.astype(np.uint8), _ellipse(2 * 2.5 * sig * k + 1)).astype(bool) & ~change & obg & (mbg | new)
    near = cv2.dilate(change.astype(np.uint8), _ellipse(2 * 0.4 * sig * k + 1)).astype(bool) & ~change & ~obg
    other = ~obg & ~change & ~prot_l

    protect = up_mask(prot_l, size)
    if pe_full is not None:
        protect |= pe_full
    wgt = (~protect).astype(np.float32)

    def feather(m: np.ndarray, s: float) -> np.ndarray:
        # ignores protected pixels, so nothing of the old garment bleeds back in beside them
        m = (up_mask(m, size) & ~protect).astype(np.float32)
        return cv2.GaussianBlur(m, (0, 0), s) / np.maximum(cv2.GaussianBlur(wgt, (0, 0), s), 1e-3)

    a_wide = feather(change | ring, sig)
    a_tight = feather(change | near, max(1.0, 0.4 * sig))
    tz = cv2.dilate(other.astype(np.uint8), _ellipse(2 * 3 * sig * k + 1)).astype(np.float32)
    tz = cv2.GaussianBlur(cv2.resize(tz, size, interpolation=cv2.INTER_LINEAR), (0, 0), sig)
    alpha = tz * a_tight + (1 - tz) * a_wide
    if keep is not None:
        alpha *= 1.0 - keep                       # soft fabric edge of a recovered drape
    alpha[protect] = 0.0                          # identity areas: exact original pixels
    alpha = np.clip(alpha, 0, 1)
    alpha[alpha < 0.004] = 0.0

    if harmonise_tone:
        up, _ = harmonise(up, crop, up_mask(obg & mbg, size))

    if grain:  # match the camera's grain so the swapped area isn't plasticky
        flat = up_mask(ol == LABELS["background"], size)
        s = noise_sigma(crop, flat)
        rng = np.random.default_rng(seed)
        n = rng.normal(0, s, size=up.shape[:2]).astype(np.float32)[..., None]
        up = np.clip(up.astype(np.float32) + n, 0, 255)

    a = alpha[..., None]
    mixed = (a * up.astype(np.float32) + (1 - a) * crop.astype(np.float32))
    mixed = np.where(a > 0, np.round(mixed), crop).astype(np.uint8)

    out = original.copy()
    out[y0:y1, x0:x1] = mixed
    diff = np.abs(out[y0:y1, x0:x1].astype(np.int16) - crop.astype(np.int16))[protect]
    return CompositeResult(
        image=out,
        alpha=alpha,
        protected_max_diff=int(diff.max()) if diff.size else 0,
        changed_fraction=float((alpha > 0.5).mean()),
        protect=protect,
        revealed_fraction=float(revealed.sum() / max(old.sum(), 1)),
        dropped_fraction=float(dropped.mean()),
        protected_fraction=float(protect.mean()),
        bare_torso_fraction=float((old & (ml == LABELS["torso"])).sum() / max(old.sum(), 1)),
        hem_drop=float(hem_drop),
    )


def overlay(crop: np.ndarray, change: np.ndarray | None, protect: np.ndarray | None) -> np.ndarray:
    """Tint a crop: magenta = pixels taken from the model, cyan = pixels locked to the original."""
    tint = crop.copy()
    if change is not None:
        m = change if change.dtype == bool else change > 0.02
        tint[m] = (0.45 * tint[m] + 0.55 * np.array([255, 60, 120])).astype(np.uint8)
    if protect is not None:
        p = protect.astype(bool)
        tint[p] = (0.5 * tint[p] + 0.5 * np.array([0, 200, 255])).astype(np.uint8)
    return tint


def qa_sheet(original_crop: np.ndarray, model_raw: np.ndarray, final_crop: np.ndarray,
             alpha: np.ndarray, height: int = 1200, protect: np.ndarray | None = None) -> Image.Image:
    """Side by side: original | model raw | final | magenta = model pixels, cyan = locked to the original."""
    def fit(a):
        im = Image.fromarray(a)
        return im.resize((int(im.width * height / im.height), height), Image.LANCZOS)
    panels = [fit(original_crop), fit(model_raw), fit(final_crop), fit(overlay(original_crop, alpha, protect))]
    sheet = Image.new("RGB", (sum(p.width for p in panels) + 30, height), "white")
    x = 0
    for p in panels:
        sheet.paste(p, (x, 0))
        x += p.width + 10
    return sheet
