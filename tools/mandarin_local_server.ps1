# Mandarin Interaktif - server TCP loopback + Windows SAPI
# TCPListener dipakai agar tidak memerlukan URL ACL/akses Administrator.
# Hanya menerima koneksi pada 127.0.0.1; tidak terbuka ke jaringan lokal.
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Parse('127.0.0.1'), 8765)

$sapi = $null
$mandarinVoice = $null
$clientSequences = @{}
$activePlayback = $null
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

function Send-Response($stream, [int]$status, [string]$contentType, [byte[]]$bytes) {
    $reason = switch ($status) {
        200 { 'OK' }
        400 { 'Bad Request' }
        409 { 'Conflict' }
        403 { 'Forbidden' }
        404 { 'Not Found' }
        405 { 'Method Not Allowed' }
        413 { 'Payload Too Large' }
        500 { 'Internal Server Error' }
        503 { 'Service Unavailable' }
        default { 'Response' }
    }
    $header = "HTTP/1.1 $status $reason`r`nContent-Type: $contentType`r`nContent-Length: $($bytes.Length)`r`nConnection: close`r
X-Content-Type-Options: nosniff`r
Cache-Control: no-store`r`n`r`n"
    $headerBytes = [Text.Encoding]::ASCII.GetBytes($header)
    $stream.Write($headerBytes, 0, $headerBytes.Length)
    if ($bytes.Length -gt 0) { $stream.Write($bytes, 0, $bytes.Length) }
    $stream.Flush()
}

function Send-Json($stream, [int]$status, $value) {
    $bytes = [Text.Encoding]::UTF8.GetBytes(($value | ConvertTo-Json -Compress))
    Send-Response $stream $status 'application/json; charset=utf-8' $bytes
}

function Get-ContentType([string]$path) {
    switch ([IO.Path]::GetExtension($path).ToLowerInvariant()) {
        '.html'  { 'text/html; charset=utf-8' }
        '.css'   { 'text/css; charset=utf-8' }
        '.js'    { 'text/javascript; charset=utf-8' }
        '.json'  { 'application/json; charset=utf-8' }
        '.svg'   { 'image/svg+xml' }
        '.png'   { 'image/png' }
        '.jpg'   { 'image/jpeg' }
        '.jpeg'  { 'image/jpeg' }
        '.webp'  { 'image/webp' }
        '.woff2' { 'font/woff2' }
        '.woff'  { 'font/woff' }
        '.ttf'   { 'font/ttf' }
        '.mp3'   { 'audio/mpeg' }
        '.wav'   { 'audio/wav' }
        '.ico'   { 'image/x-icon' }
        default  { 'application/octet-stream' }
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
    Write-Host 'Server aktif pada http://127.0.0.1:8765/' -ForegroundColor Green
    Write-Host 'Biarkan jendela ini tetap terbuka selama aplikasi digunakan.'
    Write-Host 'Untuk menghentikan server, tekan Ctrl+C atau tutup jendela ini.'

    while ($true) {
        $client = $listener.AcceptTcpClient()
        $stream = $client.GetStream()
        try {
            # Baca header HTTP sampai CRLF CRLF, maksimum 16 KB.
            $headerBuffer = New-Object 'System.Collections.Generic.List[byte]'
            while ($true) {
                $nextByte = $stream.ReadByte()
                if ($nextByte -lt 0) { throw 'Koneksi ditutup sebelum header lengkap.' }
                $headerBuffer.Add([byte]$nextByte)
                $count = $headerBuffer.Count
                if ($count -ge 4 -and
                    $headerBuffer[$count - 4] -eq 13 -and
                    $headerBuffer[$count - 3] -eq 10 -and
                    $headerBuffer[$count - 2] -eq 13 -and
                    $headerBuffer[$count - 1] -eq 10) { break }
                if ($count -gt 16384) { throw 'Header terlalu besar.' }
            }

            $headerText = [Text.Encoding]::ASCII.GetString($headerBuffer.ToArray())
            $lines = $headerText -split "`r`n"
            $requestParts = $lines[0] -split ' '
            if ($requestParts.Count -lt 2) { throw 'Baris permintaan tidak valid.' }
            $method = $requestParts[0].ToUpperInvariant()
            $requestPath = [Uri]::UnescapeDataString(([Uri]('http://127.0.0.1' + $requestParts[1])).AbsolutePath)

            $contentLength = 0
            foreach ($line in $lines) {
                if ($line -match '^Content-Length:\s*(\d+)') {
                    $contentLength = [int]$Matches[1]
                }
            }
            if ($contentLength -gt 16384) {
                $message = [Text.Encoding]::UTF8.GetBytes('{"ok":false,"error":"Permintaan terlalu besar."}')
                Send-Response $stream 413 'application/json; charset=utf-8' $message
                continue
            }

            $bodyBytes = New-Object byte[] $contentLength
            $offset = 0
            while ($offset -lt $contentLength) {
                $read = $stream.Read($bodyBytes, $offset, $contentLength - $offset)
                if ($read -le 0) { throw 'Body permintaan tidak lengkap.' }
                $offset += $read
            }

            if ($method -eq 'GET' -and $requestPath -eq '/__tts/status') {
                $voiceName = $null
                if ($mandarinVoice) { $voiceName = $mandarinVoice.GetDescription() }
                Send-Json $stream 200 @{
                    ok = $true
                    voiceAvailable = [bool]$mandarinVoice
                    voice = $voiceName
                }
                continue
            }

            if (($method -eq 'POST') -and
                (($requestPath -eq '/__tts/speak') -or ($requestPath -eq '/__tts/stop'))) {
                if (-not $mandarinVoice) {
                    Send-Json $stream 503 @{ ok = $false; error = 'Microsoft Huihui tidak ditemukan.' }
                    continue
                }

                try {
                    $bodyText = [Text.Encoding]::UTF8.GetString($bodyBytes)
                    $payload = $bodyText | ConvertFrom-Json
                } catch {
                    Send-Json $stream 400 @{ ok = $false; error = 'Format JSON tidak valid.' }
                    continue
                }

                $clientId = [string]$payload.clientId
                $playbackId = [string]$payload.playbackId
                if ([string]::IsNullOrWhiteSpace($clientId)) {
                    # Kompatibilitas sementara dengan audio.js versi lama.
                    $clientId = '__legacy__'
                }
                if ($clientId.Length -gt 80 -or $clientId -notmatch '^[A-Za-z0-9._:-]+
            if ($method -ne 'GET' -and $method -ne 'HEAD') {
                Send-Json $stream 405 @{ ok = $false; error = 'Metode tidak diizinkan.' }
                continue
            }

            if ($requestPath -eq '/') { $requestPath = '/index.html' }
            $relative = $requestPath.TrimStart('/').Replace('/', [IO.Path]::DirectorySeparatorChar)
            $candidatePath = [IO.Path]::GetFullPath((Join-Path $root $relative))
            $rootPrefix = $root.TrimEnd([IO.Path]::DirectorySeparatorChar) + [IO.Path]::DirectorySeparatorChar
            if (-not $candidatePath.StartsWith($rootPrefix, [StringComparison]::OrdinalIgnoreCase)) {
                Send-Json $stream 403 @{ ok = $false; error = 'Akses ditolak.' }
                continue
            }
            if (Test-Path -LiteralPath $candidatePath -PathType Container) {
                $candidatePath = Join-Path $candidatePath 'index.html'
            }
            if (-not (Test-Path -LiteralPath $candidatePath -PathType Leaf)) {
                Send-Json $stream 404 @{ ok = $false; error = 'File tidak ditemukan.' }
                continue
            }

            $bytes = [IO.File]::ReadAllBytes($candidatePath)
            if ($method -eq 'HEAD') { $bytes = [byte[]]@() }
            Send-Response $stream 200 (Get-ContentType $candidatePath) $bytes
        } catch {
            try {
                Send-Json $stream 500 @{ ok = $false; error = 'Kesalahan server lokal.' }
            } catch {}
        } finally {
            $stream.Dispose()
            $client.Close()
        }
    }
} finally {
    $listener.Stop()
    if ($sapi) { [void][Runtime.InteropServices.Marshal]::ReleaseComObject($sapi) }
}
) {
                    Send-Json $stream 400 @{ ok = $false; error = 'Identitas sesi tidak valid.' }
                    continue
                }

                $lastSequence = 0L
                if ($clientSequences.ContainsKey($clientId)) {
                    $lastSequence = [long]$clientSequences[$clientId]
                }

                if ($requestPath -eq '/__tts/speak') {
                    $text = [string]$payload.text
                    if ([string]::IsNullOrWhiteSpace($text) -or $text.Length -gt 2000) {
                        Send-Json $stream 400 @{ ok = $false; error = 'Teks kosong atau lebih dari 2000 karakter.' }
                        continue
                    }

                    if ($null -eq $payload.sequence) {
                        # Permintaan lama mendapat nomor urut server agar tetap kompatibel.
                        $sequence = $lastSequence + 1
                    } else {
                        try { $sequence = [long]$payload.sequence } catch {
                            Send-Json $stream 400 @{ ok = $false; error = 'Nomor urut tidak valid.' }
                            continue
                        }
                    }
                    if ($sequence -le 0) {
                        Send-Json $stream 400 @{ ok = $false; error = 'Nomor urut harus lebih besar dari nol.' }
                        continue
                    }
                    if ($sequence -le $lastSequence) {
                        Send-Json $stream 409 @{ ok = $false; error = 'Perintah audio sudah kedaluwarsa.'; stale = $true }
                        continue
                    }

                    if ([string]::IsNullOrWhiteSpace($playbackId)) {
                        $playbackId = [Guid]::NewGuid().ToString('N')
                    }
                    if ($playbackId.Length -gt 80 -or $playbackId -notmatch '^[A-Za-z0-9._:-]+
            if ($method -ne 'GET' -and $method -ne 'HEAD') {
                Send-Json $stream 405 @{ ok = $false; error = 'Metode tidak diizinkan.' }
                continue
            }

            if ($requestPath -eq '/') { $requestPath = '/index.html' }
            $relative = $requestPath.TrimStart('/').Replace('/', [IO.Path]::DirectorySeparatorChar)
            $candidatePath = [IO.Path]::GetFullPath((Join-Path $root $relative))
            $rootPrefix = $root.TrimEnd([IO.Path]::DirectorySeparatorChar) + [IO.Path]::DirectorySeparatorChar
            if (-not $candidatePath.StartsWith($rootPrefix, [StringComparison]::OrdinalIgnoreCase)) {
                Send-Json $stream 403 @{ ok = $false; error = 'Akses ditolak.' }
                continue
            }
            if (Test-Path -LiteralPath $candidatePath -PathType Container) {
                $candidatePath = Join-Path $candidatePath 'index.html'
            }
            if (-not (Test-Path -LiteralPath $candidatePath -PathType Leaf)) {
                Send-Json $stream 404 @{ ok = $false; error = 'File tidak ditemukan.' }
                continue
            }

            $bytes = [IO.File]::ReadAllBytes($candidatePath)
            if ($method -eq 'HEAD') { $bytes = [byte[]]@() }
            Send-Response $stream 200 (Get-ContentType $candidatePath) $bytes
        } catch {
            try {
                Send-Json $stream 500 @{ ok = $false; error = 'Kesalahan server lokal.' }
            } catch {}
        } finally {
            $stream.Dispose()
            $client.Close()
        }
    }
} finally {
    $listener.Stop()
    if ($sapi) { [void][Runtime.InteropServices.Marshal]::ReleaseComObject($sapi) }
}
) {
                        Send-Json $stream 400 @{ ok = $false; error = 'Identitas pemutaran tidak valid.' }
                        continue
                    }

                    $rate = 0
                    if ($null -ne $payload.rate -and [double]$payload.rate -le 0.8) { $rate = -2 }
                    $sapi.Voice = $mandarinVoice
                    $sapi.Rate = $rate
                    # 1 = SVSFlagsAsync, 2 = SVSFPurgeBeforeSpeak.
                    # Kombinasi ini mengganti suara sebelumnya tanpa memblokir listener.
                    $streamNumber = $sapi.Speak($text, 3)
                    $clientSequences[$clientId] = $sequence
                    $activePlayback = @{
                        clientId = $clientId
                        playbackId = $playbackId
                        sequence = $sequence
                        streamNumber = [int]$streamNumber
                    }
                    Send-Json $stream 200 @{
                        ok = $true
                        voice = $mandarinVoice.GetDescription()
                        playbackId = $playbackId
                        sequence = $sequence
                    }
                    continue
                }

                if ($null -eq $payload.sequence -or [string]::IsNullOrWhiteSpace($playbackId)) {
                    Send-Json $stream 400 @{ ok = $false; error = 'Stop memerlukan sequence dan playbackId.' }
                    continue
                }
                try { $sequence = [long]$payload.sequence } catch {
                    Send-Json $stream 400 @{ ok = $false; error = 'Nomor urut tidak valid.' }
                    continue
                }
                if ($sequence -le 0) {
                    Send-Json $stream 400 @{ ok = $false; error = 'Nomor urut harus lebih besar dari nol.' }
                    continue
                }
                if ($sequence -le $lastSequence) {
                    Send-Json $stream 409 @{ ok = $false; error = 'Perintah Stop sudah kedaluwarsa.'; stale = $true }
                    continue
                }
                if ($playbackId.Length -gt 80 -or $playbackId -notmatch '^[A-Za-z0-9._:-]+
            if ($method -ne 'GET' -and $method -ne 'HEAD') {
                Send-Json $stream 405 @{ ok = $false; error = 'Metode tidak diizinkan.' }
                continue
            }

            if ($requestPath -eq '/') { $requestPath = '/index.html' }
            $relative = $requestPath.TrimStart('/').Replace('/', [IO.Path]::DirectorySeparatorChar)
            $candidatePath = [IO.Path]::GetFullPath((Join-Path $root $relative))
            $rootPrefix = $root.TrimEnd([IO.Path]::DirectorySeparatorChar) + [IO.Path]::DirectorySeparatorChar
            if (-not $candidatePath.StartsWith($rootPrefix, [StringComparison]::OrdinalIgnoreCase)) {
                Send-Json $stream 403 @{ ok = $false; error = 'Akses ditolak.' }
                continue
            }
            if (Test-Path -LiteralPath $candidatePath -PathType Container) {
                $candidatePath = Join-Path $candidatePath 'index.html'
            }
            if (-not (Test-Path -LiteralPath $candidatePath -PathType Leaf)) {
                Send-Json $stream 404 @{ ok = $false; error = 'File tidak ditemukan.' }
                continue
            }

            $bytes = [IO.File]::ReadAllBytes($candidatePath)
            if ($method -eq 'HEAD') { $bytes = [byte[]]@() }
            Send-Response $stream 200 (Get-ContentType $candidatePath) $bytes
        } catch {
            try {
                Send-Json $stream 500 @{ ok = $false; error = 'Kesalahan server lokal.' }
            } catch {}
        } finally {
            $stream.Dispose()
            $client.Close()
        }
    }
} finally {
    $listener.Stop()
    if ($sapi) { [void][Runtime.InteropServices.Marshal]::ReleaseComObject($sapi) }
}
) {
                    Send-Json $stream 400 @{ ok = $false; error = 'Identitas pemutaran tidak valid.' }
                    continue
                }

                # Catat Stop meskipun pemutaran sudah digantikan. Ini menolak Speak lama
                # dari sesi yang sama bila permintaan tersebut tiba terlambat.
                $clientSequences[$clientId] = $sequence
                $matchesActive = ($null -ne $activePlayback) -and
                    ($activePlayback.clientId -eq $clientId) -and
                    ($activePlayback.playbackId -eq $playbackId)
                if ($matchesActive) {
                    # SVSFPurgeBeforeSpeak membersihkan ucapan yang sedang berjalan.
                    [void]$sapi.Speak('', 2)
                    $activePlayback = $null
                }
                Send-Json $stream 200 @{
                    ok = $true
                    stopped = [bool]$matchesActive
                    playbackId = $playbackId
                    sequence = $sequence
                }
                continue
            }

            if ($method -ne 'GET' -and $method -ne 'HEAD') {
                Send-Json $stream 405 @{ ok = $false; error = 'Metode tidak diizinkan.' }
                continue
            }

            if ($requestPath -eq '/') { $requestPath = '/index.html' }
            $relative = $requestPath.TrimStart('/').Replace('/', [IO.Path]::DirectorySeparatorChar)
            $candidatePath = [IO.Path]::GetFullPath((Join-Path $root $relative))
            $rootPrefix = $root.TrimEnd([IO.Path]::DirectorySeparatorChar) + [IO.Path]::DirectorySeparatorChar
            if (-not $candidatePath.StartsWith($rootPrefix, [StringComparison]::OrdinalIgnoreCase)) {
                Send-Json $stream 403 @{ ok = $false; error = 'Akses ditolak.' }
                continue
            }
            if (Test-Path -LiteralPath $candidatePath -PathType Container) {
                $candidatePath = Join-Path $candidatePath 'index.html'
            }
            if (-not (Test-Path -LiteralPath $candidatePath -PathType Leaf)) {
                Send-Json $stream 404 @{ ok = $false; error = 'File tidak ditemukan.' }
                continue
            }

            $bytes = [IO.File]::ReadAllBytes($candidatePath)
            if ($method -eq 'HEAD') { $bytes = [byte[]]@() }
            Send-Response $stream 200 (Get-ContentType $candidatePath) $bytes
        } catch {
            try {
                Send-Json $stream 500 @{ ok = $false; error = 'Kesalahan server lokal.' }
            } catch {}
        } finally {
            $stream.Dispose()
            $client.Close()
        }
    }
} finally {
    $listener.Stop()
    if ($sapi) { [void][Runtime.InteropServices.Marshal]::ReleaseComObject($sapi) }
}
