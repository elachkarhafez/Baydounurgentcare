#!/usr/bin/env python3
"""Offline checks of everything around the model. No weights, no GPU, a few seconds.

    python test_composite.py                 # synthetic studio photo
    python test_composite.py --out /tmp/gs   # also writes the pictures it checked

It draws a studio photo of a person in a black top with a beige hijab whose drape
the "parser" files under the top (the failure seen on real photos), fakes a model
output that paints a hoodie over the drape, and asserts that:

1. the drape is found again and locked, with almost none of the real top locked,
2. face, hands, head wrap and drape come out bit-identical, and nothing outside
   the crop changes,
3. without the fix the drape WOULD be painted over (so the test can fail),
4. a stray blob of garment floating over the wall is thrown away,
5. the real logo artwork lands on a garbled print (position and size),
6. on a blank garment the logo is centred on the chest from shoulder and hip points,
7. a small garment in a product photo is cropped so it fills the frame.
"""

import argparse
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from composite import LABELS, composite, crop_box, qa_sheet  # noqa: E402
from garment import prep_garment  # noqa: E402
from protect import head_covering, snap_to_full  # noqa: E402
import logo as logo_mod  # noqa: E402

WALL, TOP, BEIGE, SKIN, JEANS = (226, 225, 216), (16, 16, 18), (201, 186, 160), (196, 140, 110), (140, 175, 212)


def studio(W=1200, H=1800):
    """(rgb, true labels, labels as the parser gives them, drape mask)."""
    rng = np.random.default_rng(3)
    img = np.empty((H, W, 3), np.float32)
    img[:] = WALL
    img *= np.linspace(1.0, 0.94, W, dtype=np.float32)[None, :, None]      # light falls off across the wall
    lab = np.zeros((H, W), np.uint8)

    def paint(mask, colour, label):
        img[mask] = colour
        lab[mask] = label

    def poly(pts):
        m = np.zeros((H, W), np.uint8)
        cv2.fillPoly(m, [np.array(pts, np.int32)], 1)
        return m.astype(bool)

    def ell(c, axes):
        m = np.zeros((H, W), np.uint8)
        cv2.ellipse(m, c, axes, 0, 0, 360, 1, -1)
        return m.astype(bool)

    paint(poly([(430, 1100), (770, 1100), (800, 1800), (400, 1800)]), JEANS, LABELS["pants"])
    torso = poly([(400, 520), (800, 520), (860, 620), (880, 1150), (790, 1150), (770, 1100), (430, 1100), (410, 1150), (320, 1150), (340, 620)])
    paint(torso, TOP, LABELS["top"])
    paint(ell((365, 1190), (40, 60)), SKIN, LABELS["hands"])
    paint(ell((835, 1190), (40, 60)), SKIN, LABELS["hands"])
    wrap = ell((600, 400), (125, 160))
    paint(wrap, BEIGE, LABELS["hat"])
    paint(ell((600, 420), (85, 110)), SKIN, LABELS["face"])
    drape = poly([(560, 520), (760, 470), (900, 700), (960, 1150), (900, 1240), (840, 900), (700, 660)])
    paint(drape, BEIGE, LABELS["top"])                                      # <- the parser's mistake
    folds = (np.sin(np.arange(W)[None, :] / 23.0 + np.arange(H)[:, None] / 31.0) * 9).astype(np.float32)
    img[drape] += folds[drape][:, None]
    img = cv2.GaussianBlur(img, (0, 0), 1.2) + rng.normal(0, 1.5, img.shape)
    truth = lab.copy()
    truth[drape] = LABELS["scarf"]
    return np.clip(img, 0, 255).astype(np.uint8), truth, lab, drape


def fake_model(crop, labels):
    """A 576x864 'model output': grey hoodie, wider than the top, painted over the drape too."""
    m_in = cv2.resize(crop, (576, 864), interpolation=cv2.INTER_AREA)
    ol = cv2.resize(labels, (576, 864), interpolation=cv2.INTER_NEAREST)
    top = (ol == LABELS["top"]).astype(np.uint8)
    wide = cv2.dilate(top, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25))).astype(bool)
    wide &= ~np.isin(ol, [LABELS["face"], LABELS["hands"], LABELS["hat"]])
    fake = m_in.copy()
    fake[wide] = (96, 98, 110)
    fake[ol == LABELS["face"]] = (fake[ol == LABELS["face"]] * 0.8).astype(np.uint8)   # model-side damage that must be thrown away
    ml = ol.copy()
    ml[wide] = LABELS["top"]
    # a stray blob of "garment" floating on the wall, like a hood poking out behind a scarf
    blob = np.zeros((864, 576), np.uint8)
    cv2.circle(blob, (60, 120), 22, 1, -1)
    fake[blob > 0] = (96, 98, 110)
    ml[blob > 0] = LABELS["top"]
    return fake, ml, blob.astype(bool)


