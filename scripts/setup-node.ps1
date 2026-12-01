param(
    [string]$Version
)

$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
if (-not $Version) {
    $Version = (Get-Content (Join-Path $root '.node-version') -Raw).Trim()
}
if ($Version -notmatch '^(24|26)\.\d+\.\d+$') {
    throw 'Version must be an exact Node 24.x or 26.x release.'
}
$arch = switch ([System.Runtime.InteropServices.RuntimeInformation]::OSArchitecture.ToString()) {
    'X64' { 'x64' }
    'Arm64' { 'arm64' }
    default { throw 'This setup supports Windows x64 and ARM64.' }
}
$tools = Join-Path $root '.tools'
$runtime = Join-Path $tools "node-v$Version-win-$arch"
$node = Join-Path $runtime 'node.exe'
if (Test-Path $node) {
    $installedVersion = & $node --version
    if ($LASTEXITCODE -eq 0 -and $installedVersion -eq "v$Version") {
        if ($Version -eq (Get-Content (Join-Path $root '.node-version') -Raw).Trim()) {
            Write-Host "Project Node $installedVersion is ready. Use .\npm.cmd install or .\npm.cmd run dev."
        } else {
            Write-Host "Project Node $installedVersion is ready. Select it with `$env:FCAI_NODE_VERSION='$Version' before using .\npm.cmd."
        }
        exit 0
    }
}
New-Item -ItemType Directory -Force -Path $tools | Out-Null
$filename = "node-v$Version-win-$arch.zip"
$archive = Join-Path $tools $filename
$baseUrl = "https://nodejs.org/dist/v$Version"
Write-Host "Downloading project-local Node $Version ($arch)..."
Invoke-WebRequest "$baseUrl/$filename" -OutFile $archive -UseBasicParsing
$checksums = (Invoke-WebRequest "$baseUrl/SHASUMS256.txt" -UseBasicParsing).Content
$checksumLine = $checksums -split "`n" | Where-Object { $_.Trim().EndsWith("  $filename") }
if (-not $checksumLine) { throw "No official checksum found for $filename." }
$expected = ($checksumLine.Trim() -split '\s+')[0]
if ((Get-FileHash $archive -Algorithm SHA256).Hash -ne $expected) {
    Remove-Item $archive
    throw 'Node download checksum mismatch.'
}
Expand-Archive -Path $archive -DestinationPath $tools -Force
Remove-Item $archive
& $node --version
if ($LASTEXITCODE -ne 0) { throw 'Project Node verification failed.' }
if ($Version -eq (Get-Content (Join-Path $root '.node-version') -Raw).Trim()) {
    Write-Host 'Ready. Use .\npm.cmd install or .\npm.cmd run dev.'
} else {
    Write-Host "Select this runtime with `$env:FCAI_NODE_VERSION='$Version' before using .\npm.cmd."
}
