---
name: garment-swap
description: Put a client's real product (hoodie, sweatshirt, tee, jacket) onto a real photo of a person, changing only the clothing. Face, hijab/scarf, hair, hands and pose stay pixel-identical to the original, and the brand's real logo file replaces the print the model redraws. Use when the user asks to swap, change or replace what someone is wearing in a photo, do a virtual try-on, or put merch on a model/client photo.
---

# Garment swap (identity-locked virtual try-on)

The job: a client already has good studio photos of a person and wants their own
garment on that person. The result must not look AI-made and must not change the
person. So the model only paints the clothing, and everything that makes the person
who they are is copied back from the original file untouched.

## How it works

1. **Parse** the photo with the FASHN human parser (18 classes: face, hair, scarf,
   top, arms, hands, pants...).
2. **Recover the hijab** (`scripts/protect.py`). The parser usually labels only the
   part of a hijab wrapped round the head and files the drape over the shoulder
   under "top". Fabric that has the head covering's colours and is connected to it
   is found and locked too, with a soft edge measured against the colours right
   beside it. Same for long hair lying over the top.
3. **Plan** (`plan.jpg`): cyan = locked to the original, magenta = the garment that
   will be replaced. Written before the slow part so a wrong mask costs 5 seconds.
4. **Prep the product photo** (`scripts/garment.py`): crop it to the garment so the
   garment fills the model's 576x864 frame instead of arriving as a thumbnail.
5. **Try on** with FASHN VTON v1.5 (Apache-2.0, open weights, 972M params, maskless)
   on a head-to-hips crop. Half precision on Apple silicon (2.6x faster).
