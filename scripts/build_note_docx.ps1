$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$docBuild = Join-Path $root "doc_build"
$assets = Join-Path $docBuild "assets"
$htmlPath = Join-Path $docBuild "POIASNUVALNA_ZAPYSKA.html"
$docxPath = Join-Path $root "POIASNUVALNA_ZAPYSKA.docx"
$pdfPath = Join-Path $docBuild "POIASNUVALNA_ZAPYSKA_QA.pdf"
$edgeProfile = Join-Path $docBuild "edge_profile"

New-Item -ItemType Directory -Force -Path $docBuild, $assets, $edgeProfile | Out-Null

& py -3 (Join-Path $root "scripts\generate_note_assets.py")
Write-Output "STEP: generated assets"

$edgePath = @(
    "C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1

if (-not $edgePath) {
    throw "Microsoft Edge was not found."
}

function Capture-Screenshot {
    param(
        [string]$Url,
        [string]$OutputFile
    )

    if (Test-Path $OutputFile) {
        Remove-Item $OutputFile -Force
    }
    $profileDir = Join-Path $edgeProfile ([guid]::NewGuid().ToString())
    New-Item -ItemType Directory -Force -Path $profileDir | Out-Null

    Write-Output "STEP: screenshot $Url"
    & $edgePath `
        --headless `
        --disable-gpu `
        --hide-scrollbars `
        --no-first-run `
        --user-data-dir="$profileDir" `
        --virtual-time-budget=12000 `
        --window-size=1440,2200 `
        --screenshot="$OutputFile" `
        "$Url"

    $attempt = 0
    while ((-not (Test-Path $OutputFile) -or (Get-Item $OutputFile -ErrorAction SilentlyContinue).Length -eq 0) -and $attempt -lt 60) {
        Start-Sleep -Milliseconds 500
        $attempt++
    }

    if (-not (Test-Path $OutputFile)) {
        throw "Screenshot was not created for $Url"
    }
    Write-Output "STEP: screenshot saved $OutputFile"
}

Capture-Screenshot -Url "http://localhost:8080/" -OutputFile (Join-Path $assets "screenshot_index.png")
Capture-Screenshot -Url "http://localhost:8080/login.html" -OutputFile (Join-Path $assets "screenshot_login.png")
Capture-Screenshot -Url "http://localhost:8080/hotel.html?hotelId=1" -OutputFile (Join-Path $assets "screenshot_hotel.png")

$word = $null
$document = $null

try {
    Write-Output "STEP: starting Word automation"
    $word = New-Object -ComObject Word.Application
    $word.Visible = $false
    $word.DisplayAlerts = 0

    $document = $word.Documents.Open($htmlPath)
    Write-Output "STEP: opened HTML in Word"
    $document.SaveAs([ref]$docxPath, [ref]16)
    Write-Output "STEP: saved DOCX"
    $document.ExportAsFixedFormat($pdfPath, 17)
    Write-Output "STEP: exported PDF"
    $document.Close()
    $word.Quit()
}
finally {
    if ($document -ne $null) {
        try { $document.Close() } catch {}
    }
    if ($word -ne $null) {
        try { $word.Quit() } catch {}
    }
}

Write-Output "DOCX:$docxPath"
Write-Output "PDF:$pdfPath"
