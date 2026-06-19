#!/usr/bin/env bash
# Run the backend in dev mode using mocks (no FiftyOne/YOLO required)
set -euo pipefail
ROOT=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)

# Enable mock mode by default for local dev
export WILDLENS_USE_MOCKS=${WILDLENS_USE_MOCKS:-1}

# Load .env safely if present (skip comments/blank lines)
if [ -f "$ROOT/.env" ]; then
  set -a
  # shellcheck disable=SC1090
  . "$ROOT/.env"
  set +a
fi

# Run from the backend folder so Python modules resolve as `app`.
cd "$ROOT"

if [ -x ".venv/bin/uvicorn" ]; then
  .venv/bin/uvicorn app.main:app --reload --port 8000
else
  uvicorn app.main:app --reload --port 8000
fi
