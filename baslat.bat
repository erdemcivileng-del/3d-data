@echo off
title 3D Data Visualizer Sunucusu
echo ===================================================
echo 3D Data Visualizer Lokal Sunucusu Baslatiliyor...
echo ===================================================
echo.
echo [1/2] Tarayici Aciliyor... (Onbellek baypas ediliyor)
start http://localhost:8000/?v=%random%

echo [2/2] Sunucu Baslatiliyor...
echo Lutfen bu siyah pencereyi KAPATMAYIN. Kapatirsaniz sunucu durur.
echo.
python server.py || python -m http.server 8000 || npx http-server -p 8000 || echo "SUNUCU BASLATILAMADI!"
pause
