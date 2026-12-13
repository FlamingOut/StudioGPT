. "$PSScriptRoot/Common.ps1"
try { $null = Find-Node } catch {
  winget install --id OpenJS.NodeJS.LTS -e
  throw 'Open a new terminal and run Install.cmd again.'
}
try { $null = Find-Codex } catch {
  npm.cmd install -g @openai/codex
  if ($LASTEXITCODE -ne 0) { throw 'Codex CLI install failed.' }
  $null = Find-Codex
}
$plugins = Join-Path $env:LOCALAPPDATA 'Roblox/Plugins'
[void](New-Item -ItemType Directory -Force $plugins)
Copy-Item -LiteralPath (Join-Path $root 'StudioGPT.rbxmx') -Destination $plugins -Force
Write-Host 'Installed. Restart Studio, run Login.cmd and then Start.cmd.'
