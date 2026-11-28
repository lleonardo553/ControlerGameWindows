#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Verificador Automatizado de Integridade — ControlerGameWindows (Zero Node.js)
Verifica se todos os arquivos, perfis, licença anti-venda e aplicativo nativo Windows estão íntegros.
"""

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def testar_projeto():
    print("Verificando integridade do ControlerGameWindows (Sem Node.js)...")

    # Garantir ausência total de Node.js
    assert not (ROOT / "package.json").exists(), "package.json não deve existir!"
    assert not (ROOT / "server.js").exists(), "server.js não deve existir!"
    assert not (ROOT / "electron").exists(), "pasta electron não deve existir!"

    # Verificar README e LICENSE
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    licenca = (ROOT / "LICENSE").read_text(encoding="utf-8")

    assert "ControlerGameWindows" in readme
    assert "Leonardo Marcelino e Inteligência artificial" in readme
    assert "27/11/2026" in readme
    assert "https://github.com/lleonardo553/ControlerGameWindows" in readme
    assert "https://lleonardo553.netlify.app/" in readme

    assert "PROIBIDA" in licenca
    assert "https://github.com/lleonardo553/ControlerGameWindows" in licenca
    assert "https://lleonardo553.netlify.app/" in licenca

    # Verificar aplicativo nativo C# e lançador Windows
    cs_file = ROOT / "app-windows" / "ControlerGameWindows.cs"
    bat_file = ROOT / "ControlerGameWindows.bat"
    html_file = ROOT / "src" / "index.html"
    js_file = ROOT / "src" / "js" / "app.js"
    profiles_file = ROOT / "src" / "data" / "default-profiles.json"

    assert cs_file.exists(), "Código C# nativo do ControlerGameWindows.exe deve existir"
    assert bat_file.exists(), "Atalho ControlerGameWindows.bat deve existir"
    assert html_file.exists(), "Interface index.html deve existir"
    assert js_file.exists(), "Motor JS standalone deve existir"

    html = html_file.read_text(encoding="utf-8")
    assert "Teste de Botões & Analógicos" in html
    assert "Teste de Vibração" in html

    dados_perfis = json.loads(profiles_file.read_text(encoding="utf-8"))
    assert len(dados_perfis.get("profiles", [])) >= 4

    print("✅ Sucesso! O projeto depende apenas do próprio ControlerGameWindows (Zero Node.js)!")


if __name__ == "__main__":
    try:
        testar_projeto()
    except AssertionError as erro:
        print(f"❌ Erro na verificação: {erro}")
        sys.exit(1)