6. **Real logo** (`scripts/logo.py`, with `--logo`): the letters always come from the
   client's own logo file, never from the model. Two ways to place it:
   - *chest*: the garment photo is **blank** (the supplier's plain hoodie). The model
     draws a plain garment, and the logo is centred on the chest from the person's
     shoulder and hip points, sized as a share of the shoulder width. This is the
     reliable route: the model is good at plain cloth and bad at letters.
   - *print*: the garment photo already carries the print. The model's redrawn print
     is found, the real artwork is fitted over it (position, size, tilt), and the
     model's letters are wiped.
   Either way the artwork is drawn at full resolution, bent along the fabric's folds,
   shaded by the cloth under it, and softened to the cloth's own sharpness.
7. **Upscale** (`scripts/upscaler.py`): Real-ESRGAN x4, then resampling, so garment
   edges are crisp next to the camera-sharp jeans and hands.
8. **Paste back** (`scripts/composite.py`): only garment pixels come from the model.
   Where the model drew the new garment shorter than the old one (and invented a
   waistband or bare skin under it), the fabric is extended down over that area, so
   nothing reads as a crop top. Stray blobs of garment floating over the wall are
   dropped, the render's tone is matched to the photo on the wall, the feather is
   wide over the wall and tight beside jeans and skin, and camera grain is added.
   Locked pixels are forced to the original and checked.
9. **Rank** the samples (logo fit, fabric colour vs the product, a hem that hangs
   over the waistband, how much of the old top the new one fails to cover, artefacts)
   and write `best.jpg` and `all.jpg`.

## Setup (once per machine)

Installs into `~/garment-swap` only. Needs ~4 GB free and Python 3.10-3.13 (the
script finds one, or uses `uv` if it is installed; macOS's own 3.9 is too old).
Ask the user before running this on their computer.

```
bash .claude/skills/garment-swap/scripts/setup.sh
~/garment-swap/venv/bin/python .claude/skills/garment-swap/scripts/test_composite.py   # offline checks, must print PASS
```

Apple silicon runs on the GPU (MPS); the script patches the one float64 call MPS
can't do. NVIDIA works too (bf16). CPU works but takes a long time per image.

## Run it in this order

```
PY=~/garment-swap/venv/bin/python
S=.claude/skills/garment-swap/scripts/swap.py

# 1. Plan, 5 s. Open plan.jpg: the whole hijab, the face and the hands must be cyan.
$PY $S --person photo.jpg --out runs/hoodie-DSC00655 --plan-only

# 2. Full run: 4 samples, ranked. Blank garment photo + logo file is the best input.
$PY $S --person photo.jpg --garment blank-hoodie.jpg --garment-type model \
  --logo brand-logo.png --logo-place chest --out runs/hoodie-DSC00655 --export-long-side 2160

# 3. Change your mind about anything after the model: seconds, the model is not run again.
$PY $S --person photo.jpg --out runs/hoodie-DSC00655 --recomposite \
  --logo brand-logo.png --wipe-other-prints --export-long-side 2160
```

- `--garment-type flat-lay` for a product shot on a plain background (best);
  `model` if the garment photo is someone wearing it (works, but anything in front
  of the garment, a cup or an arm, leaves a hole the model has to guess).
- `--logo`: transparent PNG/WebP of the chest print in its printed colours (for a
  light-on-dark print use the light version of the logo). Pull it from the client's
  site or brand kit. Without it, check every letter: the model redraws them.
- `--logo-place chest` for a blank garment photo, `print` when the photo carries the
  print, `auto` (default) picks print if the model drew one. With chest placement,
  `--logo-width 0.70` (share of shoulder width) and `--logo-drop 0.28` (how far below
  the shoulders, as a share of shoulder-to-hip) move and size it; tune them with
  `--recomposite` in a minute. Keep the logo above a hoodie's pocket.
- `--no-cover` turns off extending the garment over parts of the old top the model
  left uncovered.
- `--wipe-other-prints`: removes prints the model drew away from the chest (sleeve,
  hem). They nearly always come out as squiggles. Say so to the user if the real
  garment has a sleeve print: it will be missing, not wrong.
- `--protect-mask keep.png` (white = keep the original) when plan.jpg shows
  something that should be cyan and is not. `--no-auto-protect` turns the hijab
  recovery off.
- `--preview` is 1 sample at 14 steps for a fast look at fit and placement.
- `--precision fp32` if half precision ever misbehaves (it falls back by itself on
  a blank result). `--upscaler lanczos` to skip Real-ESRGAN.

Timing on a 32 GB Apple M-series laptop: plan 5 s, model about 1 min 45 s per
sample at 30 steps (4 samples about 7 minutes; it was 21 in full precision),
paste-back about 12 s per sample. The same `--seed` gives the same picture in
half and full precision.

## Check before showing anyone

- `plan.jpg` first, every time. The report line "locked pixels identical" only says
  the locked area did not change. Whether the locked area is the right area is what
  plan.jpg and the cyan in `qa_N.jpg` are for.
- `all.jpg` is every sample, best first. The ranking is a guide for which to open
  first, not a verdict.
- A sample marked **REJECT** shows bare skin (midriff or chest) the photo never
  had: the model drew a shorter garment and invented what was under the old top.
  Never deliver one. If every sample is rejected, the product photo is hiding the
  garment's hem (a table, crossed arms): get a full-length flat lay or try `--seed`.
- Open the chosen `final_N.jpg` at 100% on the chest logo, the neckline, the cuffs,
  the hem over the jeans and along the hijab edge.
- `run.json` lists warnings, and per sample: logo fit (below 0.6 means the placement
  is a guess), whether the logo hangs off the garment, how much of the old top is
  left uncovered, and how much the saved
  JPEG changed the locked pixels (re-encoding is never bit-exact; `--png` saves a
  lossless copy).
- Try a different `--seed` or `--steps 50` when a sample is close but not right.

## Getting a clean result

- **Blank garment photo plus the logo file is the best input.** Ask the client for the
  supplier's plain product shot (often already in their Canva or mock-up board) and
  the logo. On Noor's hoodie this gave a real hoodie with hood, pocket and cuffs,
  where the printed cafe photo gave a flat blob with a misspelled logo.
- Otherwise: front flat lay, whole garment, even light, plain background, at least
  1500 px tall. A worn photo taken from a site at 800 px with a cup in front and the
  hem behind a table is a rough test, not a source: the model draws what it sees,
  so a hidden hem becomes a crop top.
- **Give it the logo file.** It is the difference between a misspelled print and the
  client's real one.
- Use the **untouched** camera originals, not FaceApp/filtered exports, so the
  person stays exactly as shot.
- Pose matters: hands in pockets hide cuffs; arms close to the body make hoodie
  sleeves easier. A hijab draped over the chest stays in front of the hoodie (it is
  locked), so part of the logo, the hood and the drawstrings can be hidden behind
  it. That is realistic.
- Light: studio light on the person should roughly match the garment photo. If the
  new garment looks flat, re-shoot the flat lay in similar soft light.

## Limits (say these plainly to the user)

- The model's native output is 576x864 for the crop. Real-ESRGAN makes edges crisp
  but does not invent fleece texture: at 100% on a 24 MP file the fabric is smoother
  than a real photo. It holds up at social sizes (1080-2160 px long side).
- The fit is the model's guess from one product photo: length, hood, pocket and
  cuffs can differ from the real garment. Compare with the product.
- With `--logo` the letters are exact and the artwork bends a little with the folds,
  but it is still one flat piece placed by position, size and tilt. On a strongly
  turned body it will look pasted on. Chest placement is centred on the body, so a
  hijab draped across the chest hides part of it, as it would in life. Prints
  elsewhere on the garment (sleeve, back) are not added.
- A hijab the same colour as the top cannot be separated automatically (the run
  warns): make a keep mask and pass `--protect-mask`.
- Where the new garment is shorter than the old one, the model invents what was
  under the old top (a waistband, skin). `revealed_fraction` in run.json says how
  much; prefer samples where it is small.
- If it isn't good enough, the paid FASHN API (Try-On v1.6 / Try-On Max) goes up to
  2K-4K. Pricing seen Dec 2026: $0.075 per credit, $7.50 minimum, 1 credit per
  v1.6 image, Try-On Max 2-5 credits at 1K-4K. It needs an account and money, so
  ask the user first, and the same paste-back can run on its output.
- Never deliver the model's raw frame; always the composited `final_N.jpg`.
- Client photos and products are the client's: don't upload them to public demos.

## Files

- `scripts/setup.sh`: venv, pinned FASHN VTON v1.5 code, weights, MPS patch, upscaler
- `scripts/swap.py`: the whole run (plan, try-on, logo, paste-back, ranking, run.json)
- `scripts/protect.py`: hijab/hair recovery and the soft keep map
- `scripts/garment.py`: product photo crop, colour comparison, sample score
- `scripts/logo.py`: find the model's print, fit and draw the real artwork
- `scripts/upscaler.py`: Real-ESRGAN x4 with a plain-resampling fallback
- `scripts/composite.py`: the paste-back and identity check (no model needed)
- `scripts/test_composite.py`: offline checks of all of the above on a synthetic photo
