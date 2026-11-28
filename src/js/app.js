/**
 * ControlerGameWindows — Motor da Interface, Fácil Configuração e Menu de Testes
 * Desenvolvedor: Leonardo Marcelino e Inteligência artificial
 * Data do começo do desenvolvimento: 27/11/2026
 *
 * PROIBIDA A VENDA. Download oficial exclusivo:
 *  - https://github.com/lleonardo553/ControlerGameWindows
 *  - https://lleonardo553.netlify.app/
 */

(function () {
  'use strict';

  const BUTTON_DEFINITIONS = [
    { index: 0, ps: '✕ (Cruz)', xbox: 'A', generic: 'Botão 1 (Sul)' },
    { index: 1, ps: '◯ (Bolinha)', xbox: 'B', generic: 'Botão 2 (Leste)' },
    { index: 2, ps: '□ (Quadrado)', xbox: 'X', generic: 'Botão 3 (Oeste)' },
    { index: 3, ps: '△ (Triângulo)', xbox: 'Y', generic: 'Botão 4 (Norte)' },
    { index: 4, ps: 'L1', xbox: 'LB (Ombro Esq.)', generic: 'L1 / LB' },
    { index: 5, ps: 'R1', xbox: 'RB (Ombro Dir.)', generic: 'R1 / RB' },
    { index: 6, ps: 'L2 (Gatilho)', xbox: 'LT (Gatilho Esq.)', generic: 'L2 / LT' },
    { index: 7, ps: 'R2 (Gatilho)', xbox: 'RT (Gatilho Dir.)', generic: 'R2 / RT' },
    { index: 8, ps: 'Share / Create', xbox: 'Back / View', generic: 'Select' },
    { index: 9, ps: 'Options', xbox: 'Start / Menu', generic: 'Start' },
    { index: 10, ps: 'L3 (Clique Esq.)', xbox: 'LS (Clique Esq.)', generic: 'L3' },
    { index: 11, ps: 'R3 (Clique Dir.)', xbox: 'RS (Clique Dir.)', generic: 'R3' },
    { index: 12, ps: 'Seta Cima (▲)', xbox: 'DPadUp', generic: 'D-Pad Cima' },
    { index: 13, ps: 'Seta Baixo (▼)', xbox: 'DPadDown', generic: 'D-Pad Baixo' },
    { index: 14, ps: 'Seta Esquerda (◀)', xbox: 'DPadLeft', generic: 'D-Pad Esq.' },
    { index: 15, ps: 'Seta Direita (▶)', xbox: 'DPadRight', generic: 'D-Pad Dir.' },
    { index: 16, ps: 'Botão PS', xbox: 'Guide (Xbox)', generic: 'Home / Guia' }
  ];

  const XBOX_TARGETS = [
    { code: 'A', label: 'Xbox A (Confirmar / Pular)' },
    { code: 'B', label: 'Xbox B (Voltar / Agachar)' },
    { code: 'X', label: 'Xbox X (Recarregar / Ação)' },
    { code: 'Y', label: 'Xbox Y (Trocar Arma / Triângulo)' },
    { code: 'LB', label: 'Xbox LB (Ombro Esquerdo)' },
    { code: 'RB', label: 'Xbox RB (Ombro Direito)' },
    { code: 'LT', label: 'Xbox LT (Gatilho Esquerdo)' },
    { code: 'RT', label: 'Xbox RT (Gatilho Direito)' },
    { code: 'Back', label: 'Xbox View / Back' },
    { code: 'Start', label: 'Xbox Menu / Start' },
    { code: 'LS', label: 'Xbox LS (Clique Analógico Esq.)' },
    { code: 'RS', label: 'Xbox RS (Clique Analógico Dir.)' },
    { code: 'DPadUp', label: 'Seta para Cima' },
    { code: 'DPadDown', label: 'Seta para Baixo' },
    { code: 'DPadLeft', label: 'Seta para Esquerda' },
    { code: 'DPadRight', label: 'Seta para Direita' },
    { code: 'Guide', label: 'Botão Guia Xbox' },
    { code: 'Disabled', label: 'Desativado' }
  ];

  const state = {
    adapterActive: true,
    selectedGamepadIndex: -1,
    profilesData: { activeProfileId: 'padrao-xbox', profiles: [] },
    listeningTargetIndex: null,
    stickTrailLeft: [],
    stickTrailRight: [],
    virtualMode: false,
    virtualGamepad: {
      buttons: new Array(18).fill(0),
      axes: [0, 0, 0, 0]
    },
    keysDown: new Set(),
    activeRumbleTimer: null,
    audioCtx: null
  };

  // Utilitário de Toast
  let toastTimeout = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => el.classList.add('hidden'), 2800);
  }

  function getActiveProfile() {
    const found = state.profilesData.profiles.find(
      (p) => p.id === state.profilesData.activeProfileId
    );
    return found || state.profilesData.profiles[0] || null;
  }

  // Navegação entre abas
  function switchTab(tabName) {
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === `tab-${tabName}`);
    });
  }

  function setupNavigation() {
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });
    document.querySelectorAll('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.goto));
    });
  }

  // Carregar perfis e licença do servidor local
  async function loadInitialData() {
    try {
      const resProf = await fetch('/api/profiles');
      if (resProf.ok) {
        state.profilesData = await resProf.json();
      }
    } catch (err) {
      console.warn('Usando perfil em memória:', err);
    }

    try {
      const resLic = await fetch('/api/license');
      if (resLic.ok) {
        const data = await resLic.json();
        document.getElementById('licenseViewer').textContent = data.license;
      }
    } catch (_) {
      document.getElementById('licenseViewer').textContent =
        'Consulte o arquivo LICENSE na raiz do repositório oficial.';
    }

    renderPresetsAndSelect();
    populateConfigForm();
    renderButtonRemapGrid();
    renderDiagnosticGrid();
    updateHeroStats();
  }

  async function persistProfiles(toastMessage) {
    try {
      await fetch('/api/profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state.profilesData)
      });
      if (toastMessage) showToast(toastMessage);
    } catch (_) {
      if (toastMessage) showToast(toastMessage + ' (salvo localmente)');
    }
  }

  function renderPresetsAndSelect() {
    const select = document.getElementById('quickProfileSelect');
    const container = document.getElementById('presetsContainer');
    select.innerHTML = '';
    container.innerHTML = '';

    state.profilesData.profiles.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.name;
      if (p.id === state.profilesData.activeProfileId) opt.selected = true;
      select.appendChild(opt);

      const card = document.createElement('div');
      card.className = 'preset-card' + (p.id === state.profilesData.activeProfileId ? ' selected' : '');
      card.innerHTML = `
        <div class="preset-top">
          <span class="preset-meta">${p.pollingRateHz} Hz • Zona Morta ${p.deadzoneLeft}%</span>
          <span class="preset-dot" style="background:${p.lightbarColor}"></span>
        </div>
        <h4>${p.name}</h4>
        <p>${p.description}</p>
      `;
      card.addEventListener('click', () => {
        state.profilesData.activeProfileId = p.id;
        renderPresetsAndSelect();
        populateConfigForm();
        renderButtonRemapGrid();
        updateHeroStats();
        persistProfiles(`Perfil "${p.name}" ativado!`);
      });
      container.appendChild(card);
    });
  }

  function populateConfigForm() {
    const p = getActiveProfile();
    if (!p) return;

    document.getElementById('cfgControllerType').value = p.controllerType || 'auto';
    document.getElementById('cfgOutputMode').value = p.outputMode || 'xinput';
    document.getElementById('cfgPollingRate').value = String(p.pollingRateHz || 250);
    document.getElementById('cfgLightbar').value = p.lightbarColor || '#3b82f6';
    document.getElementById('cfgLightbarHex').textContent = (p.lightbarColor || '#3b82f6').toUpperCase();
    document.getElementById('svgLightbar').setAttribute('fill', p.lightbarColor || '#3b82f6');

    document.getElementById('cfgTouchpadMouse').checked = Boolean(p.touchpadAsMouse);
    document.getElementById('cfgSwapSticks').checked = Boolean(p.swapSticks);
    document.getElementById('cfgInvertYLeft').checked = Boolean(p.invertYLeft);
    document.getElementById('cfgInvertYRight').checked = Boolean(p.invertYRight);

    const sliders = [
      ['cfgDeadzoneLeft', 'valDeadzoneLeft', p.deadzoneLeft ?? 8, '%'],
      ['cfgDeadzoneRight', 'valDeadzoneRight', p.deadzoneRight ?? 8, '%'],
      ['cfgSensLeft', 'valSensLeft', p.sensitivityLeft ?? 100, '%'],
      ['cfgSensRight', 'valSensRight', p.sensitivityRight ?? 100, '%'],
      ['cfgTriggerDeadzone', 'valTriggerDeadzone', p.triggerDeadzone ?? 3, '%']
    ];
    sliders.forEach(([inputId, labelId, val, suffix]) => {
      document.getElementById(inputId).value = val;
      document.getElementById(labelId).textContent = `${val}${suffix}`;
    });
  }

  function updateHeroStats() {
    const p = getActiveProfile();
    if (!p) return;
    document.getElementById('statOutputMode').textContent =
      p.outputMode === 'ds4' ? 'DualShock 4 Nativo' : 'Xbox 360 (XInput)';
    const ms = (1000 / (p.pollingRateHz || 250)).toFixed(1);
    document.getElementById('statPolling').textContent = `${p.pollingRateHz} Hz (${ms} ms)`;
    document.getElementById('statLightbar').textContent = `Cor do LED: ${(p.lightbarColor || '#3b82f6').toUpperCase()}`;
  }

  function bindConfigControls() {
    const liveSliders = [
      ['cfgDeadzoneLeft', 'valDeadzoneLeft', 'deadzoneLeft'],
      ['cfgDeadzoneRight', 'valDeadzoneRight', 'deadzoneRight'],
      ['cfgSensLeft', 'valSensLeft', 'sensitivityLeft'],
      ['cfgSensRight', 'valSensRight', 'sensitivityRight'],
      ['cfgTriggerDeadzone', 'valTriggerDeadzone', 'triggerDeadzone']
    ];

    liveSliders.forEach(([id, labelId, prop]) => {
      const el = document.getElementById(id);
      el.addEventListener('input', () => {
        const val = Number(el.value);
        document.getElementById(labelId).textContent = `${val}%`;
        const p = getActiveProfile();
        if (p) p[prop] = val;
      });
    });

    document.getElementById('cfgLightbar').addEventListener('input', (e) => {
      const hex = e.target.value;
      document.getElementById('cfgLightbarHex').textContent = hex.toUpperCase();
      document.getElementById('svgLightbar').setAttribute('fill', hex);
      const p = getActiveProfile();
      if (p) p.lightbarColor = hex;
      updateHeroStats();
    });

    document.getElementById('cfgControllerType').addEventListener('change', (e) => {
      const p = getActiveProfile();
      if (p) p.controllerType = e.target.value;
    });

    document.getElementById('cfgOutputMode').addEventListener('change', (e) => {
      const p = getActiveProfile();
      if (p) p.outputMode = e.target.value;
      updateHeroStats();
    });

    document.getElementById('cfgPollingRate').addEventListener('change', (e) => {
      const p = getActiveProfile();
      if (p) p.pollingRateHz = Number(e.target.value);
      updateHeroStats();
    });

    const checks = [
      ['cfgTouchpadMouse', 'touchpadAsMouse'],
      ['cfgSwapSticks', 'swapSticks'],
      ['cfgInvertYLeft', 'invertYLeft'],
      ['cfgInvertYRight', 'invertYRight']
    ];
    checks.forEach(([id, prop]) => {
      document.getElementById(id).addEventListener('change', (e) => {
        const p = getActiveProfile();
        if (p) p[prop] = e.target.checked;
      });
    });

    document.getElementById('quickProfileSelect').addEventListener('change', (e) => {
      state.profilesData.activeProfileId = e.target.value;
      renderPresetsAndSelect();
      populateConfigForm();
      renderButtonRemapGrid();
      updateHeroStats();
      persistProfiles('Perfil alterado!');
    });

    document.getElementById('saveProfileBtn').addEventListener('click', () => {
      renderPresetsAndSelect();
      persistProfiles('Configuração salva com sucesso!');
    });

    document.getElementById('resetProfileBtn').addEventListener('click', () => {
      const p = getActiveProfile();
      if (!p) return;
      p.deadzoneLeft = 8;
      p.deadzoneRight = 8;
      p.sensitivityLeft = 100;
      p.sensitivityRight = 100;
      p.triggerDeadzone = 3;
      p.invertYLeft = false;
      p.invertYRight = false;
      p.swapSticks = false;
      BUTTON_DEFINITIONS.forEach((b) => {
        p.buttonMap[String(b.index)] = b.xbox.split(' ')[0];
      });
      populateConfigForm();
      renderButtonRemapGrid();
      persistProfiles('Perfil restaurado para os valores recomendados!');
    });

    document.getElementById('invertNintendoBtn').addEventListener('click', () => {
      const p = getActiveProfile();
      if (!p) return;
      const cur0 = p.buttonMap['0'];
      const cur1 = p.buttonMap['1'];
      const cur2 = p.buttonMap['2'];
      const cur3 = p.buttonMap['3'];
      p.buttonMap['0'] = cur1 || 'B';
      p.buttonMap['1'] = cur0 || 'A';
      p.buttonMap['2'] = cur3 || 'Y';
      p.buttonMap['3'] = cur2 || 'X';
      renderButtonRemapGrid();
      showToast('Botões A↔B e X↔Y invertidos! Clique em Salvar se desejar manter.');
    });

    document.getElementById('adapterToggleBtn').addEventListener('click', () => {
      state.adapterActive = !state.adapterActive;
      const btn = document.getElementById('adapterToggleBtn');
      const icon = document.getElementById('adapterStateIcon');
      const txt = document.getElementById('adapterStateText');
      if (state.adapterActive) {
        btn.classList.remove('btn-paused');
        icon.textContent = '▶';
        txt.textContent = 'Adaptação Xbox: Ativa';
        showToast('Adaptação Xbox 360 ativada!');
      } else {
        btn.classList.add('btn-paused');
        icon.textContent = '⏸';
        txt.textContent = 'Adaptação: Pausada';
        showToast('Adaptação pausada temporariamente.');
      }
    });
  }

  // Grade de Remapeamento de Botões
  function renderButtonRemapGrid() {
    const p = getActiveProfile();
    if (!p) return;
    const container = document.getElementById('buttonMapContainer');
    container.innerHTML = '';

    BUTTON_DEFINITIONS.forEach((def) => {
      const row = document.createElement('div');
      row.className = 'map-item' + (state.listeningTargetIndex === def.index ? ' listening' : '');

      const currentMapped = (p.buttonMap && p.buttonMap[String(def.index)]) || def.xbox.split(' ')[0];

      const optionsHtml = XBOX_TARGETS.map(
        (t) => `<option value="${t.code}" ${t.code === currentMapped ? 'selected' : ''}>${t.label}</option>`
      ).join('');

      row.innerHTML = `
        <div class="map-phys">${def.ps}</div>
        <div class="map-controls">
          <select class="select-compact" data-map-idx="${def.index}">${optionsHtml}</select>
          <button class="btn btn-outline btn-sm" data-listen-idx="${def.index}" title="Aperte um botão físico para descobrir qual é">
            ${state.listeningTargetIndex === def.index ? 'Aperte...' : '🎯'}
          </button>
        </div>
      `;

      row.querySelector('select').addEventListener('change', (e) => {
        p.buttonMap[String(def.index)] = e.target.value;
      });

      row.querySelector('button').addEventListener('click', () => {
        state.listeningTargetIndex =
          state.listeningTargetIndex === def.index ? null : def.index;
        renderButtonRemapGrid();
      });

      container.appendChild(row);
    });
  }

  // Grade de Diagnóstico na Aba de Testes
  function renderDiagnosticGrid() {
    const grid = document.getElementById('diagnosticButtonsGrid');
    grid.innerHTML = '';
    BUTTON_DEFINITIONS.forEach((def) => {
      const box = document.createElement('div');
      box.className = 'diag-btn-box';
      box.id = `diagBtn_${def.index}`;
      box.innerHTML = `
        <span class="b-title">${def.ps}</span>
        <span class="b-sub" id="diagVal_${def.index}">Saída: ${def.xbox.split(' ')[0]} • 0%</span>
      `;
      grid.appendChild(box);
    });
  }

  // Simulador Interativo (Mouse no SVG + Teclado)
  function setupVirtualSimulator() {
    const toggle = document.getElementById('virtualSimToggle');
    const toolbar = document.getElementById('simToolbar');

    toggle.addEventListener('change', () => {
      state.virtualMode = toggle.checked;
      toolbar.classList.toggle('hidden', !state.virtualMode);
      refreshGamepadList();
      if (state.virtualMode) {
        showToast('Modo Controle Simulado ativado! Teste botões, analógicos e vibração.');
      }
    });

    // Clique / Toque nos botões do SVG
    document.querySelectorAll('.svg-interactive').forEach((el) => {
      const idx = Number(el.dataset.simBtn);
      const press = (e) => {
        e.preventDefault();
        if (!state.virtualMode) {
          toggle.checked = true;
          state.virtualMode = true;
          toolbar.classList.remove('hidden');
          refreshGamepadList();
        }
        state.virtualGamepad.buttons[idx] = 1.0;
      };
      const release = () => {
        state.virtualGamepad.buttons[idx] = 0.0;
      };
      el.addEventListener('mousedown', press);
      el.addEventListener('mouseup', release);
      el.addEventListener('mouseleave', release);
      el.addEventListener('touchstart', press, { passive: false });
      el.addEventListener('touchend', release);
    });

    // Teclado para mover analógicos e testar botões no Simulador
    window.addEventListener('keydown', (e) => {
      if (!state.virtualMode) return;
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      state.keysDown.add(e.code);
      syncKeyboardToVirtualGamepad();
    });

    window.addEventListener('keyup', (e) => {
      if (!state.virtualMode) return;
      state.keysDown.delete(e.code);
      syncKeyboardToVirtualGamepad();
    });

    document.getElementById('clearStickTrailBtn').addEventListener('click', () => {
      state.stickTrailLeft = [];
      state.stickTrailRight = [];
    });
  }

  function syncKeyboardToVirtualGamepad() {
    const k = state.keysDown;
    state.virtualGamepad.axes[0] = (k.has('KeyD') ? 1 : 0) - (k.has('KeyA') ? 1 : 0);
    state.virtualGamepad.axes[1] = (k.has('KeyS') ? 1 : 0) - (k.has('KeyW') ? 1 : 0);
    state.virtualGamepad.axes[2] = (k.has('ArrowRight') ? 1 : 0) - (k.has('ArrowLeft') ? 1 : 0);
    state.virtualGamepad.axes[3] = (k.has('ArrowDown') ? 1 : 0) - (k.has('ArrowUp') ? 1 : 0);

    state.virtualGamepad.buttons[0] = k.has('Space') ? 1 : 0;
    state.virtualGamepad.buttons[1] = k.has('ShiftLeft') || k.has('ShiftRight') ? 1 : 0;
    state.virtualGamepad.buttons[6] = k.has('KeyQ') ? 0.85 : 0;
    state.virtualGamepad.buttons[7] = k.has('KeyE') ? 0.85 : 0;
  }

  // Lista de Controles Conectados (HTML5 Gamepad API + Simulador)
  function getConnectedGamepads() {
    if (!navigator.getGamepads) return [];
    return Array.from(navigator.getGamepads()).filter(Boolean);
  }

  function refreshGamepadList() {
    const select = document.getElementById('controllerSelect');
    const dot = document.getElementById('statusDot');
    const title = document.getElementById('connTitle');
    const sub = document.getElementById('connSubtitle');
    const vibBanner = document.getElementById('vibrationCapabilityBanner');
    const heroRumble = document.getElementById('statRumbleSupport');

    const pads = getConnectedGamepads();
    select.innerHTML = '';

    if (pads.length > 0) {
      pads.forEach((gp) => {
        const opt = document.createElement('option');
        opt.value = String(gp.index);
        opt.textContent = `🎮 Slot ${gp.index + 1}: ${gp.id}`;
        select.appendChild(opt);
      });
      if (state.selectedGamepadIndex < 0 || !pads.some((p) => p.index === state.selectedGamepadIndex)) {
        state.selectedGamepadIndex = pads[0].index;
      }
      select.value = String(state.selectedGamepadIndex);

      const activeGp = pads.find((p) => p.index === state.selectedGamepadIndex) || pads[0];
      const hasHaptics = Boolean(
        activeGp.vibrationActuator ||
          (activeGp.hapticActuators && activeGp.hapticActuators.length > 0)
      );

      dot.className = 'status-dot connected';
      title.textContent = 'Controle Físico Conectado';
      sub.textContent = activeGp.id.slice(0, 42);
      heroRumble.textContent = hasHaptics ? 'Sim (Dual Motor Ativo)' : 'Via Driver ViGEmBus';
      vibBanner.textContent = hasHaptics
        ? '✅ Controle compatível com vibração direta detectado! Use os botões abaixo para sentir os motores.'
        : 'ℹ️ Controle detectado, mas o navegador atual não expôs o motor háptico diretamente (use o modo Desktop/ViGEmBus para vibração XInput).';
    } else if (state.virtualMode) {
      const opt = document.createElement('option');
      opt.value = 'virtual';
      opt.textContent = '🕹️ Controle Virtual DualShock 4 / Xbox (Modo Simulador Interativo)';
      select.appendChild(opt);

      dot.className = 'status-dot connected';
      title.textContent = 'Simulador Ativo';
      sub.textContent = 'DualShock 4 Virtual pronto para testes';
      heroRumble.textContent = 'Simulado (Visual + Áudio)';
      vibBanner.textContent =
        '🕹️ Modo Controle Simulado ativo: os testes de vibração exibirão animação dos motores e pulso sonoro grave/agudo.';
    } else {
      const opt = document.createElement('option');
      opt.value = '-1';
      opt.textContent = '🔍 Nenhum controle físico detectado (Pressione qualquer botão no controle)';
      select.appendChild(opt);

      dot.className = 'status-dot disconnected';
      title.textContent = 'Aguardando Controle';
      sub.textContent = 'Conecte USB/Bluetooth ou ative o Simulador';
      heroRumble.textContent = 'Aguardando Controle';
      vibBanner.textContent =
        'Conecte um controle com motores de vibração (PS4, PS5, Xbox, Switch Pro) ou ative o Modo Controle Simulado na barra lateral.';
    }
  }

  window.addEventListener('gamepadconnected', (e) => {
    state.selectedGamepadIndex = e.gamepad.index;
    refreshGamepadList();
    showToast(`Controle conectado: ${e.gamepad.id}`);
  });

  window.addEventListener('gamepaddisconnected', () => {
    refreshGamepadList();
    showToast('Controle desconectado.');
  });

  document.getElementById('controllerSelect').addEventListener('change', (e) => {
    const val = e.target.value;
    if (val !== 'virtual') {
      state.selectedGamepadIndex = Number(val);
    }
    refreshGamepadList();
  });

  // Processamento Matemático dos Analógicos (Zona Morta + Sensibilidade)
  function computeStickAxis(rawVal, deadzonePct, sensPct, invert) {
    const dz = Math.max(0, Math.min(0.95, deadzonePct / 100));
    if (Math.abs(rawVal) < dz) return 0;
    const sign = rawVal < 0 ? -1 : 1;
    let norm = ((Math.abs(rawVal) - dz) / (1 - dz)) * (sensPct / 100) * sign;
    if (invert) norm = -norm;
    return Math.max(-1, Math.min(1, norm));
  }

  // Desenho do Radar Circular dos Analógicos
  function drawStickRadar(canvasId, rawX, rawY, outX, outY, deadzonePct, trail) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const radius = w / 2 - 10;

    ctx.clearRect(0, 0, w, h);

    // Grade de referência
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, 8);
    ctx.lineTo(cx, h - 8);
    ctx.moveTo(8, cy);
    ctx.lineTo(w - 8, cy);
    ctx.stroke();

    // Círculo limite externo
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Zona Morta (Deadzone) em destaque
    const dzRadius = (deadzonePct / 100) * radius;
    if (dzRadius > 0) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.14)';
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, dzRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Rastro recente do movimento
    trail.push({ x: outX, y: outY });
    if (trail.length > 35) trail.shift();

    if (trail.length > 1) {
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.38)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      trail.forEach((pt, idx) => {
        const px = cx + pt.x * radius;
        const py = cy + pt.y * radius;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    }

    // Ponto Bruto (Cinza)
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(cx + rawX * radius, cy + rawY * radius, 4, 0, Math.PI * 2);
    ctx.fill();

    // Ponto Adaptado Xbox (Azul Brilhante)
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.arc(cx + outX * radius, cy + outY * radius, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Loop Principal de Leitura em 60 FPS (Botões, Gatilhos, Analógicos)
  function pollGamepadFrame() {
    const p = getActiveProfile();
    const pads = getConnectedGamepads();
    let activePad = null;

    if (pads.length > 0) {
      activePad = pads.find((gp) => gp.index === state.selectedGamepadIndex) || pads[0];
    }

    const rawButtons = new Array(18).fill(0);
    let rawAxes = [0, 0, 0, 0];

    if (activePad) {
      activePad.buttons.forEach((btn, i) => {
        if (i < rawButtons.length) {
          rawButtons[i] = typeof btn === 'object' ? btn.value : btn ? 1 : 0;
        }
      });
      rawAxes = [
        activePad.axes[0] || 0,
        activePad.axes[1] || 0,
        activePad.axes[2] || 0,
        activePad.axes[3] || 0
      ];
    } else if (state.virtualMode) {
      for (let i = 0; i < rawButtons.length; i++) {
        rawButtons[i] = state.virtualGamepad.buttons[i] || 0;
      }
      rawAxes = [...state.virtualGamepad.axes];
    }

    // Modo de captura de botão na tela de Configuração Fácil
    if (state.listeningTargetIndex !== null) {
      const pressedIdx = rawButtons.findIndex((v) => v > 0.6);
      if (pressedIdx >= 0 && pressedIdx < BUTTON_DEFINITIONS.length) {
        const targetXbox = p.buttonMap[String(state.listeningTargetIndex)] || 'A';
        p.buttonMap[String(pressedIdx)] = targetXbox;
        state.listeningTargetIndex = null;
        renderButtonRemapGrid();
        showToast(`Botão físico #${pressedIdx} atribuído para ${targetXbox}!`);
      }
    }

    // Atualizar SVG, Barras de Gatilho e Diagnóstico
    let pressedCount = 0;
    for (let i = 0; i < 18; i++) {
      const val = rawButtons[i] || 0;
      const isPressed = val > 0.12;
      if (isPressed) pressedCount++;

      const svgPart = document.getElementById(`svgBtn${i}`);
      if (svgPart) {
        svgPart.classList.toggle('pressed', isPressed);
      }

      const diagBox = document.getElementById(`diagBtn_${i}`);
      const diagVal = document.getElementById(`diagVal_${i}`);
      if (diagBox && diagVal && p) {
        diagBox.classList.toggle('active', isPressed);
        const mappedName = p.buttonMap[String(i)] || '—';
        diagVal.textContent = `Saída: ${mappedName} • ${Math.round(val * 100)}%`;
      }
    }

    document.getElementById('activeButtonsCounter').textContent = `Botões pressionados: ${pressedCount}`;

    // Gatilhos L2/LT (6) e R2/RT (7) com Zona Morta
    const trigDz = (p?.triggerDeadzone ?? 3) / 100;
    const ltVal = rawButtons[6] > trigDz ? rawButtons[6] : 0;
    const rtVal = rawButtons[7] > trigDz ? rawButtons[7] : 0;
    const ltPct = Math.round(ltVal * 100);
    const rtPct = Math.round(rtVal * 100);

    document.getElementById('valLT').textContent = `${ltPct}%`;
    document.getElementById('barLT').style.width = `${ltPct}%`;
    document.getElementById('valRT').textContent = `${rtPct}%`;
    document.getElementById('barRT').style.width = `${rtPct}%`;

    // Analógicos Esquerdo e Direito
    const dzL = p?.deadzoneLeft ?? 8;
    const dzR = p?.deadzoneRight ?? 8;
    const sensL = p?.sensitivityLeft ?? 100;
    const sensR = p?.sensitivityRight ?? 100;

    let outLX = computeStickAxis(rawAxes[0], dzL, sensL, false);
    let outLY = computeStickAxis(rawAxes[1], dzL, sensL, Boolean(p?.invertYLeft));
    let outRX = computeStickAxis(rawAxes[2], dzR, sensR, false);
    let outRY = computeStickAxis(rawAxes[3], dzR, sensR, Boolean(p?.invertYRight));

    if (p?.swapSticks) {
      [outLX, outLY, outRX, outRY] = [outRX, outRY, outLX, outLY];
    }

    // Mover visualmente as alavancas no SVG
    const leftGroup = document.getElementById('svgStickLeftGroup');
    const rightGroup = document.getElementById('svgStickRightGroup');
    if (leftGroup) {
      leftGroup.setAttribute('transform', `translate(${(outLX * 14).toFixed(1)}, ${(outLY * 14).toFixed(1)})`);
    }
    if (rightGroup) {
      rightGroup.setAttribute('transform', `translate(${(outRX * 14).toFixed(1)}, ${(outRY * 14).toFixed(1)})`);
    }

    // Textos numéricos e diagnóstico de drift
    document.getElementById('rawLX').textContent = rawAxes[0].toFixed(3);
    document.getElementById('rawLY').textContent = rawAxes[1].toFixed(3);
    document.getElementById('outLX').textContent = outLX.toFixed(3);
    document.getElementById('outLY').textContent = outLY.toFixed(3);

    document.getElementById('rawRX').textContent = rawAxes[2].toFixed(3);
    document.getElementById('rawRY').textContent = rawAxes[3].toFixed(3);
    document.getElementById('outRX').textContent = outRX.toFixed(3);
    document.getElementById('outRY').textContent = outRY.toFixed(3);

    const restNoiseL = Math.hypot(rawAxes[0], rawAxes[1]);
    const driftL = document.getElementById('driftStatusL');
    if (restNoiseL > 0.02 && outLX === 0 && outLY === 0) {
      driftL.textContent = 'Filtrado pela Zona Morta';
      driftL.className = 'warn-txt';
    } else {
      driftL.textContent = 'Estável (Sem Drift)';
      driftL.className = 'ok-txt';
    }

    const restNoiseR = Math.hypot(rawAxes[2], rawAxes[3]);
    const driftR = document.getElementById('driftStatusR');
    if (restNoiseR > 0.02 && outRX === 0 && outRY === 0) {
      driftR.textContent = 'Filtrado pela Zona Morta';
      driftR.className = 'warn-txt';
    } else {
      driftR.textContent = 'Estável (Sem Drift)';
      driftR.className = 'ok-txt';
    }

    drawStickRadar('canvasLeftStick', rawAxes[0], rawAxes[1], outLX, outLY, dzL, state.stickTrailLeft);
    drawStickRadar('canvasRightStick', rawAxes[2], rawAxes[3], outRX, outRY, dzR, state.stickTrailRight);

    requestAnimationFrame(pollGamepadFrame);
  }

  // =========================================================================
  // MENU DE TESTES DE VIBRAÇÃO (Dual-Motor Haptics + Efeitos Reais de Jogos)
  // =========================================================================
  function playSimulatedMotorBuzz(strongMag, weakMag, durationMs) {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!state.audioCtx) state.audioCtx = new AudioContextClass();
      const ctx = state.audioCtx;
      if (ctx.state === 'suspended') ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = 55 + weakMag * 95;
      gain.gain.value = Math.min(0.08, (strongMag * 0.6 + weakMag * 0.4) * 0.07);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + Math.min(durationMs, 1500) / 1000);
    } catch (_) {
      // Áudio opcional
    }
  }

  async function triggerVibration(leftPct, rightPct, durationMs) {
    clearTimeout(state.activeRumbleTimer);

    const strongMagnitude = Math.max(0, Math.min(1, leftPct / 100));
    const weakMagnitude = Math.max(0, Math.min(1, rightPct / 100));

    // Atualizar animação visual dos motores
    const box = document.getElementById('motorsVisualizerBox');
    const wheelL = document.getElementById('wheelLeft');
    const wheelR = document.getElementById('wheelRight');
    document.getElementById('liveMotorLeft').textContent = `${Math.round(strongMagnitude * 100)}%`;
    document.getElementById('liveMotorRight').textContent = `${Math.round(weakMagnitude * 100)}%`;

    if (strongMagnitude > 0 || weakMagnitude > 0) {
      box.classList.add('shaking');
      wheelL.classList.toggle('spinning', strongMagnitude > 0);
      wheelR.classList.toggle('spinning', weakMagnitude > 0);
    }

    // Vibrar o controle físico conectado (HTML5 Gamepad Haptics API)
    const pads = getConnectedGamepads();
    const gp = pads.find((p) => p.index === state.selectedGamepadIndex) || pads[0];
    let vibratedHardware = false;

    if (gp && gp.vibrationActuator && typeof gp.vibrationActuator.playEffect === 'function') {
      try {
        gp.vibrationActuator.playEffect('dual-rumble', {
          startDelay: 0,
          duration: durationMs,
          strongMagnitude,
          weakMagnitude
        });
        vibratedHardware = true;
      } catch (_) {}
    } else if (gp && gp.hapticActuators && gp.hapticActuators[0]?.pulse) {
      try {
        gp.hapticActuators[0].pulse(Math.max(strongMagnitude, weakMagnitude), durationMs);
        vibratedHardware = true;
      } catch (_) {}
    }

    if (!vibratedHardware && state.virtualMode) {
      playSimulatedMotorBuzz(strongMagnitude, weakMagnitude, durationMs);
    }

    state.activeRumbleTimer = setTimeout(() => {
      stopVibrationVisuals();
    }, durationMs);
  }

  function stopVibrationVisuals() {
    document.getElementById('motorsVisualizerBox').classList.remove('shaking');
    document.getElementById('wheelLeft').classList.remove('spinning');
    document.getElementById('wheelRight').classList.remove('spinning');
    document.getElementById('liveMotorLeft').textContent = '0%';
    document.getElementById('liveMotorRight').textContent = '0%';
  }

  function stopAllVibration() {
    clearTimeout(state.activeRumbleTimer);
    stopVibrationVisuals();
    const pads = getConnectedGamepads();
    const gp = pads.find((p) => p.index === state.selectedGamepadIndex) || pads[0];
    if (gp && gp.vibrationActuator && typeof gp.vibrationActuator.reset === 'function') {
      gp.vibrationActuator.reset().catch(() => {});
    }
  }

  function setupVibrationTester() {
    const leftIn = document.getElementById('vibLeftMotor');
    const rightIn = document.getElementById('vibRightMotor');
    const durIn = document.getElementById('vibDuration');

    leftIn.addEventListener('input', () => {
      document.getElementById('valVibLeft').textContent = `${leftIn.value}%`;
    });
    rightIn.addEventListener('input', () => {
      document.getElementById('valVibRight').textContent = `${rightIn.value}%`;
    });
    durIn.addEventListener('input', () => {
      document.getElementById('valVibDuration').textContent = `${(Number(durIn.value) / 1000).toFixed(1)} s`;
    });

    document.getElementById('btnTestLeftMotor').addEventListener('click', () => {
      triggerVibration(Number(leftIn.value), 0, Number(durIn.value));
    });

    document.getElementById('btnTestRightMotor').addEventListener('click', () => {
      triggerVibration(0, Number(rightIn.value), Number(durIn.value));
    });

    document.getElementById('btnTestBothMotors').addEventListener('click', () => {
      triggerVibration(Number(leftIn.value), Number(rightIn.value), Number(durIn.value));
    });

    document.getElementById('stopVibrationBtn').addEventListener('click', () => {
      stopAllVibration();
      showToast('Vibração interrompida.');
    });

    // Padrões pré-programados de jogos
    document.querySelectorAll('.pattern-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pattern = btn.dataset.pattern;
        stopAllVibration();

        if (pattern === 'explosion') {
          triggerVibration(100, 100, 450);
          setTimeout(() => triggerVibration(65, 30, 500), 470);
          setTimeout(() => triggerVibration(25, 10, 450), 990);
        } else if (pattern === 'engine') {
          triggerVibration(25, 35, 350);
          setTimeout(() => triggerVibration(50, 65, 350), 360);
          setTimeout(() => triggerVibration(80, 95, 500), 720);
        } else if (pattern === 'heartbeat') {
          triggerVibration(90, 20, 160);
          setTimeout(() => triggerVibration(65, 15, 160), 240);
          setTimeout(() => triggerVibration(90, 20, 160), 880);
          setTimeout(() => triggerVibration(65, 15, 160), 1120);
        } else if (pattern === 'damage') {
          triggerVibration(100, 80, 220);
          setTimeout(() => triggerVibration(100, 90, 260), 320);
        }
      });
    });
  }

  // Inicialização Geral
  document.addEventListener('DOMContentLoaded', async () => {
    setupNavigation();
    bindConfigControls();
    setupVirtualSimulator();
    setupVibrationTester();
    await loadInitialData();
    refreshGamepadList();
    requestAnimationFrame(pollGamepadFrame);
  });
})();
