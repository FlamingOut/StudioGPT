param([Parameter(Mandatory=$true)][string]$Place,[switch]$Restore)
$ErrorActionPreference = 'Stop'
$file = Get-Item -LiteralPath $Place
if ($file.Extension -notin '.rbxl','.rbxlx' -or $file.PSIsContainer) { throw 'Select a saved local .rbxl or .rbxlx file.' }
$suffix = if ($Restore) { 'restored' } else { 'checkpoint' }
$name = '{0}.{1}.{2}{3}' -f $file.BaseName,$suffix,[guid]::NewGuid().ToString('N').Substring(0,10),$file.Extension
$dest = Join-Path $file.DirectoryName $name
[IO.File]::Copy($file.FullName,$dest,$false)
if ((Get-FileHash -LiteralPath $dest).Hash -ne (Get-FileHash -LiteralPath $file.FullName).Hash) { throw 'Copy verification failed.' }
Write-Output $dest
