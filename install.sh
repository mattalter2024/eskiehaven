#!/usr/bin/env bash
# EskieHaven One-Command Installer (Linux & macOS)
# Downloads the prebuilt standalone self-executable from GitHub Releases
# (or falls back to building from source with automatic portable Go install).
set -euo pipefail

REPO="mattalter2024/eskiehaven"
INSTALL_DIR="${HOME}/.local/bin"
BIN_PATH="${INSTALL_DIR}/eskiehaven"

OS="$(uname -s | tr '[:upper:]' '[:lower:]')"
ARCH="$(uname -m)"
case "$ARCH" in
  x86_64|amd64) ARCH="amd64" ;;
  arm64|aarch64) ARCH="arm64" ;;
  *) echo "Unsupported architecture: $ARCH" >&2; exit 1 ;;
esac

ASSET="eskiehaven-${OS}-${ARCH}"
URL="https://github.com/${REPO}/releases/latest/download/${ASSET}"

mkdir -p "$INSTALL_DIR"
echo "Installing EskieHaven (${OS}/${ARCH}) to ${BIN_PATH}..."

if command -v curl >/dev/null 2>&1 && curl -fsSL "$URL" -o "$BIN_PATH"; then
  chmod +x "$BIN_PATH"
  echo "Installed standalone binary to ${BIN_PATH}"
else
  echo "Prebuilt binary unavailable for ${OS}/${ARCH}; building from source..."
  TMP_DIR="$(mktemp -d)"
  trap 'rm -rf "$TMP_DIR"' EXIT
  git clone --depth 1 "https://github.com/${REPO}.git" "$TMP_DIR/eskiehaven"
  "$TMP_DIR/eskiehaven/eskiehaven.sh" --build
  cp "$TMP_DIR/eskiehaven/eskiehaven" "$BIN_PATH"
  chmod +x "$BIN_PATH"
  echo "Built and installed standalone binary to ${BIN_PATH}"
fi

echo ""
echo "Run EskieHaven anytime with:"
echo "  ${BIN_PATH}"
if [[ ":${PATH}:" != *":${INSTALL_DIR}:"* ]]; then
  echo "(Tip: add ${INSTALL_DIR} to your PATH to run 'eskiehaven' directly.)"
fi
