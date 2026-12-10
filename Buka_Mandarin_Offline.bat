@echo off
setlocal
cd /d "%~dp0"

echo ==========================================
echo   MANDARIN INTERAKTIF - MODE OFFLINE
echo ==========================================
echo.
echo Menjalankan server lokal dan Microsoft Huihui...
echo Jangan tutup jendela server selama belajar.
echo.

start "Mandarin Offline - Server" powershell.exe -NoExit -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\mandarin_local_server.ps1"

echo Menunggu server lokal siap (maksimal 40 detik)...
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "$deadline=(Get-Date).AddSeconds(40); do { try { $r=Invoke-WebRequest -UseBasicParsing 'http://127.0.0.1:8765/__tts/status' -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } } catch {}; Start-Sleep -Milliseconds 500 } while ((Get-Date) -lt $deadline); exit 1"

if errorlevel 1 (
  echo.
  echo PERINGATAN: server belum dapat dihubungi setelah 40 detik.
  echo Periksa jendela PowerShell server untuk pesan kesalahan.
  echo Jika tertulis Server aktif, uji alamat ini di browser:
  echo http://127.0.0.1:8765/__tts/status
  pause
  exit /b 1
)

echo.
echo Server siap. Membuka aplikasi...
start "" "http://127.0.0.1:8765/index.html"
if errorlevel 1 (
  echo Browser gagal dibuka otomatis.
  echo Buka alamat berikut secara manual:
  echo http://127.0.0.1:8765/index.html
  pause
  exit /b 1
)

echo.
echo Aplikasi dibuka di browser.
echo Untuk menghentikan layanan suara, tutup jendela PowerShell server.
endlocal
