# EskieHaven — Zero-Install Windows PowerShell Self-Executable & Builder
param(
  [int]$Port = 8787,
  [switch]$Build,
  [switch]$InstallTools,
  [switch]$NoOpen
)

$ErrorActionPreference = "Stop"
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$HtmlPath = Join-Path $ScriptDir "web\index.html"
$ExePath = Join-Path $ScriptDir "eskiehaven.exe"

function Install-GoTool {
  if (Get-Command go -ErrorAction SilentlyContinue) {
    Write-Host "Go is already installed: $(go version)"
    return
  }
  if (Get-Command winget -ErrorAction SilentlyContinue) {
    Write-Host "Installing Go toolchain via winget..."
    winget install --id GoLang.Go --exact --accept-source-agreements --accept-package-agreements
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
  } else {
    Write-Host "Please install Go from https://go.dev/dl/ or run eskiehaven.bat directly (zero installs required!)."
    exit 1
  }
}

if ($InstallTools) {
  Install-GoTool
  exit 0
}

if ($Build) {
  Install-GoTool
  Push-Location $ScriptDir
  try {
    $env:CGO_ENABLED = "0"
    go build -trimpath -ldflags="-s -w" -o $ExePath .
    Write-Host "Built standalone self-executable: $ExePath"
  } finally {
    Pop-Location
  }
  exit 0
}

# Use compiled native .exe if available
if (Test-Path $ExePath) {
  & $ExePath -port $Port
  exit $LASTEXITCODE
}

# Zero-dependency built-in .NET HttpListener server (works on every Windows 10/11 PC)
$HtmlBytes = [System.IO.File]::ReadAllBytes($HtmlPath)
$Listener = New-Object System.Net.HttpListener
$SelectedPort = $Port
for ($p = $Port; $p -lt ($Port + 50); $p++) {
  try {
    $Listener.Prefixes.Clear()
    $Listener.Prefixes.Add("http://127.0.0.1:$p/")
    $Listener.Start()
    $SelectedPort = $p
    break
  } catch {
    $Listener = New-Object System.Net.HttpListener
  }
}

$Url = "http://127.0.0.1:$SelectedPort/"
Write-Host "============================================================"
Write-Host "  EskieHaven — American Eskimo Adoption Finder (No Breeders)"
Write-Host "  Running locally at: $Url"
Write-Host "  Press Ctrl+C to stop."
Write-Host "============================================================"

if (-not $NoOpen) {
  Start-Process $Url
}

try {
  while ($Listener.IsListening) {
    $Ctx = $Listener.GetContext()
    $Resp = $Ctx.Response
    $Resp.ContentType = "text/html; charset=utf-8"
    $Resp.ContentLength64 = $HtmlBytes.Length
    $Resp.OutputStream.Write($HtmlBytes, 0, $HtmlBytes.Length)
    $Resp.OutputStream.Close()
  }
} finally {
  $Listener.Stop()
}
