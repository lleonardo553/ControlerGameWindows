@echo off
chcp 65001 >nul
title ControlerGameWindows - Inicializador Nativo Windows (Sem Node.js)
color 0B

cd /d "%~dp0"

echo ============================================================================
echo   ControlerGameWindows v1.0.0 (Portugues - BR)
echo   Desenvolvedor: Leonardo Marcelino e Inteligencia artificial
echo   Data do comeco do desenvolvimento: 27/11/2026
echo.
echo   AVISO: Software 100%% GRATUITO - PROIBIDA A VENDA!
echo   Baixe somente nas fontes oficiais:
echo    - https://github.com/lleonardo553/ControlerGameWindows
echo    - https://lleonardo553.netlify.app/
echo ============================================================================
echo.

REM 1) Se o executavel nativo ControlerGameWindows.exe ja existir, abre direto!
if exist "ControlerGameWindows.exe" (
    echo [OK] Iniciando ControlerGameWindows.exe...
    start "" "ControlerGameWindows.exe"
    exit /b 0
)

REM 2) Compila automaticamente o ControlerGameWindows.exe usando o compilador nativo do proprio Windows (Zero instalacoes!)
set "CSC64=%SystemRoot%\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
set "CSC32=%SystemRoot%\Microsoft.NET\Framework\v4.0.30319\csc.exe"

if exist "%CSC64%" (
    echo [1/2] Gerando aplicativo nativo ControlerGameWindows.exe pela primeira vez...
    "%CSC64%" /nologo /target:winexe /optimize+ /out:"ControlerGameWindows.exe" /r:System.dll /r:System.Drawing.dll /r:System.Windows.Forms.dll "app-windows\ControlerGameWindows.cs"
) else if exist "%CSC32%" (
    echo [1/2] Gerando aplicativo nativo ControlerGameWindows.exe pela primeira vez...
    "%CSC32%" /nologo /target:winexe /optimize+ /out:"ControlerGameWindows.exe" /r:System.dll /r:System.Drawing.dll /r:System.Windows.Forms.dll "app-windows\ControlerGameWindows.cs"
)

if exist "ControlerGameWindows.exe" (
    echo [2/2] Pronto! Abrindo ControlerGameWindows.exe...
    start "" "ControlerGameWindows.exe"
    exit /b 0
)

REM 3) Fallback direto: abre a interface autonoma direto sem precisar compilar nada
echo [Info] Abrindo painel autonomo do ControlerGameWindows...
start "" "%~dp0src\index.html"
exit /b 0
