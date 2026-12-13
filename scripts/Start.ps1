. "$PSScriptRoot/Common.ps1"
$env:STUDIOGPT_CODEX = Find-Codex
$nodeExe = Find-Node
& $nodeExe (Join-Path $root 'bridge/src/server.ts')
exit $LASTEXITCODE
