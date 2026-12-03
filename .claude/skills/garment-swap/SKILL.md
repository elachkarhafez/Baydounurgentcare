---
name: garment-swap
description: Put a client's real product (hoodie, sweatshirt, tee, jacket) onto a real photo of a person, changing only the clothing. Face, hijab/scarf, hair, hands and pose stay pixel-identical to the original. Use when the user asks to swap, change or replace what someone is wearing in a photo, do a virtual try-on, or put merch on a model/client photo.
---

# Garment swap (identity-locked virtual try-on)

The job: a client already has good studio photos of a person and wants their own
garment on that person. The result must not look AI-made and must not change the
person. So the model only paints the clothing, and everything that makes the person
who they are is copied back from the original file untouched.

## How it works

1. **Parse** the photo with the FASHN human parser (18 classes: face, hair, scarf,
   top, arms, hands, pants...).
2. **Crop** head-to-hips at the model's 2:3 aspect, with room below the hem so a
   longer hoodie can fall naturally (`--hem-room`).
3. **Try on** with FASHN VTON v1.5 (Apache-2.0, open weights, 972M params, maskless,
   trained to keep hijabs and body details). It outputs 576x864 for the crop.
   Run 4 samples and pick the best.
4. **Paste back** (`scripts/composite.py`): only pixels that are garment in the
   original or in the result are taken from the model, with a soft edge. Face, hair,
   scarf/hijab, hands, hat, glasses and jewelry are forced to the original pixels and
   verified (`protected_pixels_identical` in `run.json` must be `true`). Camera grain
   is measured on the studio wall and added to the new garment so it isn't plasticky.

## Setup (once per machine)

Installs into `~/garment-swap` only. Needs ~3 GB free and Python 3.10-3.13.
Ask the user before running this on their computer.

```
bash .claude/skills/garment-swap/scripts/setup.sh
```

Apple silicon runs on the GPU (MPS); the script patches the one float64 call MPS
can't do. NVIDIA works too (bf16). CPU works but takes a long time per image.

## Run

```
~/garment-swap/venv/bin/python .claude/skills/garment-swap/scripts/swap.py \
  --person path/to/photo.jpg \
  --garment path/to/hoodie_flatlay.jpg --garment-type flat-lay \
  --out runs/hoodie-DSC00655 --samples 4 --steps 30 --export-long-side 2160
```

- `--garment-type flat-lay` for a product shot on a plain background (best);
  `model` if the garment photo is someone wearing it (works, but a cup or arm over
  the logo will be copied as a hole or a blur).
- Look at every `qa_N.jpg` (original | raw | final | magenta = model pixels) and
  open `final_N.jpg` at 100% on the chest logo, the neckline, the cuffs and the
  hijab edge before showing anyone.
- Try a different `--seed` or `--steps 50` when a sample is close but not right.

## Getting a clean result

- **Garment photo is the biggest lever.** Front flat lay, whole garment, even light,
  plain background, logo sharp and straight, at least 1500 px tall. Sleeve prints
  need a photo that shows them.
- Use the **untouched** camera originals, not FaceApp/filtered exports, so the
  person stays exactly as shot.
- Pose matters: hands in pockets hide cuffs; arms close to the body make hoodie
  sleeves easier. A hijab draped over the chest stays in front of the hoodie (it is
  protected), so the hood and drawstrings may be partly hidden. That is realistic.
- Light: studio light on the person should roughly match the garment photo. If the
  new garment looks flat, re-shoot the flat lay in similar soft light.

## Limits (say these plainly to the user)

- Native output is 576x864 for the crop, upscaled into the full photo. Sharp at
  social sizes (1080-2160 px long side); soft if printed big or zoomed to 100% on a
  24 MP file. Small text on the garment can blur.
- The model can redraw logo letters slightly. Check spelling and shape every time.
- If it isn't good enough, the paid FASHN API (Try-On v1.6 / Try-On Max) goes up to
  2K-4K. Pricing seen Dec 2026: $0.075 per credit, $7.50 minimum, 1 credit per
  v1.6 image, Try-On Max 2-5 credits at 1K-4K. It needs an account and money, so
  ask the user first, and the same paste-back can run on its output.
- Never deliver the model's raw frame; always the composited `final_N.jpg`.
- Client photos and products are the client's: don't upload them to public demos.

## Files

- `scripts/setup.sh`: venv, pinned FASHN VTON v1.5 code, weights, MPS patch
- `scripts/swap.py`: crop, try-on, composite, QA sheet, run.json
- `scripts/composite.py`: the paste-back and identity check (no model needed)
- `scripts/test_composite.py`: offline check of the paste-back on any photo