def check_protection(out):
    rgb, truth, parsed, drape = studio()
    H, W = parsed.shape
    box = crop_box(parsed)
    x0, y0, x1, y1 = box
    crop, lab_c, drape_c = rgb[y0:y1, x0:x1], parsed[y0:y1, x0:x1], drape[y0:y1, x0:x1]
    ch, cw = crop.shape[:2]

    found, model, info = head_covering(crop, lab_c)
    real_top = (lab_c == LABELS["top"]) & ~drape_c
    recall = (found & drape_c).sum() / drape_c.sum()
    spill = (found & real_top).sum() / real_top.sum()
    print(f"drape found again: {recall:.1%}, real top wrongly locked: {spill:.2%}")
    assert recall > 0.95, "the drape was not recovered"
    assert spill < 0.01, "too much of the real top was locked"

    keep = snap_to_full(found, crop, lab_c)
    fake, ml, blob = fake_model(crop, lab_c)
    r = composite(rgb, box, fake, lab_c, ml, seed=1, protect_extra=keep)
    final_c = r.image[y0:y1, x0:x1]

    inner = cv2.erode(drape_c.astype(np.uint8), np.ones((25, 25), np.uint8)).astype(bool)
    locked = np.isin(lab_c, [LABELS[k] for k in ("face", "hands", "hat")]) | inner
    outside = np.ones((H, W), bool)
    outside[y0:y1, x0:x1] = False
    print(f"locked pixels: {int(locked.sum())}, max change on them: {int(np.abs(final_c.astype(int) - crop.astype(int))[locked].max())}")
    assert r.protected_max_diff == 0, "protected pixels changed"
    assert (final_c[locked] == crop[locked]).all(), "face, hands, head wrap or drape changed"
    assert (r.image[outside] == rgb[outside]).all(), "pixels outside the crop changed"
    top_c = cv2.erode(real_top.astype(np.uint8), np.ones((15, 15), np.uint8)).astype(bool)
    assert np.abs(final_c[top_c].astype(int) - crop[top_c].astype(int)).mean() > 40, "the old top was not replaced"

    # the same paste-back WITHOUT the recovered drape must fail this check, or the test proves nothing
    bad = composite(rgb, box, fake, lab_c, ml, seed=1)
    lost = (np.abs(bad.image[y0:y1, x0:x1].astype(int) - crop.astype(int)).max(-1) > 20)[inner].mean()
    print(f"without the fix, {lost:.0%} of the drape is painted over")
    assert lost > 0.5

    blob_f = cv2.resize(blob.astype(np.uint8), (cw, ch), interpolation=cv2.INTER_NEAREST).astype(bool)
    blob_f = cv2.erode(blob_f.astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool)
    assert r.dropped_fraction > 0 and (final_c[blob_f] == crop[blob_f]).all(), "the stray blob on the wall was kept"
    print("stray blob over the wall: dropped")

    if out:
        qa_sheet(crop, fake, final_c, r.alpha, height=900, protect=r.protect).save(out / "test_qa.jpg", quality=88)
        qa_sheet(crop, fake, bad.image[y0:y1, x0:x1], bad.alpha, height=900, protect=bad.protect).save(out / "test_qa_without_fix.jpg", quality=88)


