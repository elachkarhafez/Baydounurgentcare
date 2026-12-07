#!/usr/bin/env bash
# One-time setup for the garment swap on a Mac (Apple silicon) or a Linux/NVIDIA box.
# Installs into ~/garment-swap (venv, FASHN VTON v1.5 code, ~2.2 GB of weights,
# plus the 64 MB Real-ESRGAN upscaler). Nothing outside that folder is touched.
# Re-running is safe and quick.
set -euo pipefail

ROOT="${GARMENT_SWAP_HOME:-$HOME/garment-swap}"
COMMIT=7c0f10af3f91ad4048fe9729c470a13ef905d25a   # fashn-AI/fashn-vton-1.5, Feb 1 2026
ESRGAN_URL=https://github.com/xinntao/Real-ESRGAN/releases/download/v0.1.0/RealESRGAN_x4plus.pth
ESRGAN_SHA=4fa0d38905f75ac06eb49a7951b426670021be3018265fd191d2125df9d682f1

# Find a Python 3.10-3.13. macOS ships 3.9, which is too old.
ok_py() { "$1" -c 'import sys; sys.exit(0 if (3,10) <= sys.version_info[:2] <= (3,13) else 1)' 2>/dev/null; }
PY=""
for c in "${PYTHON:-}" python3.12 python3.13 python3.11 python3.10 python3; do
  if [ -n "$c" ] && command -v "$c" >/dev/null 2>&1 && ok_py "$c"; then PY="$c"; break; fi
done
if [ -z "$PY" ]; then
  UV="$(command -v uv || true)"; [ -z "$UV" ] && [ -x "$HOME/.local/bin/uv" ] && UV="$HOME/.local/bin/uv"
  if [ -n "$UV" ]; then
    "$UV" python install 3.12 >/dev/null 2>&1 || true
    PY="$("$UV" python find 3.12)"
  fi
fi
if [ -z "$PY" ] || ! ok_py "$PY"; then
  echo "Need Python 3.10-3.13 and found none."
  echo "Easiest (no password): install uv from https://docs.astral.sh/uv/ then run this script again."
  echo "Or: brew install python@3.12, then PYTHON=python3.12 bash setup.sh"
  exit 1
fi
echo "Using $("$PY" --version) at $PY"

mkdir -p "$ROOT"
cd "$ROOT"

if [ ! -d fashn-vton-1.5 ]; then
  git clone https://github.com/fashn-AI/fashn-vton-1.5.git
fi
git -C fashn-vton-1.5 fetch --depth 1 origin "$COMMIT" 2>/dev/null || true
git -C fashn-vton-1.5 checkout -q "$COMMIT"

# Apple GPUs (MPS) have no float64: the rope helper asks for it. Use float32 there.
sed -i.bak 's/dtype=torch.float64, device=pos.device)/dtype=(torch.float32 if pos.device.type == "mps" else torch.float64), device=pos.device)/' \
  fashn-vton-1.5/src/fashn_vton/tryon_mmdit.py

[ -d venv ] || "$PY" -m venv venv
# shellcheck disable=SC1091
. venv/bin/activate
python -m pip install -q --upgrade pip
python -m pip install -q torch torchvision
python -m pip install -q safetensors huggingface_hub pillow numpy opencv-python-headless tqdm einops matplotlib fashn-human-parser spandrel
if [ "$(uname)" = "Darwin" ]; then
  python -m pip install -q onnxruntime
else
  python -m pip install -q onnxruntime-gpu || python -m pip install -q onnxruntime
fi
python -m pip install -q --no-deps -e fashn-vton-1.5

if [ ! -f weights/model.safetensors ] || [ ! -f weights/dwpose/yolox_l.onnx ]; then
  python fashn-vton-1.5/scripts/download_weights.py --weights-dir "$ROOT/weights"
fi

# Sharper upscaler (optional: the swap falls back to plain resampling without it).
UP="$ROOT/weights/upscale/RealESRGAN_x4plus.pth"
sha() { if command -v sha256sum >/dev/null 2>&1; then sha256sum "$1" | cut -d' ' -f1; else shasum -a 256 "$1" | cut -d' ' -f1; fi; }
if [ ! -f "$UP" ] || [ "$(sha "$UP")" != "$ESRGAN_SHA" ]; then
  mkdir -p "$(dirname "$UP")"
  if curl -fsSL -o "$UP.part" "$ESRGAN_URL" && [ "$(sha "$UP.part")" = "$ESRGAN_SHA" ]; then
    mv "$UP.part" "$UP"
  else
    rm -f "$UP.part"
    echo "Could not fetch or verify the Real-ESRGAN upscaler; swaps will use plain resampling."
  fi
fi

python - <<'EOF'
import os, torch
dev = "cuda" if torch.cuda.is_available() else ("mps" if torch.backends.mps.is_available() else "cpu")
up = os.path.exists(os.path.expanduser(os.environ.get("GARMENT_SWAP_HOME", "~/garment-swap")) + "/weights/upscale/RealESRGAN_x4plus.pth")
print(f"\nReady. torch {torch.__version__}, device: {dev}, sharp upscaler: {'yes' if up else 'no'}")
EOF
echo "Check the install any time with: $ROOT/venv/bin/python <skill>/scripts/test_composite.py"
echo "Run swaps with: $ROOT/venv/bin/python <skill>/scripts/swap.py --person ... --garment ... --out ..."
