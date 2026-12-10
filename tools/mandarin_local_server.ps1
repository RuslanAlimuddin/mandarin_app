# Mandarin Interaktif - server lokal + Windows SAPI
# Hanya listen pada loopback 127.0.0.1; tidak dibuka ke jaringan lokal.
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$prefix = 'http://127.0.0.1:8765/'
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($prefix)

$sapi = $null
$mandarinVoice = $null
try {
    $sapi = New-Object -ComObject SAPI.SpVoice
    $voices = $sapi.GetVoices()
    for ($i = 0; $i -lt $voices.Count; $i++) {
        $candidate = $voices.Item($i)
        if ($candidate.GetDescription() -match 'Huihui.*Chinese.*Simplified') {
            $mandarinVoice = $candidate
            break
        }
    }
} catch {
    Write-Host ('Peringatan: Windows SAPI tidak tersedia: ' + $_.Exception.Message) -ForegroundColor Yellow
}

function Send-Json($response, $status, $value) {
    $response.StatusCode = $status
    $response.ContentType = 'application/json; charset=utf-8'
    $bytes = [Text.Encoding]::UTF8.GetBytes(($value | ConvertTo-Json -Compress))
    $response.ContentLength64 = $bytes.Length
    $response.OutputStream.Write($bytes, 0, $bytes.Length)
    $response.Close()
}

function Get-ContentType($path) {
    switch ([IO.Path]::GetExtension($path).ToLowerInvariant()) {
        '.html' { 'text/html; charset=utf-8' }
        '.css'  { 'text/css; charset=utf-8' }
        '.js'   { 'text/javascript; charset=utf-8' }
        '.json' { 'application/json; charset=utf-8' }
        '.svg'  { 'image/svg+xml' }
        '.png'  { 'image/png' }
        '.jpg'  { 'image/jpeg' }
        '.jpeg' { 'image/jpeg' }
        '.webp' { 'image/webp' }
        '.woff2'{ 'font/woff2' }
        '.woff' { 'font/woff' }
        '.ttf'  { 'font/ttf' }
        '.mp3'  { 'audio/mpeg' }
        '.wav'  { 'audio/wav' }
        '.ico'  { 'image/x-icon' }
        default { 'application/octet-stream' }
    }
}

Write-Host ''
Write-Host 'Mandarin Interaktif - server lokal' -ForegroundColor Cyan
Write-Host ('Folder: ' + $root)
if ($mandarinVoice) {
    Write-Host ('Voice offline: ' + $mandarinVoice.GetDescription()) -ForegroundColor Green
} else {
    Write-Host 'PERINGATAN: Microsoft Huihui tidak ditemukan oleh SAPI.' -ForegroundColor Yellow
}
try {
    $listener.Start()
    Write-Host ('Aplikasi: ' + $prefix + 'index.html') -ForegroundColor Green
    Write-Host 'Biarkan jendela ini tetap terbuka selama aplikasi digunakan.'
    Write-Host 'Untuk menghentikan server, tekan Ctrl+C atau tutup jendela ini.'
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response
        try {
            $path = [Uri]::UnescapeDataString($request.Url.AbsolutePath)

            if ($request.HttpMethod -eq 'GET' -and $path -eq '/__tts/status') {
                Send-Json $response 200 @{
                    ok = $true
                    voiceAvailable = [bool]$mandarinVoice
                    voice = if ($mandarinVoice) { $mandarinVoice.GetDescription() } else { $null }
                }
                continue
            }

            if ($request.HttpMethod -eq 'POST' -and $path -eq '/__tts/speak') {
                if (-not $mandarinVoice) {
                    Send-Json $response 503 @{ ok = $false; error = 'Microsoft Huihui tidak ditemukan.' }
                    continue
                }
                $reader = New-Object IO.StreamReader($request.InputStream, $request.ContentEncoding)
                $body = $reader.ReadToEnd()
                $reader.Close()
                $payload = $body | ConvertFrom-Json
                $text = [string]$payload.text
                if ([string]::IsNullOrWhiteSpace($text) -or $text.Length -gt 2000) {
                    Send-Json $response 400 @{ ok = $false; error = 'Teks kosong atau lebih dari 2000 karakter.' }
                    continue
                }
                $rate = 0
                if ([double]$payload.rate -le 0.8) { $rate = -2 }
                $sapi.Voice = $mandarinVoice
                $sapi.Rate = $rate
                [void]$sapi.Speak($text, 0)
                Send-Json $response 200 @{ ok = $true; voice = $mandarinVoice.GetDescription() }
                continue
            }

            if ($request.HttpMethod -ne 'GET' -and $request.HttpMethod -ne 'HEAD') {
                Send-Json $response 405 @{ ok = $false; error = 'Metode tidak diizinkan.' }
                continue
            }

            if ($path -eq '/') { $path = '/index.html' }
            $relative = $path.TrimStart('/').Replace('/', [IO.Path]::DirectorySeparatorChar)
            $candidatePath = [IO.Path]::GetFullPath((Join-Path $root $relative))
            $rootPrefix = $root.TrimEnd([IO.Path]::DirectorySeparatorChar) + [IO.Path]::DirectorySeparatorChar
            if (-not $candidatePath.StartsWith($rootPrefix, [StringComparison]::OrdinalIgnoreCase)) {
                Send-Json $response 403 @{ ok = $false; error = 'Akses ditolak.' }
                continue
            }
            if (Test-Path -LiteralPath $candidatePath -PathType Container) {
                $candidatePath = Join-Path $candidatePath 'index.html'
            }
            if (-not (Test-Path -LiteralPath $candidatePath -PathType Leaf)) {
                Send-Json $response 404 @{ ok = $false; error = 'File tidak ditemukan.' }
                continue
            }
            $bytes = [IO.File]::ReadAllBytes($candidatePath)
            $response.StatusCode = 200
            $response.ContentType = Get-ContentType $candidatePath
            $response.ContentLength64 = $bytes.Length
            if ($request.HttpMethod -eq 'GET') { $response.OutputStream.Write($bytes, 0, $bytes.Length) }
            $response.Close()
        } catch {
            try { Send-Json $response 500 @{ ok = $false; error = 'Kesalahan server lokal.' } } catch {}
        }
    }
} finally {
    if ($listener.IsListening) { $listener.Stop() }
    $listener.Close()
    if ($sapi) { [void][Runtime.InteropServices.Marshal]::ReleaseComObject($sapi) }
}
