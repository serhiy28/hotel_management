$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$sourceDocx = Join-Path $root "POIASNUVALNA_ZAPYSKA.docx"
$targetDocx = Join-Path $root "POIASNUVALNA_ZAPYSKA_IMPROVED.docx"
$jsonPath = Join-Path $root "doc_build\improved_note_insertions.json"
$exportScript = Join-Path $PSScriptRoot "export_note_insertions.py"

if (-not (Test-Path $sourceDocx)) {
    throw "Source DOCX was not found: $sourceDocx"
}

if (-not (Test-Path $exportScript)) {
    throw "Export script was not found: $exportScript"
}

New-Item -ItemType Directory -Force -Path (Split-Path -Parent $jsonPath) | Out-Null
& py -3 $exportScript $jsonPath

if (-not (Test-Path $jsonPath)) {
    throw "Insertions JSON was not created: $jsonPath"
}

$spec = Get-Content -Path $jsonPath -Raw -Encoding UTF8 | ConvertFrom-Json

$wdCollapseEnd = 0
$wdAlignLeft = 0
$wdAlignCenter = 1
$wdColorGray15 = 14277081
$wdAutoFitContent = 1
$wdOpenFormatDocument = 16
$wdExportFormatPDF = 17

function Get-ParagraphPlainText {
    param($Paragraph)
    return (($Paragraph.Range.Text -replace '[\r\a]', '').Trim())
}

function Find-ParagraphByText {
    param(
        $Document,
        [string]$HeadingText,
        [int]$Occurrence = 2
    )

    $matches = @()
    foreach ($paragraph in $Document.Paragraphs) {
        $text = Get-ParagraphPlainText $paragraph
        if ($text -eq $HeadingText) {
            $matches += $paragraph
        }
    }

    if ($matches.Count -eq 0) {
        return $null
    }

    if ($matches.Count -ge $Occurrence) {
        return $matches[$Occurrence - 1]
    }

    return $matches[$matches.Count - 1]
}

function Set-SelectionFormatting {
    param(
        $Selection,
        [int]$Alignment = $wdAlignLeft,
        [bool]$Bold = $false,
        [bool]$Italic = $false
    )

    $Selection.Style = "Normal"
    $Selection.Font.Name = "Times New Roman"
    $Selection.Font.Size = 14
    $Selection.Font.Bold = [int]$Bold
    $Selection.Font.Italic = [int]$Italic
    $Selection.ParagraphFormat.Alignment = $Alignment
    $Selection.ParagraphFormat.SpaceAfter = 6
    $Selection.ParagraphFormat.SpaceBefore = 0
    $Selection.ParagraphFormat.LineSpacingRule = 0
}

function Insert-ParagraphText {
    param(
        $Selection,
        [string]$Text,
        [int]$Alignment = $wdAlignLeft,
        [bool]$Bold = $false,
        [bool]$Italic = $false
    )

    Set-SelectionFormatting -Selection $Selection -Alignment $Alignment -Bold $Bold -Italic $Italic
    $Selection.TypeText($Text)
    $Selection.TypeParagraph()
}

function Insert-Caption {
    param(
        $Selection,
        [string]$Text
    )

    Insert-ParagraphText -Selection $Selection -Text $Text -Alignment $wdAlignCenter -Italic $true
}

function Insert-Image {
    param(
        $Selection,
        [string]$ImagePath,
        [double]$WidthCm = 15.0
    )

    if (-not (Test-Path $ImagePath)) {
        throw "Image was not found: $ImagePath"
    }

    $Selection.ParagraphFormat.Alignment = $wdAlignCenter
    $shape = $Selection.InlineShapes.AddPicture($ImagePath, $false, $true)
    $shape.LockAspectRatio = -1
    $maxWidth = $Selection.Application.CentimetersToPoints($WidthCm)
    if ($shape.Width -gt $maxWidth) {
        $shape.Width = $maxWidth
    }
    $Selection.TypeParagraph()
}

function Insert-TableBlock {
    param(
        $Selection,
        [string]$Caption,
        [object[]]$Headers,
        [object[]]$Rows
    )

    Insert-Caption -Selection $Selection -Text $Caption
    $table = $Selection.Tables.Add($Selection.Range, $Rows.Count + 1, $Headers.Count)
    $table.Style = "Table Grid"
    $table.Borders.Enable = 1
    $table.Range.Font.Name = "Times New Roman"
    $table.Range.Font.Size = 12
    $table.AllowAutoFit = $true
    $table.AutoFitBehavior($wdAutoFitContent)

    for ($column = 1; $column -le $Headers.Count; $column++) {
        $cell = $table.Cell(1, $column)
        $cell.Range.Text = [string]$Headers[$column - 1]
        $cell.Range.Bold = 1
        $cell.Range.Shading.BackgroundPatternColor = $wdColorGray15
    }

    for ($row = 0; $row -lt $Rows.Count; $row++) {
        for ($column = 0; $column -lt $Headers.Count; $column++) {
            $table.Cell($row + 2, $column + 1).Range.Text = [string]$Rows[$row][$column]
        }
    }

    $Selection.SetRange($table.Range.End, $table.Range.End)
    $Selection.TypeParagraph()
}

function Insert-SectionEnhancements {
    param(
        $Document,
        $Selection,
        $SectionSpec
    )

    $heading = [string]$SectionSpec.heading
    $occurrence = if ($null -ne $SectionSpec.occurrence) { [int]$SectionSpec.occurrence } else { 2 }
    $paragraph = Find-ParagraphByText -Document $Document -HeadingText $heading -Occurrence $occurrence

    if ($null -eq $paragraph) {
        Write-Output "WARN: heading not found -> $heading"
        return
    }

    $Selection.SetRange($paragraph.Range.End, $paragraph.Range.End)

    foreach ($text in @($SectionSpec.paragraphs)) {
        if (-not [string]::IsNullOrWhiteSpace([string]$text)) {
            Insert-ParagraphText -Selection $Selection -Text ([string]$text)
        }
    }

    foreach ($table in @($SectionSpec.tables)) {
        Insert-TableBlock -Selection $Selection `
            -Caption ([string]$table.caption) `
            -Headers @($table.headers) `
            -Rows @($table.rows)
    }

    foreach ($image in @($SectionSpec.images)) {
        Insert-Image -Selection $Selection -ImagePath ([string]$image.path) -WidthCm ([double]$image.width_cm)
        Insert-Caption -Selection $Selection -Text ([string]$image.caption)
    }
}

$word = $null
$document = $null

try {
    $word = New-Object -ComObject Word.Application
    $word.Visible = $false
    $word.DisplayAlerts = 0

    $document = $word.Documents.Open($sourceDocx, $false, $false)
    $document.SaveAs([ref]$targetDocx, [ref]$wdOpenFormatDocument)
    $selection = $word.Selection

    foreach ($section in @($spec.sections)) {
        Insert-SectionEnhancements -Document $document -Selection $selection -SectionSpec $section
    }

    $document.Save()
    $document.Close()
    $document = $null

    # Validation: if Word can reopen the rebuilt copy, the package is structurally valid.
    $document = $word.Documents.Open($targetDocx, $false, $true)
    $pdfPath = Join-Path $root "doc_build\POIASNUVALNA_ZAPYSKA_IMPROVED.pdf"
    $document.ExportAsFixedFormat($pdfPath, $wdExportFormatPDF)
    $document.Close()
    $document = $null
}
finally {
    if ($null -ne $document) {
        try { $document.Close($false) } catch {}
    }
    if ($null -ne $word) {
        try { $word.Quit() } catch {}
    }
}

Write-Output $targetDocx
