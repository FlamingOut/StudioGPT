. "$PSScriptRoot/Common.ps1"
$exe = Find-Codex
[void](New-Item -ItemType Directory -Force (Join-Path $env:LOCALAPPDATA 'StudioGPT/codex-profile'))
# Set the profile only for the new Codex process.
$nodeExe = Find-Node
& $nodeExe -e "const cp=require('node:child_process'),path=require('node:path');const env={...process.env,CODEX_HOME:path.join(process.env.LOCALAPPDATA,'StudioGPT','codex-profile')};for(const key of ['OPENAI_API_KEY','CODEX_API_KEY','OPENAI_BASE_URL']) delete env[key];const r=cp.spawnSync(process.argv[1],['login'],{env,stdio:'inherit'});process.exit(r.status ?? 1)" $exe
exit $LASTEXITCODE
