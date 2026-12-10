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

set "READY="
for /L %%i in (1,1,25) do (
  powershell.exe -NoProfile -Command "try { $r=Invoke-WebRequest -UseBasicParsing 'http://127.0.0.1:8765/__tts/status' -TimeoutSec 1; if ($r.StatusCode -eq 200) { exit 0 } else { exit 1 } } catch { exit 1 }" >nul 2>&1
  if not errorlevel 1 (
    set "READY=1"
    goto :open
  )
  timeout /t 1 /nobreak >nul
)

:open
if not defined READY (
  echo.
  echo PERINGATAN: server belum memberi respons.
  echo Periksa jendela PowerShell yang terbuka.
  pause
  exit /b 1
)

echo Membuka aplikasi...
start "" "http://127.0.0.1:8765/index.html"
echo.
echo Aplikasi dibuka di browser.
echo Untuk menghentikan layanan suara, tutup jendela PowerShell server.
endlocal
