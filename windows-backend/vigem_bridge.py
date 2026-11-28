#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ControlerGameWindows — Ponte Nativa de Adaptação para Windows (XInput / ViGEmBus)
Desenvolvedor: Leonardo Marcelino e Inteligência artificial
Data do começo do desenvolvimento: 27/11/2026

LICENÇA: Uso estritamente gratuito e não comercial. PROIBIDA A VENDA.
Fontes oficiais exclusivas de download:
  - https://github.com/lleonardo553/ControlerGameWindows
  - https://lleonardo553.netlify.app/

Descrição:
Este módulo captura controles DirectInput / HID (como DualShock 4 de PS4,
DualSense de PS5, Switch Pro Controller e Gamepads USB/Bluetooth genéricos)
e os traduz em tempo real para um controle virtual Xbox 360 (XInput) no Windows
utilizando o driver ViGEmBus (via biblioteca vgamepad) e leitura via pygame/hid.
"""

import json
import math
import os
import sys
import time
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
LOCAL_PROFILES = BASE_DIR / "user_profiles.local.json"
DEFAULT_PROFILES = BASE_DIR / "src" / "data" / "default-profiles.json"


def carregar_perfil_ativo():
    """Lê o perfil ativo salvo pela interface em Português."""
    arquivo = LOCAL_PROFILES if LOCAL_PROFILES.exists() else DEFAULT_PROFILES
    if not arquivo.exists():
        return {}
    with open(arquivo, "r", encoding="utf-8") as f:
        dados = json.load(f)
    ativo_id = dados.get("activeProfileId")
    for p in dados.get("profiles", []):
        if p.get("id") == ativo_id:
            return p
    return dados.get("profiles", [{}])[0]


def aplicar_zona_morta(valor: float, zona_morta_pct: float, sensibilidade_pct: float = 100.0, inverter: bool = False) -> float:
    """Aplica zona morta radial/axial e curva de sensibilidade em um eixo [-1.0, 1.0]."""
    dz = max(0.0, min(0.95, zona_morta_pct / 100.0))
    if abs(valor) < dz:
        return 0.0
    sinal = -1.0 if valor < 0 else 1.0
    normalizado = (abs(valor) - dz) / (1.0 - dz)
    ajustado = normalizado * (sensibilidade_pct / 100.0) * sinal
    if inverter:
        ajustado = -ajustado
    return max(-1.0, min(1.0, ajustado))


def iniciar_adaptador():
    print("==============================================================")
    print(" ControlerGameWindows — Serviço de Emulação Xbox 360 (XInput)")
    print(" Desenvolvedor: Leonardo Marcelino e Inteligência artificial")
    print("==============================================================")

    if sys.platform != "win32":
        print("[Aviso] O driver virtual ViGEmBus é exclusivo para Microsoft Windows.")
        print("[Info] A interface gráfica e o testador de controles continuam disponíveis!")
        return

    try:
        import pygame
        import vgamepad as vg
    except ImportError:
        print("[Instrução] Para emulação virtual no Windows, instale as dependências:")
        print("  pip install -r windows-backend/requirements.txt")
        print("E certifique-se de que o driver ViGEmBus esteja instalado no Windows.")
        return

    pygame.init()
    pygame.joystick.init()

    gamepad_virtual = vg.VX360Gamepad()
    print("[OK] Controle Virtual Xbox 360 criado com sucesso via ViGEmBus!")

    # Callback de vibração enviada pelos jogos do Windows para o controle físico
    joystick_ativo = None

    def ao_vibrar(client, target, large_motor, small_motor, led_number, user_data):
        nonlocal joystick_ativo
        perfil = carregar_perfil_ativo()
        if not perfil.get("vibrationEnabled", True):
            return
        forca = perfil.get("vibrationStrength", 100) / 100.0
        esquerda = min(1.0, (large_motor / 255.0) * forca)
        direita = min(1.0, (small_motor / 255.0) * forca)
        if joystick_ativo is not None and hasattr(joystick_ativo, "rumble"):
            try:
                joystick_ativo.rumble(esquerda, direita, 200)
            except Exception:
                pass

    gamepad_virtual.register_notification(callback_function=ao_vibrar)

    botoes_xinput = {
        "A": vg.XUSB_BUTTON.XUSB_GAMEPAD_A,
        "B": vg.XUSB_BUTTON.XUSB_GAMEPAD_B,
        "X": vg.XUSB_BUTTON.XUSB_GAMEPAD_X,
        "Y": vg.XUSB_BUTTON.XUSB_GAMEPAD_Y,
        "LB": vg.XUSB_BUTTON.XUSB_GAMEPAD_LEFT_SHOULDER,
        "RB": vg.XUSB_BUTTON.XUSB_GAMEPAD_RIGHT_SHOULDER,
        "Back": vg.XUSB_BUTTON.XUSB_GAMEPAD_BACK,
        "Start": vg.XUSB_BUTTON.XUSB_GAMEPAD_START,
        "LS": vg.XUSB_BUTTON.XUSB_GAMEPAD_LEFT_THUMB,
        "RS": vg.XUSB_BUTTON.XUSB_GAMEPAD_RIGHT_THUMB,
        "DPadUp": vg.XUSB_BUTTON.XUSB_GAMEPAD_DPAD_UP,
        "DPadDown": vg.XUSB_BUTTON.XUSB_GAMEPAD_DPAD_DOWN,
        "DPadLeft": vg.XUSB_BUTTON.XUSB_GAMEPAD_DPAD_LEFT,
        "DPadRight": vg.XUSB_BUTTON.XUSB_GAMEPAD_DPAD_RIGHT,
        "Guide": vg.XUSB_BUTTON.XUSB_GAMEPAD_GUIDE,
    }

    perfil = carregar_perfil_ativo()
    ultima_leitura_perfil = time.time()

    print("[Aguardando] Conecte seu controle PS4, PS5 ou Gamepad via USB ou Bluetooth...")

    try:
        while True:
            pygame.event.pump()

            if time.time() - ultima_leitura_perfil > 2.0:
                perfil = carregar_perfil_ativo()
                ultima_leitura_perfil = time.time()

            if pygame.joystick.get_count() == 0:
                joystick_ativo = None
                time.sleep(0.5)
                continue

            if joystick_ativo is None:
                joystick_ativo = pygame.joystick.Joystick(0)
                joystick_ativo.init()
                print(f"[Conectado] Controle detectado: {joystick_ativo.get_name()}")

            gamepad_virtual.reset()

            # Mapear botões conforme o perfil fácil
            mapa = perfil.get("buttonMap", {})
            num_botoes = joystick_ativo.get_numbuttons()
            for idx_str, destino in mapa.items():
                idx = int(idx_str)
                if idx < num_botoes and joystick_ativo.get_button(idx):
                    if destino in botoes_xinput:
                        gamepad_virtual.press_button(button=botoes_xinput[destino])
                    elif destino == "LT":
                        gamepad_virtual.left_trigger_float(value_float=1.0)
                    elif destino == "RT":
                        gamepad_virtual.right_trigger_float(value_float=1.0)

            # Eixos Analógicos (Esquerdo e Direito) + Gatilhos Analógicos (L2/R2)
            num_eixos = joystick_ativo.get_numaxes()
            dz_esq = float(perfil.get("deadzoneLeft", 8))
            dz_dir = float(perfil.get("deadzoneRight", 8))
            sens_esq = float(perfil.get("sensitivityLeft", 100))
            sens_dir = float(perfil.get("sensitivityRight", 100))
            inv_esq = bool(perfil.get("invertYLeft", False))
            inv_dir = bool(perfil.get("invertYRight", False))
            trocar = bool(perfil.get("swapSticks", False))

            lx = aplicar_zona_morta(joystick_ativo.get_axis(0), dz_esq, sens_esq) if num_eixos > 0 else 0.0
            ly = aplicar_zona_morta(-joystick_ativo.get_axis(1), dz_esq, sens_esq, inv_esq) if num_eixos > 1 else 0.0
            rx = aplicar_zona_morta(joystick_ativo.get_axis(2), dz_dir, sens_dir) if num_eixos > 2 else 0.0
            ry = aplicar_zona_morta(-joystick_ativo.get_axis(3), dz_dir, sens_dir, inv_dir) if num_eixos > 3 else 0.0

            if trocar:
                lx, ly, rx, ry = rx, ry, lx, ly

            gamepad_virtual.left_joystick_float(x_value_float=lx, y_value_float=ly)
            gamepad_virtual.right_joystick_float(x_value_float=rx, y_value_float=ry)

            # Gatilhos analógicos L2 / R2 (Eixos 4 e 5 na maioria dos controles PS4/PS5)
            dz_trig = float(perfil.get("triggerDeadzone", 3)) / 100.0
            if num_eixos > 4:
                lt_val = (joystick_ativo.get_axis(4) + 1.0) / 2.0
                if lt_val > dz_trig:
                    gamepad_virtual.left_trigger_float(value_float=min(1.0, lt_val))
            if num_eixos > 5:
                rt_val = (joystick_ativo.get_axis(5) + 1.0) / 2.0
                if rt_val > dz_trig:
                    gamepad_virtual.right_trigger_float(value_float=min(1.0, rt_val))

            # D-Pad (Hat switch em controles DirectInput)
            if joystick_ativo.get_numhats() > 0:
                hx, hy = joystick_ativo.get_hat(0)
                if hy > 0:
                    gamepad_virtual.press_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_DPAD_UP)
                elif hy < 0:
                    gamepad_virtual.press_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_DPAD_DOWN)
                if hx < 0:
                    gamepad_virtual.press_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_DPAD_LEFT)
                elif hx > 0:
                    gamepad_virtual.press_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_DPAD_RIGHT)

            gamepad_virtual.update()

            taxa_hz = max(60, int(perfil.get("pollingRateHz", 250)))
            time.sleep(1.0 / taxa_hz)

    except KeyboardInterrupt:
        print("\n[Encerrado] Adaptador finalizado pelo usuário.")
    finally:
        pygame.quit()


if __name__ == "__main__":
    iniciar_adaptador()
