#!/usr/bin/env bash
# EskieHaven — Self-Executable Launcher & Automatic Toolchain Bootstrapper (Linux / macOS)
# Usage:
#   ./eskiehaven.sh                Launch EskieHaven immediately (uses native binary, Go, Python, Node, or browser)
#   ./eskiehaven.sh --build        Build the standalone native single-file executable (auto-installs Go if needed)
#   ./eskiehaven.sh --install-tools Install portable Go toolchain locally into ./.tools/go (no sudo required)
#   ./eskiehaven.sh --port 9000    Run on a custom port

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TOOLS_DIR="${SCRIPT_DIR}/.tools"
LOCAL_GO_BIN="${TOOLS_DIR}/go/bin/go"
DIST_DIR="${SCRIPT_DIR}/dist"
GO_VERSION="1.24.3"
PORT="8787"
MODE="run"
NO_OPEN=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --build) MODE="build"; shift ;;
    --install-tools) MODE="install-tools"; shift ;;
    --no-open) NO_OPEN="--no-open"; shift ;;
    --port) PORT="${2:-8787}"; shift 2 ;;
    -h|--help)
      sed -n '2,8p' "$0"
      exit 0
      ;;
    *) shift ;;
  esac
done

detect_platform() {
  local os arch
  os="$(uname -s | tr '[:upper:]' '[:lower:]')"
  arch="$(uname -m)"
  case "$arch" in
    x86_64|amd64) arch="amd64" ;;
    arm64|aarch64) arch="arm64" ;;
    *) echo "Unsupported CPU architecture: $arch" >&2; exit 1 ;;
  esac
  echo "${os}-${arch}"
}

install_portable_go() {
  if command -v go >/dev/null 2>&1; then
    echo "Go is already available: $(go version)"
    return 0
  fi
  if [[ -x "$LOCAL_GO_BIN" ]]; then
    echo "Portable Go already installed: $("$LOCAL_GO_BIN" version)"
    return 0
  fi

  local plat os arch url tmp_tar
  plat="$(detect_platform)"
  os="${plat%-*}"
  arch="${plat#*-}"
  url="https://go.dev/dl/go${GO_VERSION}.${os}-${arch}.tar.gz"

  echo "Installing portable Go ${GO_VERSION} into ${TOOLS_DIR}/go (no root required)..."
  mkdir -p "$TOOLS_DIR"
  tmp_tar="${TOOLS_DIR}/go.tar.gz"
  if command -v curl >/dev/null 2>&1; then
    curl -fsSL "$url" -o "$tmp_tar"
  elif command -v wget >/dev/null 2>&1; then
    wget -qO "$tmp_tar" "$url"
  else
    echo "Error: curl or wget is required to download portable Go." >&2
    exit 1
  fi
  rm -rf "${TOOLS_DIR}/go"
  tar -C "$TOOLS_DIR" -xzf "$tmp_tar"
  rm -f "$tmp_tar"
  echo "Installed: $("$LOCAL_GO_BIN" version)"
}

get_go_cmd() {
  if command -v go >/dev/null 2>&1; then
    command -v go
  elif [[ -x "$LOCAL_GO_BIN" ]]; then
    echo "$LOCAL_GO_BIN"
  else
    echo ""
  fi
}

build_native_binary() {
  local go_cmd plat out_bin
  go_cmd="$(get_go_cmd)"
  if [[ -z "$go_cmd" ]]; then
    install_portable_go
    go_cmd="$(get_go_cmd)"
  fi
  plat="$(detect_platform)"
  mkdir -p "$DIST_DIR"
  out_bin="${DIST_DIR}/eskiehaven-${plat}"
  echo "Building standalone self-executable: ${out_bin}"
  (cd "$SCRIPT_DIR" && CGO_ENABLED=0 "$go_cmd" build -trimpath -ldflags="-s -w" -o "$out_bin" .)
  chmod +x "$out_bin"
  cp "$out_bin" "${SCRIPT_DIR}/eskiehaven"
  chmod +x "${SCRIPT_DIR}/eskiehaven"
  echo "Built successfully! Run ./eskiehaven anytime with zero dependencies."
}

if [[ "$MODE" == "install-tools" ]]; then
  install_portable_go
  exit 0
fi

if [[ "$MODE" == "build" ]]; then
  build_native_binary
  exit 0
fi

# 1. Run prebuilt native binary if available
PLAT="$(detect_platform)"
if [[ -x "${SCRIPT_DIR}/eskiehaven" ]]; then
  exec "${SCRIPT_DIR}/eskiehaven" -port "$PORT" ${NO_OPEN:+-no-open}
elif [[ -x "${DIST_DIR}/eskiehaven-${PLAT}" ]]; then
  exec "${DIST_DIR}/eskiehaven-${PLAT}" -port "$PORT" ${NO_OPEN:+-no-open}
fi

# 2. If Go is installed (system or portable), compile & run native self-executable
GO_CMD="$(get_go_cmd)"
if [[ -n "$GO_CMD" ]]; then
  build_native_binary
  exec "${SCRIPT_DIR}/eskiehaven" -port "$PORT" ${NO_OPEN:+-no-open}
fi

# 3. Zero-install fallback: serve offline web/index.html using Python 3 or Node.js
URL="http://127.0.0.1:${PORT}"
open_url() {
  if [[ -n "$NO_OPEN" ]]; then return; fi
  if command -v open >/dev/null 2>&1; then open "$1" >/dev/null 2>&1 || true
  elif command -v xdg-open >/dev/null 2>&1; then xdg-open "$1" >/dev/null 2>&1 || true
  fi
}

if command -v python3 >/dev/null 2>&1; then
  echo "Starting EskieHaven via Python at ${URL} (Ctrl+C to stop)..."
  (sleep 0.5 && open_url "$URL") &
  exec python3 -m http.server "$PORT" --bind 127.0.0.1 --directory "${SCRIPT_DIR}/web"
fi

if command -v node >/dev/null 2>&1; then
  echo "Starting EskieHaven via Node.js at ${URL} (Ctrl+C to stop)..."
  (sleep 0.5 && open_url "$URL") &
  exec node -e "
    const http = require('http'), fs = require('fs'), path = require('path');
    const html = fs.readFileSync(path.join(process.argv[1], 'web', 'index.html'));
    http.createServer((req, res) => {
      res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
      res.end(html);
    }).listen(Number(process.argv[2]), '127.0.0.1');
  " "$SCRIPT_DIR" "$PORT"
fi

# 4. Final fallback: open self-contained HTML directly in browser (zero runtime required)
echo "Opening self-contained offline app directly in your browser..."
open_url "${SCRIPT_DIR}/web/index.html"
