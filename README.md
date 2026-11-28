# 🎮 ControlerGameWindows

> **Adaptador de controles para Windows em Português (estilo DS4Windows) — 100% Autônomo (sem precisar instalar Node.js!), de fácil configuração e com menu completo de testes de botões, analógicos e vibração.**

- **Nome do Projeto:** `ControlerGameWindows`
- **Desenvolvedor:** Leonardo Marcelino e Inteligência artificial
- **Data do começo do desenvolvimento:** `27/11/2026`
- **Sistema Operacional:** Microsoft Windows 10 / Windows 11
- **Requisitos Extras:** **Nenhum!** Não precisa de Node.js — basta baixar e abrir o `ControlerGameWindows`!
- **Idioma:** 100% em Português (PT-BR)

---

## ⚠️ AVISO IMPORTANTE — PROIBIDA A VENDA & DOWNLOAD OFICIAL EXCLUSIVO

Este projeto é **100% GRATUITO** e protegido por **Licença de Uso Não Comercial e Distribuição Exclusiva** (consulte o arquivo [`LICENSE`](./LICENSE)).

- 🚫 **É ESTRITAMENTE BLOQUEADA E PROIBIDA A VENDA**, comercialização, aluguel ou cobrança de qualquer valor por este software, seu código-fonte ou versões derivadas.
- 🔒 **DOWNLOAD PERMITIDO SOMENTE NAS FONTES OFICIAIS:**
  1. **Repositório Oficial no GitHub:** [https://github.com/lleonardo553/ControlerGameWindows](https://github.com/lleonardo553/ControlerGameWindows)
  2. **Site Oficial do Criador:** [https://lleonardo553.netlify.app/](https://lleonardo553.netlify.app/)

> Se alguém tentou vender este programa para você ou hospedá-lo em outro site, denuncie imediatamente e baixe somente nos dois endereços oficiais acima.

---

## ✨ O que é o ControlerGameWindows?

Muitos jogos de PC reconhecem nativamente apenas controles no padrão **Xbox (XInput)**, dificultando o uso de controles de **PlayStation 4 (DualShock 4)**, **PlayStation 5 (DualSense)**, **Nintendo Switch Pro** e **Gamepads USB/Bluetooth genéricos**.

Inspirado no **DS4Windows**, o **ControlerGameWindows** oferece uma experiência direta, leve e **totalmente em Português**, rodando nativamente no Windows **sem exigir Node.js ou instalações complicadas**.

---

## 🚀 Principais Funcionalidades

1. **⚡ Aplicativo Nativo para Windows (Zero Node.js)**
   - Executável nativo leve (`ControlerGameWindows.exe`) com ícone na bandeja do Windows (*System Tray*) e comunicação direta com a DLL oficial de controles do Windows (`XInput`), sem precisar instalar Node.js.
   - A interface gráfica (`src/index.html`) também é **100% autônoma**, salvando seus perfis automaticamente.
2. **🛠️ Fácil Configuração (Perfis Prontos em 1 Clique)**
   - **Padrão Xbox 360 (Recomendado):** Conectou, jogou!
   - **FPS Competitivo:** Zona morta baixa, 500 Hz de resposta e mira mais rápida.
   - **Corrida & Simulação:** Direção suave e curso completo nos gatilhos de acelerador/freio.
   - **Nintendo Switch Invertido:** Inverte `A ↔ B` e `X ↔ Y` com 1 clique.
   - Ajustes simples de **Zona Morta (Anti-Drift)**, **Sensibilidade**, **Cor da Barra de Luz (LED PS4/PS5)**, **Inversão de Eixo Y** e **Mapeamento fácil de botões**.
3. **🎮 Menu Completo de Testes de Botões e Analógicos**
   - Controle interativo na tela que acende cada botão e mostra a força exata dos gatilhos **`L2 / LT`** e **`R2 / RT`** (`0%` a `100%`).
   - **Radar Circular Duplo** para os Analógicos Esquerdo e Direito exibindo Zona Morta, rastro de circularidade e diagnóstico contra *drift* (quando o analógico puxa sozinho).
   - **Modo Controle Simulado:** teste todos os botões, eixos e efeitos usando mouse/teclado antes mesmo de plugar o controle.
4. **📳 Menu de Testes de Vibração (Dual Motor)**
   - Teste separado do **Motor Esquerdo (Impacto Forte / Grave)**, **Motor Direito (Vibração Rápida / Aguda)** ou ambos juntos (via `XInput` nativo do Windows + `Gamepad Haptics`), se o controle tiver vibração.
   - Inclui simulador de efeitos reais de jogos: *Explosão Pesada*, *Motor Acelerando*, *Batimento Cardíaco* e *Golpe/Dano*.

---

## 💻 Como Usar no Windows (Super Fácil — Sem Node.js!)

1. **Baixe o projeto somente por uma fonte oficial:**
   - GitHub Oficial: **[https://github.com/lleonardo553/ControlerGameWindows](https://github.com/lleonardo553/ControlerGameWindows)** *(clique em **Code ➔ Download ZIP** ou baixe na aba **Actions / Releases**)*
   - Ou pelo Site do Criador: **[https://lleonardo553.netlify.app/](https://lleonardo553.netlify.app/)**
2. **Extraia a pasta no seu Windows e dê 2 cliques em:**
   - **`ControlerGameWindows.bat`** *(na primeira vez ele gera automaticamente o `ControlerGameWindows.exe` usando o próprio Windows, sem baixar nada da internet, e já abre o aplicativo! Nas próximas vezes você pode abrir direto o `ControlerGameWindows.exe`)*.
   - **Alternativa Instantânea:** Você também pode dar 2 cliques direto em `src/index.html` para abrir o painel de configuração e testes imediatamente!

*(Opcional Avançado)*: Caso utilize controles DirectInput antigos em jogos exclusivos XInput, a pasta `windows-backend/` inclui também a ponte opcional `ViGEmBus` para tradução virtual de driver.

---

## 📂 Estrutura do Repositório

```text
ControlerGameWindows/
├── app-windows/
│   └── ControlerGameWindows.cs      # Código-fonte C# nativo do ControlerGameWindows.exe (Windows Forms + XInput)
├── src/                             # Painel Gráfico 100% Autônomo em Português
│   ├── css/styles.css               # Visual moderno escuro em PT-BR
│   ├── data/default-profiles.json   # Perfis prontos de 1 clique
│   ├── js/app.js                    # Motor de configuração, testes 60fps e vibração (sem Node.js)
│   └── index.html                   # Interface completa (funciona no .exe e também direto com 2 cliques)
├── windows-backend/                 # Ponte opcional ViGEmBus para jogos XInput antigos
│   ├── vigem_bridge.py
│   └── requirements.txt
├── .github/workflows/
│   └── build-windows.yml            # Compila automaticamente o ControlerGameWindows.exe no GitHub
├── ControlerGameWindows.bat         # Inicializador de 1 clique no Windows (gera e abre o .exe nativo)
├── LICENSE                          # Licença bloqueando venda e exigindo download oficial
└── README.md                        # Documentação oficial em Português
```

---

## 📜 Licença e Direitos Autorais

**Copyright © 2026 Leonardo Marcelino e Inteligência artificial.**  
Data do começo do desenvolvimento: **27/11/2026**.

Este projeto é regido pela licença própria em [`LICENSE`](./LICENSE):
1. **Venda Bloqueada:** É expressamente proibida qualquer forma de venda, aluguel ou cobrança por este projeto.
2. **Fontes Oficiais Exclusivas:** O download deve ser feito somente pelo repositório original ([https://github.com/lleonardo553/ControlerGameWindows](https://github.com/lleonardo553/ControlerGameWindows)) ou pelo site do criador ([https://lleonardo553.netlify.app/](https://lleonardo553.netlify.app/)).
