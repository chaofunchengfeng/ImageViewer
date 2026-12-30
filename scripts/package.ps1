$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$Extension = Join-Path $Root "extension"
$Manifest = Get-Content -LiteralPath (Join-Path $Extension "manifest.json") -Raw -Encoding UTF8 | ConvertFrom-Json
# Only the unpacked source uses the Chrome development ID.
$Manifest.PSObject.Properties.Remove('key')
$Output = New-Item -ItemType Directory -Path (Join-Path $Root "dist") -Force
$Archive = Join-Path $Output.FullName ("ImageViewer-" + $Manifest.version + ".zip")
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

# Keep the previous release intact until the new ZIP passes validation.
$Temp = Join-Path $Output.FullName ([System.IO.Path]::GetRandomFileName())
try {
    $Zip = [System.IO.Compression.ZipFile]::Open($Temp, [System.IO.Compression.ZipArchiveMode]::Create)
    try {
        foreach ($File in (Get-ChildItem -LiteralPath $Extension -File -Recurse | Sort-Object FullName)) {
            $Entry = $File.FullName.Substring($Extension.Length + 1).Replace('\', '/')
            if ($Entry -eq 'manifest.json') {
                $Stream = $Zip.CreateEntry($Entry).Open()
                try {
                    $Bytes = [System.Text.Encoding]::UTF8.GetBytes(($Manifest | ConvertTo-Json -Depth 100))
                    $Stream.Write($Bytes, 0, $Bytes.Length)
                } finally { $Stream.Dispose() }
                continue
            }
            [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($Zip, $File.FullName, $Entry)
        }
    } finally { $Zip.Dispose() }

    $Check = [System.IO.Compression.ZipFile]::OpenRead($Temp)
    try {
        foreach ($Name in @("manifest.json", "_locales/en/messages.json", "_locales/zh_CN/messages.json",
            $Manifest.background.service_worker, $Manifest.options_page, $Manifest.icons.'128')) {
            if (-not $Check.GetEntry($Name)) { throw "Missing $Name" }
        }
        $Reader = [System.IO.StreamReader]::new($Check.GetEntry('manifest.json').Open())
        try { $Packaged = $Reader.ReadToEnd() | ConvertFrom-Json } finally { $Reader.Dispose() }
        if ($Packaged.PSObject.Properties['key']) { throw "Unexpected development key in release ZIP" }
        $Count = $Check.Entries.Count
    } finally { $Check.Dispose() }

    if ([System.IO.File]::Exists($Archive)) {
        [System.IO.File]::Replace($Temp, $Archive, [NullString]::Value)
    } else {
        [System.IO.File]::Move($Temp, $Archive)
    }
    Write-Output "$Archive ($Count files)"
} finally {
    if ([System.IO.File]::Exists($Temp)) { [System.IO.File]::Delete($Temp) }
}
