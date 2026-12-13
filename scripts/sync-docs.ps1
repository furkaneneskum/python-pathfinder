# frontend/ -> docs/ senkronizasyonu (GitHub Pages)
# docs/ içindeki eski dosyalar silinir, sonra frontend/ olduğu gibi kopyalanır.
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$src = Join-Path $root "frontend"
$dest = Join-Path $root "docs"

if (Test-Path $dest) {
  Get-ChildItem -Path $dest -Force | Where-Object { $_.Name -ne ".nojekyll" } | Remove-Item -Recurse -Force
} else {
  New-Item -ItemType Directory -Path $dest | Out-Null
}

Copy-Item -Path (Join-Path $src "*") -Destination $dest -Recurse -Force
if (-not (Test-Path (Join-Path $dest ".nojekyll"))) { New-Item -ItemType File -Path (Join-Path $dest ".nojekyll") | Out-Null }
Write-Host "docs/ guncellendi."
