@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo   E5-VS 抗猴痘病毒 E5 靶点虚拟筛选平台 v0.2
echo   ------------------------------------------------
echo   正在启动本地服务，请稍候...
echo.
start "" http://localhost:8777
python -m http.server 8777 --bind 127.0.0.1
