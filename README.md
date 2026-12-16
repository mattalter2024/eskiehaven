# EskieHaven — American Eskimo Adoption & Rehoming Finder (Zero Breeders)

**EskieHaven** is a standalone, self-executable web tool dedicated specifically to finding adoptable **American Eskimo Dogs** (Toy, Miniature, Standard, and Eskie mixes) strictly from **animal shelters, 501(c)(3) breed rescues, and screened private individuals** — never commercial or backyard breeders.

## Highlights

- **100% American Eskimo Focus**: Filter by Toy, Miniature, and Standard varieties, purebred-only vs. Eskie mixes, and household traits (kids, dogs, cats, house-trained).
- **Strict Zero-Breeder Policy**: Filter across **Animal Shelters**, **501(c)(3) Breed Rescues**, and **Screened Individual Owners**. Includes an interactive **Rehome an Eskie** form with an automated anti-breeder screening gate (blocks breeder listings, commercial litter/breeding-rights keywords, and private fees over \$350).
- **Sex & Age Group Filters**: Filter by **Male / Female** and multi-select **Age Groups** (`Puppy <1 yr`, `Young 1–3 yrs`, `Adult 3–7 yrs`, `Senior 7+ yrs`).
- **Location & Distance Radius Tool**: Enter any 5-digit US ZIP code, City/State, or use browser geolocation (`Near Me`), adjust the **mile radius slider** (`15–1,000 mi`, presets `25 / 50 / 100 / 250 / 500 mi`, or `Nationwide`), and click plotted dogs directly on the interactive **Haversine Distance Radius Map**.
- **Live Non-Breeder Registry Links**: Pre-populated search launchers for Adopt-a-Pet, Rehome by Adopt-a-Pet (owner-to-owner), Petfinder, Heart Bandits, Eskie Rescuers United, and AEDCA Rescue.
- **100% Offline & Self-Contained**: All CSS, JavaScript, US ZIP/city coordinates, and dog portraits are embedded directly inside a single native executable — zero external CDNs or runtime dependencies required.

---

## Quick Start (Self-Executable)

### Option 1: Download the Single-File Native Executable (Zero Installs)
Download the binary for your platform from the [Releases](https://github.com/mattalter2024/eskiehaven/releases/latest) page and run it — it starts a local server and automatically opens EskieHaven in your browser:

- **macOS (Apple Silicon)**: `eskiehaven-darwin-arm64`
- **macOS (Intel)**: `eskiehaven-darwin-amd64`
- **Windows (x64)**: `eskiehaven-windows-amd64.exe` (double-click to run!)
- **Linux (x64 / arm64)**: `eskiehaven-linux-amd64` / `eskiehaven-linux-arm64`

Or install on Linux/macOS in one command:
```bash
curl -fsSL https://raw.githubusercontent.com/mattalter2024/eskiehaven/main/install.sh | bash
```

### Option 2: Clone & Run Self-Executable Launcher (Brings Its Own Tools)
```bash
git clone https://github.com/mattalter2024/eskiehaven.git
cd eskiehaven
```

- **Linux / macOS**:
  ```bash
  ./eskiehaven.sh                # Runs immediately (uses binary, Go, Python, Node, or opens browser)
  ./eskiehaven.sh --build        # Auto-installs portable Go into ./.tools/go if missing & compiles ./eskiehaven
  ./eskiehaven.sh --install-tools # Installs portable Go locally without sudo
  ```
- **Windows**:
  - Double-click **`eskiehaven.bat`** (uses built-in Windows PowerShell `.NET HttpListener` — zero installs required!)
  - Or run `powershell -ExecutionPolicy Bypass -File .\eskiehaven.ps1 -Build` to install Go via `winget` and compile `eskiehaven.exe`.

### CLI Flags (Native Binary)
```bash
./eskiehaven -port 9000      # Custom preferred port (auto-picks next free port if busy)
./eskiehaven -no-open        # Start server without opening browser
./eskiehaven -version        # Show version & platform
```

---

## Project Structure

```text
eskiehaven/
├── main.go                       # Zero-dependency Go HTTP server embedding web/index.html
├── go.mod                        # Standard-library-only Go module
├── web/
│   └── index.html                # 100% offline, zero-CDN self-contained EskieHaven web app
├── eskiehaven.sh                 # Linux/macOS self-executable launcher & portable Go bootstrapper
├── eskiehaven.bat                # Windows double-click self-executable launcher
├── eskiehaven.ps1                # Windows zero-install PowerShell server & Go builder
├── install.sh                    # One-command installer for Linux/macOS
├── Makefile                      # Cross-platform build targets
└── .github/workflows/
    ├── release.yml               # Builds & attaches all 5 platform binaries on git tag v*
    └── pages.yml                 # Auto-deploys web/index.html to GitHub Pages
```

## License

MIT
