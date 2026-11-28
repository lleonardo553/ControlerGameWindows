# 🎮 ControlerGameWindows

> **Adaptador de controles para Windows em Português (estilo DS4Windows) — Simples, rápido, com fácil configuração e central completa de testes de botões, analógicos e vibração.**

- **Nome do Projeto:** `ControlerGameWindows`
- **Desenvolvedor:** Leonardo Marcelino e Inteligência artificial
- **Data do começo do desenvolvimento:** `27/11/2026`
- **Sistema Alvo:** Microsoft Windows 10 / Windows 11 (x64)
- **Idioma:** 100% em Português (PT-BR)

---

## ⚠️ AVISO IMPORTANTE — PROIBIDA A VENDA & DOWNLOAD OFICIAL EXCLUSIVO

Este projeto é **100% GRATUITO** e protegido por **Licença de Uso Não Comercial e Distribuição Exclusiva** (consulte o arquivo [`LICENSE`](./LICENSE)).

- 🚫 **É ESTRITAMENTE BLOQUEADA E PROIBIDA A VENDA**, comercialização, aluguel ou cobrança de qualquer valor por este software, seu código-fonte ou versões modificadas.
- 🔒 **DOWNLOAD PERMITIDO SOMENTE NAS FONTES OFICIAIS:**
  1. **Repositório Oficial no GitHub:** [https://github.com/lleonardo553/ControlerGameWindows](https://github.com/lleonardo553/ControlerGameWindows)
  2. **Site Oficial do Criador:** [https://lleonardo553.netlify.app/](https://lleonardo553.netlify.app/)

> Se alguém tentou vender este programa para você ou disponibilizá-lo em outro site, denuncie imediatamente e baixe apenas nos dois links oficiais acima.

---

## ✨ O que é o ControlerGameWindows?

Muitos jogos no Windows reconhecem nativamente apenas controles no padrão **Xbox (XInput)**, deixando de fora controles excelentes como **PlayStation 4 (DualShock 4)**, **PlayStation 5 (DualSense)**, **Nintendo Switch Pro Controller** e **Gamepads USB/Bluetooth genéricos**.

Inspirado no **DS4Windows**, o **ControlerGameWindows** foi criado do zero para eliminar menus confusos em inglês, oferecendo uma interface moderna **totalmente em Português** com **configuração em 1 clique** e ferramentas visuais de diagnóstico em tempo real.

---

## 🚀 Principais Funcionalidades

1. **⚡ Adaptação Automática para Xbox 360 (XInput)**
   - Converte controles PS4, PS5, Switch e DirectInput genéricos em um controle virtual Xbox 360 no Windows (via ponte `ViGEmBus`), garantindo compatibilidade imediata com Steam, Epic Games, Xbox Game Pass, EA App e jogos avulsos.
2. **🛠️ Fácil Configuração (Perfis em 1 Clique)**
   - **Padrão Xbox 360 (Recomendado):** Plugou, jogou!
   - **FPS Competitivo:** Zona morta reduzida, resposta rápida de 500 Hz e mira mais sensível.
   - **Corrida & Simulação:** Direção suave e curso completo nos gatilhos `L2/LT` e `R2/RT`.
   - **Nintendo Switch Invertido:** Inverte `A ↔ B` e `X ↔ Y` automaticamente para coincidir com o padrão de PC.
   - Ajuste simples de **Zona Morta (Anti-Drift)**, **Sensibilidade**, **Cor da Barra de Luz (LED PS4/PS5)**, **Inversão de Eixo Y** e **Remapeamento fácil de cada botão**.
3. **🎮 Menu Completo de Testes de Botões e Analógicos**
   - Visualizador interativo do controle iluminando cada botão pressionado em tempo real.
   - Medidores de pressão progressiva (`0%` a `100%`) para os gatilhos analógicos **`L2 / LT`** e **`R2 / RT`**.
   - **Radar Circular Duplo** para os Analógicos Esquerdo e Direito com visualização da Zona Morta, rastro de movimento e detector automático de *drift* (quando o analógico puxa sozinho).
   - **Modo Controle Simulado integrado:** permite testar toda a interface pelo mouse/teclado mesmo antes de plugar o controle físico.
4. **📳 Menu de Testes de Vibração (Dual Motor / Haptics)**
   - Teste individual do **Motor Esquerdo (Forte / Grave)**, **Motor Direito (Rápido / Agudo)** ou ambos simultaneamente, caso o controle possua suporte a vibração.
   - Controle de intensidade (`0%` a `100%`), tempo de duração e **efeitos reais simulados de jogos** (*Explosão Pesada*, *Motor Acelerando*, *Batimento Cardíaco* e *Golpe/Dano*).

---

## 📂 Estrutura do Repositório

```text
ControlerGameWindows/
├── electron/                          # Empacotamento Desktop nativo para Windows (Electron)
│   ├── main.js                        # Janela principal Windows + inicializador da ponte XInput
│   └── preload.js                     # Ponte segura IPC
├── src/                               # Interface Gráfica em Português (HTML5 / CSS3 / JS)
│   ├── css/styles.css                 # Tema escuro gamer moderno e responsivo
│   ├── data/default-profiles.json     # Perfis prontos de fácil configuração
│   ├── js/app.js                      # Leitura Gamepad API 60fps, Radar Analógico e Vibração
│   └── index.html                     # Painel principal com abas de Configuração e Testes
├── windows-backend/                   # Motor nativo de emulação Xbox 360 para Windows
│   ├── vigem_bridge.py                # Tradutor DirectInput/PS4/PS5 -> ViGEmBus XInput + Rumble
│   └── requirements.txt               # Dependências Python para Windows (pygame, vgamepad, hidapi)
├── tests/
│   └── run-tests.js                   # Testes automatizados de integridade do projeto e API
├── Iniciar_ControlerGameWindows.bat   # Atalho rápido de 1 clique para abrir no Windows
├── Instalar_Dependencias_Windows.bat  # Instalador automático de pacotes no Windows
├── server.js                          # Servidor local leve de perfis e interface
├── package.json                       # Configuração do projeto e gerador de instalador .exe
├── LICENSE                            # Licença com bloqueio de venda e download exclusivo oficial
└── README.md                          # Documentação oficial em Português
```

---

## 💻 Como Instalar e Usar no Windows

### Pré-requisitos
- **Windows 10 ou Windows 11** (64 bits)
- [Node.js LTS](https://nodejs.org/) instalado
- *(Opcional, recomendado para emulação virtual em jogos)*: [Python 3.10+](https://www.python.org/) e o driver gratuito **ViGEmBus** instalado no Windows.

### Passo 1 — Baixe Somente de uma Fonte Oficial
Clone ou baixe o arquivo `.zip` **exclusivamente** pelo repositório oficial ou site do criador:
```bash
git clone https://github.com/lleonardo553/ControlerGameWindows.git
cd ControlerGameWindows
```
Ou acesse: **[https://lleonardo553.netlify.app/](https://lleonardo553.netlify.app/)**

### Passo 2 — Instalação Fácil no Windows
Dê dois cliques no arquivo:
- `Instalar_Dependencias_Windows.bat`

*(Ou execute manualmente no terminal)*:
```bash
npm install
pip install -r windows-backend/requirements.txt
```

### Passo 3 — Executar o Aplicativo
- **Modo Rápido Windows (1 clique):** Dê dois cliques em `Iniciar_ControlerGameWindows.bat`.
- **Modo Painel Local:**
  ```bash
  npm start
  ```
- **Modo Aplicativo Desktop Nativo (Janela Windows):**
  ```bash
  npm run desktop
  ```
- **Gerar Instalador `.exe` para Windows:**
  ```bash
  npm run build:win
  ```

---

## 🧪 Executando os Testes Automatizados

Para verificar os perfis, a licença e as rotas locais do aplicativo:
```bash
npm test
```

---

## 📜 Licença e Direitos Autorais

**Copyright © 2026 Leonardo Marcelino e Inteligência artificial.**  
Início do desenvolvimento: **27/11/2026**.

Este projeto possui uma licença própria restritiva contra uso comercial ([`LICENSE`](./LICENSE)):
1. **Venda Bloqueada:** É terminantemente proibida a venda, cobrança ou monetização deste projeto ou de obras derivadas.
2. **Distribuição Exclusiva:** Este software só pode ser baixado pelo repositório original ([https://github.com/lleonardo553/ControlerGameWindows](https://github.com/lleonardo553/ControlerGameWindows)) ou pelo site oficial do criador ([https://lleonardo553.netlify.app/](https://lleonardo553.netlify.app/)).
