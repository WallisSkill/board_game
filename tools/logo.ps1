# Draws the logo of WiS BoardGame in every size and shape the site needs. Windows only: the letters are Segoe UI, as
# in the logos of WiS TV and WiS Code, and are turned into outlines here, so nobody who looks at them needs the font.
# The measures are those of the WiS Code icon (1024 x 1024). Run from the repo:
#   powershell -ExecutionPolicy Bypass -File tools/logo.ps1
Add-Type -AssemblyName PresentationCore, PresentationFramework, WindowsBase
$ErrorActionPreference = 'Stop'
$root = Join-Path (Split-Path $PSScriptRoot) 'public'
$inv = [Globalization.CultureInfo]::InvariantCulture
$utf8 = New-Object Text.UTF8Encoding $false
New-Item -ItemType Directory -Force "$root\icons" | Out-Null

$DARK = '#1C1C22', '#06060A'  # the ground, from the top left corner to the bottom right one
$LIGHT = '#FFFFFF'; $DIM = '#AAAAB4'
$RADIUS = 120.0               # corner radius of the square

# A word as an outline, $size high, its ink starting at x = 0 and standing on y = 0.
function Get-Word($text, $weight, $size) {
  $face = New-Object Windows.Media.Typeface((New-Object Windows.Media.FontFamily 'Segoe UI'), [Windows.FontStyles]::Normal, $weight, [Windows.FontStretches]::Normal)
  $ft = New-Object Windows.Media.FormattedText($text, $inv, [Windows.FlowDirection]::LeftToRight, $face, 1000, [Windows.Media.Brushes]::Black, 1.0)
  $g = $ft.BuildGeometry((New-Object Windows.Point(0, (-$ft.Baseline))))
  Set-Place $g ($size / 1000) (-$g.Bounds.Left * $size / 1000) 0
}
# The same outline scaled by $k about 0,0 and then moved.
function Set-Place($g, $k, $x, $y) {
  $m = New-Object Windows.Media.Matrix($k, 0, 0, $k, $x, $y)
  $p = [Windows.Media.PathGeometry]::CreateFromGeometry($g)
  $p.Transform = New-Object Windows.Media.MatrixTransform $m
  $q = New-Object Windows.Media.PathGeometry
  $q.FillRule = 'Nonzero'
  $q.AddGeometry($p)
  $q
}
function Get-D($g, $digits) {
  $s = $g.ToString($inv) -replace '^F1', ''
  $s = [regex]::Replace($s, '-?\d+(\.\d+)?(E-?\d+)?', { param($m) [Math]::Round([double]::Parse($m.Value, $inv), $digits).ToString($inv) })
  $s -replace ',-', '-' -replace ' (?=[A-Za-z-])', '' -replace '(?<=[A-Za-z]) ', ''
}
$bold = [Windows.FontWeights]::Bold; $regular = [Windows.FontWeights]::Regular

# The two lines in the 1024 square. WiS is as large as in WiS Code; the long word below gets the width it needs to
# be read on a phone, and both move together so that the whole still sits in the middle.
$wis = Get-Word 'WiS' $bold 348
$sub = Get-Word 'BoardGame' $regular 151
$top = Set-Place $wis 1 ((1024 - $wis.Bounds.Width) / 2) 542
$low = Set-Place $sub 1 ((1024 - $sub.Bounds.Width) / 2) 762
# Only WiS, as large as the square allows: for 16 to 32 pixels.
$k = 880 / $wis.Bounds.Width
$only = Set-Place $wis $k 72 (512 + ($wis.Bounds.Height / 2 - $wis.Bounds.Bottom) * $k)

$brush = [Windows.Media.BrushConverter]::new()
$white = $brush.ConvertFromString($LIGHT); $grey = $brush.ConvertFromString($DIM)
$color = { param($c) [Windows.Media.ColorConverter]::ConvertFromString($c) }

