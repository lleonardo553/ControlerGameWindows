@echo off
chcp 65001 >nul
title ControlerGameWindows - Inicializador Rapido (Windows)
color 0B

echo ============================================================================
echo   ControlerGameWindows v1.0.0 (Portugues - BR)
echo   Desenvolvedor: Leonardo Marcelino e Inteligencia artificial
echo   Data de inicio: 27/11/2026
echo.
echo   AVISO: Software 100%% GRATUITO - PROIBIDA A VENDA!
echo   Fontes oficiais exclusivas:
echo    - https://github.com/lleonardo553/ControlerGameWindows
echo    - https://lleonardo553.netlify.app/
echo ============================================================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERRO] Node.js nao encontrado no sistema!
    echo Por favor, instale o Node.js LTS em https://nodejs.org/ e tente novamente.
    pause
    exit /b 1
)

where python >nul 2>nul
if %errorlevel% equ 0 (
    echo [1/2] Iniciando ponte de adaptacao Xbox 360 / ViGEmBus em segundo plano...
    start "ControlerGameWindows - Motor XInput" /min python windows-backend\vigem_bridge.py
) else (
    echo [Aviso] Python nao detectado. Abrindo painel de configuracao e testes...
)

echo [2/2] Iniciando interface grafica em Portugues...
start "" http://localhost:3000
node server.js
pause
