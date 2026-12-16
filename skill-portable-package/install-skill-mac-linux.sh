#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC_DIR="${SCRIPT_DIR}/ebook-flipbook-builder"
DEST_DIR="${HOME}/.gemini/config/skills/ebook-flipbook-builder"

mkdir -p "${HOME}/.gemini/config/skills"
rm -rf "${DEST_DIR}"
cp -R "${SRC_DIR}" "${DEST_DIR}"

echo "[OK] Installed skill 'ebook-flipbook-builder' to: ${DEST_DIR}"
