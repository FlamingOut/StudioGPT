$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$doc = New-Object System.Xml.XmlDocument
$rbx = $doc.CreateElement('roblox')
$rbx.SetAttribute('version','4')
[void]$doc.AppendChild($rbx)
$item = $doc.CreateElement('Item')
$item.SetAttribute('class','Script')
$item.SetAttribute('referent','RBX0')
[void]$rbx.AppendChild($item)
$props = $doc.CreateElement('Properties')
[void]$item.AppendChild($props)
foreach ($pair in @(@('string','Name','StudioGPT'),@('ProtectedString','Source',[IO.File]::ReadAllText((Join-Path $root 'plugin/Main.server.luau'))))) {
  $el = $doc.CreateElement($pair[0])
  $el.SetAttribute('name',$pair[1])
  $el.InnerText = $pair[2]
  [void]$props.AppendChild($el)
}
$doc.Save((Join-Path $root 'StudioGPT.rbxmx'))
