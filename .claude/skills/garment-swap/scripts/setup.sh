#!/usr/bin/env bash
# One-time setup for the garment swap on a Mac (Apple silicon) or a Linux/NVIDIA box.
# Installs into ~/garment-swap (venv, FASHN VTON v1.5 code, ~2.3 GB of weights).
# Nothing outside that folder is touched. Re-running is safe.
set -euo pipefail

ROOT="${GARMENT_SWAP_HOME:-$HOME/garment-swap}"
COMMIT=7c0f10af3f91ad4048fe9729c470a13ef905d25a   # fashn-AI/fashn-vton-1.5, Feb 1 2026
PY="${PYTHON:-python3}"

mkdir -p "$ROOT"
cd "$ROOT"

"$PY" - <<'EOF'
import sys
v = sys.version_info
if not (3, 10) <= v[:2] <= (3, 13):
    sys.exit(f"Need Python 3.10-3.13, found {v.major}.{v.minor}. On a Mac: brew install python@3.12, then PYTHON=python3.12 bash setup.sh")
EOF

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
python -m pip install -q safetensors huggingface_hub pillow numpy opencv-python-headless tqdm einops matplotlib fashn-human-parser
if [ "$(uname)" = "Darwin" ]; then
  python -m pip install -q onnxruntime
else
  python -m pip install -q onnxruntime-gpu || python -m pip install -q onnxruntime
fi
python -m pip install -q --no-deps -e fashn-vton-1.5

python fashn-vton-1.5/scripts/download_weights.py --weights-dir "$ROOT/weights"

python - <<'EOF'
import torch
dev = "cuda" if torch.cuda.is_available() else ("mps" if torch.backends.mps.is_available() else "cpu")
print(f"\nReady. torch {torch.__version__}, device: {dev}")
EOF
echo "Run swaps with: $ROOT/venv/bin/python <skill>/scripts/swap.py --person ... --garment ... --out ..."
