function Get-TileArray($layer) {
  $bytes = [System.Convert]::FromBase64String($layer.data.Trim())
  $arr = New-Object int[] ($bytes.Length / 4)
  for ($i = 0; $i -lt $arr.Length; $i++) { $arr[$i] = [BitConverter]::ToUInt32($bytes, $i*4) -band 0x1FFFFFFF }
  return ,$arr
}
$j = Get-Content 'assets\Level 2.tmj' -Raw | ConvertFrom-Json
$w = $j.width; $h = $j.height
$solidNames = @('rakLayer', 'Tile Layer 3')
$solid = @()
foreach ($n in $solidNames) {
  $l = @($j.layers | Where-Object { $_.name -eq $n })[0]
  $solid += ,@($n, (Get-TileArray $l))
}
$cands = @()
for ($ty = 0; $ty -lt $h - 3 -and $cands.Count -lt 5; $ty++) {
  for ($tx = 0; $tx -lt $w - 3 -and $cands.Count -lt 5; $tx++) {
    $free = $true
    foreach ($pair in $solid) {
      $arr = $pair[1]
      for ($y = $ty; $y -lt $ty + 3 -and $free; $y++) {
        for ($x = $tx; $x -lt $tx + 3 -and $free; $x++) { if ($arr[$y*$w+$x] -ne 0) { $free = $false } }
      }
      if (-not $free) { break }
    }
    if ($free) { $cands += ('px(' + ($tx*32+48) + ',' + ($ty*32+48) + ') tile ' + $tx + ',' + $ty) }
  }
}
Write-Output 'free 3x3 spawn candidates vs rakLayer + Tile Layer 3 (top-left first):'
$cands | ForEach-Object { Write-Output ('  ' + $_) }

# also show a coarse ASCII map of occupancy so we can pick a sensible spot
Write-Output 'map occupancy (# = any solid tile in rakLayer/Tile Layer 3):'
for ($ty = 0; $ty -lt $h; $ty++) {
  $row = ''
  for ($tx = 0; $tx -lt $w; $tx++) {
    $ch = '.'
    foreach ($pair in $solid) { if ($pair[1][$ty*$w+$tx] -ne 0) { $ch = '#'; break } }
    $row += $ch
  }
  Write-Output ('  ' + $row)
}
