@echo off
chcp 65001 >nul
title ControlerGameWindows - Instalador de Dependencias do Windows
color 0A

echo ============================================================================
echo   Instalador Automatico - ControlerGameWindows
echo   Desenvolvedor: Leonardo Marcelino e Inteligencia artificial
echo ============================================================================
echo.
echo Este assistente instalara os pacotes necessarios para adaptar seu controle
echo (PS4, PS5, Switch, Gamepad Generico) para Xbox 360 no Windows.
echo.

where python >nul 2>nul
if %errorlevel% equ 0 (
    echo [+] Instalando bibliotecas Python (pygame, vgamepad, hidapi)...
    python -m pip install --upgrade pip
    python -m pip install -r windows-backend\requirements.txt
) else (
    echo [!] Python 3 nao encontrado. Instale Python 3 para ativar a ponte ViGEmBus.
)

where npm >nul 2>nul
if %errorlevel% equ 0 (
    echo [+] Instalando pacotes do aplicativo Desktop (Electron)...
    call npm install
)

echo.
echo ============================================================================
echo   Instalacao concluida!
echo   Importante: Certifique-se de instalar o driver gratuito ViGEmBus no Windows
echo   para que os jogos reconhecam o controle virtual Xbox 360 automaticamente.
echo   Depois, basta abrir "Iniciar_ControlerGameWindows.bat"!
echo ============================================================================
pause
