$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
function Find-Node {
  $native = Get-Command node.exe -CommandType Application -ErrorAction SilentlyContinue
  $candidates = @($native.Source, "$env:ProgramFiles/nodejs/node.exe",
    "$env:LOCALAPPDATA/Programs/nodejs/node.exe",
    "$env:USERPROFILE/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe")
  foreach ($candidate in $candidates) {
    if ($candidate -and (Test-Path -LiteralPath $candidate -PathType Leaf)) {
      & $candidate -e "const [m,n]=process.versions.node.split('.').map(Number);process.exit(m>24 || m===24 && n>=12 ? 0:1)"
      if ($LASTEXITCODE -eq 0) { return $candidate }
    }
  }
  throw 'Node.js 24.12 or newer was not found. Run Install.cmd.'
}
function Find-Codex {
  $native = Get-Command codex.exe -ErrorAction SilentlyContinue
  if ($native) { return $native.Source }
  $roots = @("$env:APPDATA/npm/node_modules/@openai/codex", "$env:LOCALAPPDATA/OpenAI/Codex/bin")
  foreach ($dir in $roots) {
    $exe = Get-ChildItem -LiteralPath $dir -Filter codex.exe -Recurse -File -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 1
    if ($exe) { return $exe.FullName }
  }
  throw 'Codex CLI not found. Install with npm install -g @openai/codex'
}