def check_logo(out):
    art = np.zeros((300, 760, 4), np.float32)
    ink = np.zeros((300, 760), np.uint8)
    cv2.putText(ink, "COFFEE", (10, 130), cv2.FONT_HERSHEY_DUPLEX, 4.0, 255, 22, cv2.LINE_AA)
    cv2.putText(ink, "talks", (150, 270), cv2.FONT_HERSHEY_DUPLEX, 4.0, 255, 22, cv2.LINE_AA)
    art[..., :3] = (0.96, 0.94, 0.9)
    art[..., 3] = ink / 255.0
    ys, xs = np.nonzero(art[..., 3] > 0.05)
    art = art[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

    H, W = 864, 576
    garment = np.zeros((H, W), bool)
    garment[250:700, 110:470] = True
    img = np.full((H, W, 3), 225, np.uint8)
    img[garment] = (24, 28, 52)
    s, ang = 0.27, np.radians(4)
    true_M = np.array([[s * np.cos(ang), -s * np.sin(ang), 190], [s * np.sin(ang), s * np.cos(ang), 380]], np.float32)
    placed = cv2.warpAffine(art[..., 3], true_M, (W, H), flags=cv2.INTER_LINEAR)
    # garble it the way a try-on model does: wobble the letters and add a blob
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    garbled = cv2.remap(placed, xx + 3 * np.sin(yy / 9), yy + 3 * np.sin(xx / 7), cv2.INTER_LINEAR)
    cv2.circle(garbled, (318, 446), 7, 1.0, -1)
    img = (img * (1 - garbled[..., None]) + 240 * garbled[..., None]).astype(np.uint8)

    fit = logo_mod.fit_logo(img, garment, art)
    assert fit is not None, "the print was not found"
    ah, aw = art.shape[:2]
    c = np.array([aw / 2, ah / 2, 1.0])
    err = float(np.linalg.norm(fit.M @ c - true_M @ c))
    scale = float(np.sqrt(abs(np.linalg.det(fit.M[:, :2])))) / s
    print(f"logo fit {fit.score:.2f}: centre off by {err:.1f} px, size x{scale:.3f}")
    assert err < 5 and 0.93 < scale < 1.07, "the logo was placed in the wrong spot or at the wrong size"

    clean = logo_mod.erase_print(img, garment, fit, art)
    drawn = logo_mod.draw_logo(cv2.resize(clean, (W * 2, H * 2), interpolation=cv2.INTER_CUBIC), fit, art, garment)
    got = (cv2.resize(drawn, (W, H), interpolation=cv2.INTER_AREA).astype(int).mean(-1) > 150) & garment
    want = placed > 0.5
    if out:
        Image.fromarray(np.hstack([img, clean, cv2.resize(drawn, (W, H), interpolation=cv2.INTER_AREA)])).save(out / "test_logo.jpg", quality=90)
    match = logo_mod._ncc(got, want)       # overlap after a slight blur: thin strokes, so 1-2 px matter
    left = ((clean.astype(int).mean(-1) > 120) & garment).sum() / max(want.sum(), 1)
    print(f"redrawn logo matches the real artwork: {match:.2f}; garbled print left after wiping: {left:.1%}")
    assert match > 0.75, "the redrawn logo does not match the artwork"
    assert left < 0.01, "parts of the model's garbled print are still there"


def check_chest_placement():
    """A blank garment has no print to fit to: the logo goes on the chest from shoulder and hip points."""
    art = np.ones((120, 300, 4), np.float32)      # a plain white block of ink
    garment = np.zeros((864, 576), bool)
    garment[250:720, 120:460] = True
    fit = logo_mod.place_on_chest(art, garment, (200, 300), (400, 300), (220, 600), (380, 600), width=0.70, drop=0.28)
    centre = fit.M @ np.array([150, 60, 1.0])
    scale = float(np.sqrt(abs(np.linalg.det(fit.M[:, :2]))))
    print(f"chest placement: centre {centre.round(1).tolist()}, logo width {scale * 300:.0f} px, on garment {fit.on_garment:.0%}")
    assert np.allclose(centre, (300, 384), atol=1.0), "the logo is not centred between the shoulders"
    assert abs(scale * 300 - 140) < 1.0, "the logo is not 70% of the shoulder width"
    assert fit.on_garment > 0.99
    drawn = logo_mod.draw_logo(np.full((864, 576, 3), 30, np.uint8), fit, art, garment)
    ys, xs = np.nonzero(drawn.astype(int).mean(-1) > 80)
    assert abs(xs.mean() - 300) < 3 and abs(ys.mean() - 384) < 3, "the drawn logo is off centre"


def check_garment_prep():
    img = np.full((1500, 1200, 3), 238, np.uint8)
    cv2.rectangle(img, (480, 600), (720, 900), (30, 40, 90), -1)          # a small flat-lay garment
    crop, info = prep_garment(Image.fromarray(img), None, "flat-lay")
    print(f"flat lay cropped: garment share {info['garment_share_before']:.0%} -> {info['garment_share_after']:.0%}")
    assert info["cropped"] and info["garment_share_after"] > 4 * info["garment_share_before"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", help="folder for the pictures the checks looked at")
    a = ap.parse_args()
    out = Path(a.out) if a.out else None
    if out:
        out.mkdir(parents=True, exist_ok=True)
    check_protection(out)
    check_logo(out)
    check_chest_placement()
    check_garment_prep()
    print("PASS")


if __name__ == "__main__":
    main()