# A picture: the ground fills it (round: with the corners cut), the parts are scaled by $zoom about the middle.
function New-Png($w, $h, $parts, $zoom, [switch]$round) {
  $side = [Math]::Min($w, $h); $k = $side / 1024
  $v = New-Object Windows.Media.DrawingVisual
  $dc = $v.RenderOpen()
  $ground = New-Object Windows.Media.LinearGradientBrush((& $color $DARK[0]), (& $color $DARK[1]), (New-Object Windows.Point 0, 0), (New-Object Windows.Point 1, 1))
  $r = if ($round) { $RADIUS * $k } else { 0 }
  $dc.DrawRoundedRectangle($ground, $null, (New-Object Windows.Rect 0, 0, $w, $h), $r, $r)
  $z = $k * $zoom
  $dc.PushTransform((New-Object Windows.Media.MatrixTransform $z, 0, 0, $z, ($w / 2 - 512 * $z), ($h / 2 - 512 * $z)))
  foreach ($p in $parts) { $dc.DrawGeometry($p[0], $null, $p[1]) }
  $dc.Close()
  $bmp = New-Object Windows.Media.Imaging.RenderTargetBitmap($w, $h, 96, 96, [Windows.Media.PixelFormats]::Pbgra32)
  $bmp.Render($v)
  # Without round corners there is nothing to see through, and the file says so: iOS paints transparency black.
  if (-not $round) { $bmp = New-Object Windows.Media.Imaging.FormatConvertedBitmap($bmp, [Windows.Media.PixelFormats]::Bgr24, $null, 0) }
  $enc = New-Object Windows.Media.Imaging.PngBitmapEncoder
  $enc.Frames.Add([Windows.Media.Imaging.BitmapFrame]::Create($bmp))
  $ms = New-Object IO.MemoryStream
  $enc.Save($ms)
  , $ms.ToArray()
}
$logo = @(@($white, $top), @($grey, $low))
$small = , @($white, $only)

function Save-Png($name, $bytes) { [IO.File]::WriteAllBytes("$root\$name", $bytes); "$name  $($bytes.Length)" }
Save-Png 'icons\icon-192.png' (New-Png 192 192 $logo 1 -round)
Save-Png 'icons\icon-512.png' (New-Png 512 512 $logo 1 -round)
# Android cuts these to any shape; what is inside the circle of 80% always stays.
Save-Png 'icons\maskable-192.png' (New-Png 192 192 $logo 0.84)
Save-Png 'icons\maskable-512.png' (New-Png 512 512 $logo 0.84)
# iOS rounds the corners itself.
Save-Png 'apple-touch-icon.png' (New-Png 180 180 $logo 1)
# The picture that goes with a shared link. Some apps cut it to the square in the middle.
Save-Png 'icons\share.png' (New-Png 1200 630 $logo 1.16)

# favicon.ico: PNGs behind a small table of contents.
$sizes = @(16, 32, 48)
$pics = @((New-Png 16 16 $small 1 -round), (New-Png 32 32 $small 1 -round), (New-Png 48 48 $small 1 -round))
$ms = New-Object IO.MemoryStream
$bw = New-Object IO.BinaryWriter $ms
$bw.Write([uint16]0); $bw.Write([uint16]1); $bw.Write([uint16]$sizes.Count)
$at = 6 + 16 * $sizes.Count
for ($i = 0; $i -lt $sizes.Count; $i++) {
  $bw.Write([byte]$sizes[$i]); $bw.Write([byte]$sizes[$i]); $bw.Write([uint16]0); $bw.Write([uint16]1); $bw.Write([uint16]32)
  $bw.Write([uint32]$pics[$i].Length); $bw.Write([uint32]$at)
  $at += $pics[$i].Length
}
foreach ($p in $pics) { $bw.Write([byte[]]$p) }
Save-Png 'favicon.ico' $ms.ToArray()

function Save-Svg($name, $paths) {
  $s = "<svg xmlns=""http://www.w3.org/2000/svg"" viewBox=""0 0 1024 1024""><title>WiS BoardGame</title><defs><linearGradient id=""g"" x2=""1"" y2=""1""><stop stop-color=""$($DARK[0])""/><stop offset=""1"" stop-color=""$($DARK[1])""/></linearGradient></defs><rect width=""1024"" height=""1024"" rx=""$RADIUS"" fill=""url(#g)""/>$paths</svg>`n"
  [IO.File]::WriteAllText("$root\$name", $s, $utf8); "$name  $($s.Length)"
}
Save-Svg 'icons\logo.svg' "<path fill=""$LIGHT"" d=""$(Get-D $top 1)""/><path fill=""$DIM"" d=""$(Get-D $low 1)""/>"
Save-Svg 'favicon.svg' "<path fill=""$LIGHT"" d=""$(Get-D $only 1)""/>"

# The same letters for the page itself (home.js), both at 1000 to the em and standing on the same line.
$a = Get-Word 'WiS' $bold 1000; $b = Get-Word 'BoardGame' $regular 1000
$box = { param($g) "0 -745 $([Math]::Ceiling($g.Bounds.Width)) 760" }
$js = "// The letters of the logo as outlines. Made by tools/logo.ps1; do not edit.`n" +
  "export const WIS = '<svg viewBox=""$(& $box $a)"" aria-hidden=""true""><path d=""$(Get-D $a 0)""/></svg>';`n" +
  "export const BOARDGAME = '<svg viewBox=""$(& $box $b)"" aria-hidden=""true""><path d=""$(Get-D $b 0)""/></svg>';`n"
[IO.File]::WriteAllText("$root\logo.js", $js, $utf8); "logo.js  $($js.Length)"
