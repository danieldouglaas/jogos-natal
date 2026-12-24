(function () {
  'use strict';

  window.JogosNatal = window.JogosNatal || {};

  var STORAGE_KEY = 'jogos_natal_mimica_state_v1';

  var MIMICA_TYPES = [
    { key: 'objeto', label: 'Objeto', icon: '🎁', colorClass: 'mt-obj' },
    { key: 'profissao', label: 'Profissão', icon: '👩‍⚕️', colorClass: 'mt-pro' },
    { key: 'acao', label: 'Ação', icon: '🤸', colorClass: 'mt-aca' },
    { key: 'lugar', label: 'Lugar', icon: '📍', colorClass: 'mt-lug' }
  ];

  // 36 cartinhas completas (cada uma com 4 desafios: Objeto, Profissão, Ação e Lugar)
  var MIMICA_CARDS = [
    { id: 1, objeto: 'Guarda-chuva', profissao: 'Bombeiro', acao: 'Escovar os dentes', lugar: 'Praia' },
    { id: 2, objeto: 'Liquidificador', profissao: 'Dentista', acao: 'Dirigir um carro', lugar: 'Cinema' },
    { id: 3, objeto: 'Escova de cabelo', profissao: 'Cozinheiro', acao: 'Fritar um ovo', lugar: 'Hospital' },
    { id: 4, objeto: 'Controle remoto', profissao: 'Professor', acao: 'Tirar uma selfie', lugar: 'Igreja' },
    { id: 5, objeto: 'Violão', profissao: 'Padeiro', acao: 'Pular corda', lugar: 'Supermercado' },
    { id: 6, objeto: 'Panela de pressão', profissao: 'Cabeleireiro', acao: 'Dormir no sofá', lugar: 'Aeroporto' },
    { id: 7, objeto: 'Vassoura', profissao: 'Fotógrafo', acao: 'Abrir um presente', lugar: 'Escola' },
    { id: 8, objeto: 'Óculos de sol', profissao: 'Médico', acao: 'Comer macarrão', lugar: 'Restaurante' },
    { id: 9, objeto: 'Secador de cabelo', profissao: 'Pintor', acao: 'Nadar na piscina', lugar: 'Zoológico' },
    { id: 10, objeto: 'Batedeira', profissao: 'Garçom', acao: 'Tocar bateria', lugar: 'Farmácia' },
    { id: 11, objeto: 'Despertador', profissao: 'Motorista', acao: 'Chutar uma bola', lugar: 'Padaria' },
    { id: 12, objeto: 'Ferro de passar', profissao: 'Veterinário', acao: 'Passear com cachorro', lugar: 'Fazenda' },
    { id: 13, objeto: 'Espelho', profissao: 'Policial', acao: 'Trocar uma fralda', lugar: 'Salão de beleza' },
    { id: 14, objeto: 'Bicicleta', profissao: 'Costureira', acao: 'Pescar no rio', lugar: 'Biblioteca' },
    { id: 15, objeto: 'Máquina fotográfica', profissao: 'Jardineiro', acao: 'Subir escada', lugar: 'Estádio de futebol' },
    { id: 16, objeto: 'Travesseiro', profissao: 'Mecânico', acao: 'Lavar a louça', lugar: 'Academia' },
    { id: 17, objeto: 'Saca-rolhas', profissao: 'Cantor', acao: 'Assoprar velas', lugar: 'Parque de diversões' },
    { id: 18, objeto: 'Árvore de Natal', profissao: 'Astronauta', acao: 'Fazer cafuné', lugar: 'Posto de gasolina' },
    { id: 19, objeto: 'Tesoura', profissao: 'Carteiro', acao: 'Andar de patins', lugar: 'Shopping' },
    { id: 20, objeto: 'Abajur', profissao: 'Piloto de avião', acao: 'Passar batom', lugar: 'Cachoeira' },
    { id: 21, objeto: 'Panetone', profissao: 'Advogado', acao: 'Amarrar o sapato', lugar: 'Montanha-russa' },
    { id: 22, objeto: 'Chuveiro', profissao: 'Palhaço', acao: 'Tomar remédio ruim', lugar: 'Banco' },
    { id: 23, objeto: 'Ventilador', profissao: 'Pedreiro', acao: 'Chupar limão azedo', lugar: 'Elevador' },
    { id: 24, objeto: 'Relógio de pulso', profissao: 'Baleiro / Pipoqueiro', acao: 'Derrubar o sorvete', lugar: 'Rodoviária' },
    { id: 25, objeto: 'Cadeira de balanço', profissao: 'Enfermeira', acao: 'Fazer bolha de sabão', lugar: 'Piscina' },
    { id: 26, objeto: 'Garrafa térmica', profissao: 'Jornalista', acao: 'Tocar piano', lugar: 'Deserto' },
    { id: 27, objeto: 'Caneca', profissao: 'Mágico', acao: 'Trocar um pneu', lugar: 'Floresta' },
    { id: 28, objeto: 'Mala de viagem', profissao: 'Agricultor', acao: 'Tomar susto', lugar: 'Museu' },
    { id: 29, objeto: 'Binóculo', profissao: 'Bailarina', acao: 'Espremer laranja', lugar: 'Teatro' },
    { id: 30, objeto: 'Fone de ouvido', profissao: 'Eletricista', acao: 'Jogar tênis', lugar: 'Hotel' },
    { id: 31, objeto: 'Chave de fenda', profissao: 'Atleta', acao: 'Atravessar na chuva', lugar: 'Feira livre' },
    { id: 32, objeto: 'Rede de dormir', profissao: 'Barbeiro', acao: 'Empinar pipa', lugar: 'Circo' },
    { id: 33, objeto: 'Calculadora', profissao: 'Arquiteto', acao: 'Enrolar brigadeiro', lugar: 'Navio' },
    { id: 34, objeto: 'Bandeja', profissao: 'Motorista de ônibus', acao: 'Fazer careta', lugar: 'Montanha nevada' },
    { id: 35, objeto: 'Sino de Natal', profissao: 'Bombeiro hidráulico', acao: 'Carregar bebê no colo', lugar: 'Varanda' },
    { id: 36, objeto: 'Colher de pau', profissao: 'Chef de cozinha', acao: 'Pisar no cocô', lugar: 'Cozinha da vovó' }
  ];

  var rootEl = null;
  var timerInterval = null;
  var lastTickAt = null;
  var lastBeepSec = null;
  var cardsModalOpen = false;
  var printCount = 24;
  var copyFeedback = '';

  var state = loadState();

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function pad2(n) {
    var num = parseInt(n, 10) || 0;
    return num < 10 ? '0' + num : String(num);
  }

  function formatTime(sec) {
    if (sec === null || sec === undefined || isNaN(sec)) return '—';
    var val = Math.max(0, Number(sec));
    if (val < 60) {
      return val.toFixed(1).replace('.', ',') + 's';
    }
    var m = Math.floor(val / 60);
    var rem = (val - m * 60).toFixed(1).replace('.', ',');
    return m + 'm ' + rem + 's';
  }

  function emptyHitsMap() {
    return { objeto: null, profissao: null, acao: null, lugar: null };
  }

  function defaultState() {
    return {
      phase: 'setup', // 'setup' | 'playing' | 'roundEnd' | 'finalIntro' | 'finalPlaying' | 'podium'
      pairs: [], // { id, name, mode, score, totalTime, played, finalScore, finalTime }
      totalRounds: 1,
      turnSeconds: 90,
      // Active turn state
      currentRound: 1,
      turnIndex: 0,
      finalistIds: [],
      finalTurnIndex: 0,
      elapsedMs: 0,
      timerRunning: false,
      turnHitsMap: emptyHitsMap(), // { objeto: 12.4 | null, ... }
      turnEnded: false, // true when 4/4 completed or timeout
      nextRemoteCardIdx: 0
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          var def = defaultState();
          var merged = Object.assign({}, def, parsed);
          if (!Array.isArray(merged.pairs)) merged.pairs = [];
          if (!Array.isArray(merged.finalistIds)) merged.finalistIds = [];
          if (!merged.turnHitsMap || typeof merged.turnHitsMap !== 'object') {
            merged.turnHitsMap = emptyHitsMap();
          }
          merged.timerRunning = false;
          return merged;
        }
      }
    } catch (e) {
      // ignore
    }
    return defaultState();
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // ignore
    }
  }

  function hasSavedProgress() {
    return (
      state.phase === 'playing' ||
      state.phase === 'roundEnd' ||
      state.phase === 'finalIntro' ||
      state.phase === 'finalPlaying' ||
      (state.phase === 'podium' && state.pairs.length > 0)
    );
  }

  function getActivePair() {
    if (state.phase === 'finalPlaying') {
      return getPairById(state.finalistIds[state.finalTurnIndex]);
    }
    return state.pairs[state.turnIndex] || null;
  }

  function getPairById(id) {
    for (var i = 0; i < state.pairs.length; i++) {
      if (state.pairs[i].id === id) return state.pairs[i];
    }
    return null;
  }

  function getTurnHitsCount() {
    var count = 0;
    for (var i = 0; i < MIMICA_TYPES.length; i++) {
      var k = MIMICA_TYPES[i].key;
      if (state.turnHitsMap[k] !== null && state.turnHitsMap[k] !== undefined) count++;
    }
    return count;
  }

  function getTurnLastHitTime() {
    var maxT = null;
    for (var i = 0; i < MIMICA_TYPES.length; i++) {
      var val = state.turnHitsMap[MIMICA_TYPES[i].key];
      if (val !== null && val !== undefined) {
        if (maxT === null || val > maxT) maxT = val;
      }
    }
    return maxT;
  }

  function getRemainingSec() {
    return Math.max(0, state.turnSeconds - state.elapsedMs / 1000);
  }

  function stopTimer() {
    if (timerInterval !== null) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    lastTickAt = null;
    state.timerRunning = false;
  }

  function startTimer() {
    if ((state.phase !== 'playing' && state.phase !== 'finalPlaying') || state.timerRunning || state.turnEnded) {
      return;
    }
    if (state.elapsedMs >= state.turnSeconds * 1000) {
      state.elapsedMs = 0;
    }
    state.timerRunning = true;
    lastTickAt = Date.now();
    lastBeepSec = null;
    updateTimerDom();
    updateTimerButtonsDom();

    timerInterval = setInterval(function () {
      if ((state.phase !== 'playing' && state.phase !== 'finalPlaying') || !state.timerRunning) {
        stopTimer();
        return;
      }
      var now = Date.now();
      state.elapsedMs = Math.min(state.turnSeconds * 1000, state.elapsedMs + (now - lastTickAt));
      lastTickAt = now;
      updateTimerDom();

      var rem = getRemainingSec();
      var ceilRem = Math.ceil(rem);
      if (ceilRem > 0 && ceilRem <= 5 && ceilRem !== lastBeepSec) {
        lastBeepSec = ceilRem;
        if (window.JogosNatal.Audio && window.JogosNatal.Audio.playTick) {
          window.JogosNatal.Audio.playTick((5 - ceilRem) / 5);
        }
      }

      if (state.elapsedMs >= state.turnSeconds * 1000) {
        stopTimer();
        state.turnEnded = true;
        if (window.JogosNatal.Audio) {
          window.JogosNatal.Audio.playWrong();
          window.JogosNatal.Audio.speak('Tempo esgotado!');
        }
        saveState();
        render();
      }
    }, 100);
  }

  function pauseTimer() {
    if (state.timerRunning && lastTickAt !== null) {
      state.elapsedMs = Math.min(state.turnSeconds * 1000, state.elapsedMs + (Date.now() - lastTickAt));
    }
    stopTimer();
    updateTimerDom();
    updateTimerButtonsDom();
  }

  function resetTurn() {
    stopTimer();
    state.elapsedMs = 0;
    state.turnHitsMap = emptyHitsMap();
    state.turnEnded = false;
    lastBeepSec = null;
    saveState();
    render();
  }

  function toggleTypeHit(typeKey) {
    if (state.phase !== 'playing' && state.phase !== 'finalPlaying') return;
    if (!state.turnHitsMap) state.turnHitsMap = emptyHitsMap();

    var alreadyHit = state.turnHitsMap[typeKey] !== null && state.turnHitsMap[typeKey] !== undefined;
    if (alreadyHit) {
      state.turnHitsMap[typeKey] = null;
      if (getTurnHitsCount() < 4 && getRemainingSec() > 0) {
        state.turnEnded = false;
      }
      saveState();
      render();
      return;
    }

    // Update elapsedMs accurately before recording timestamp
    if (state.timerRunning && lastTickAt !== null) {
      state.elapsedMs = Math.min(state.turnSeconds * 1000, state.elapsedMs + (Date.now() - lastTickAt));
      lastTickAt = Date.now();
    }
    var timestampSec = Math.max(0.1, Math.round((state.elapsedMs / 1000) * 10) / 10);
    state.turnHitsMap[typeKey] = timestampSec;

    if (getTurnHitsCount() >= 4) {
      stopTimer();
      state.turnEnded = true;
      if (window.JogosNatal.Audio) window.JogosNatal.Audio.playFanfare();
      if (window.JogosNatal.Confetti) window.JogosNatal.Confetti.launch(2800);
    } else {
      if (window.JogosNatal.Audio) window.JogosNatal.Audio.playCorrect();
    }

    saveState();
    render();
  }

  function markNextAvailableHit() {
    for (var i = 0; i < MIMICA_TYPES.length; i++) {
      var k = MIMICA_TYPES[i].key;
      if (state.turnHitsMap[k] === null || state.turnHitsMap[k] === undefined) {
        toggleTypeHit(k);
        return;
      }
    }
  }

  function commitCurrentTurn() {
    var pair = getActivePair();
    if (!pair) return;
    var hits = getTurnHitsCount();
    var lastTime = getTurnLastHitTime();
    var recordedTime = hits > 0 ? lastTime : state.turnSeconds;

    if (state.phase === 'finalPlaying') {
      pair.finalScore = hits;
      pair.finalTime = recordedTime;
    } else {
      pair.played = (pair.played || 0) + 1;
      pair.score = (pair.score || 0) + hits;
      pair.totalTime = (pair.totalTime || 0) + recordedTime;
    }
  }

  function updateTimerDom() {
    var numEl = document.getElementById('mimicaTimerNum');
    var barEl = document.getElementById('mimicaTimerBar');
    var wrapEl = document.getElementById('mimicaTimerWrap');
    var rem = getRemainingSec();
    var hits = getTurnHitsCount();
    if (numEl) {
      if (hits >= 4) {
        numEl.textContent = '⏱ ' + formatTime(getTurnLastHitTime());
      } else {
        numEl.textContent = Math.ceil(rem) + 's';
      }
    }
    var pct = state.turnSeconds > 0 ? Math.max(0, Math.min(100, (rem / state.turnSeconds) * 100)) : 0;
    if (barEl) barEl.style.width = pct + '%';
    if (wrapEl) {
      wrapEl.classList.toggle('is-warn', rem <= 20 && rem > 10 && hits < 4);
      wrapEl.classList.toggle('is-urgent', rem <= 10 && hits < 4);
      wrapEl.classList.toggle('is-done', rem <= 0 && hits < 4);
      wrapEl.classList.toggle('is-hit', hits >= 4);
    }
  }

  function updateTimerButtonsDom() {
    if (!rootEl) return;
    var toggleBtn = rootEl.querySelector('[data-action="toggle-timer"]');
    if (toggleBtn) {
      toggleBtn.textContent = state.timerRunning ? '⏸ Pausar' : (state.elapsedMs > 0 ? '▶ Continuar Tempo' : '▶ Iniciar Tempo');
      toggleBtn.className = 'btn btn-lg ' + (state.timerRunning ? 'btn-gold' : 'btn-green');
    }
  }

  // Ranking: MAIS PONTOS primeiro; empate (2, 3 ou mais duplas!) decidido pelo MENOR tempo!
  function getQualifyingStandings() {
    var list = state.pairs.slice();
    list.sort(function (a, b) {
      var as = a.score || 0;
      var bs = b.score || 0;
      if (bs !== as) return bs - as;
      var ap = a.played || 0;
      var bp = b.played || 0;
      if (ap === 0 && bp === 0) return a.name.localeCompare(b.name, 'pt-BR');
      if (ap === 0) return 1;
      if (bp === 0) return -1;
      var at = a.totalTime || 0;
      var bt = b.totalTime || 0;
      if (at !== bt) return at - bt;
      return a.name.localeCompare(b.name, 'pt-BR');
    });
    return list.map(function (p, idx) {
      return { player: p, rank: idx + 1 };
    });
  }

  function getFinalWinnerStandings() {
    var finalists = state.finalistIds.map(getPairById).filter(Boolean);
    finalists.sort(function (a, b) {
      var as = a.finalScore || 0;
      var bs = b.finalScore || 0;
      if (bs !== as) return bs - as;
      var at = a.finalTime != null ? a.finalTime : 9999;
      var bt = b.finalTime != null ? b.finalTime : 9999;
      if (at !== bt) return at - bt;
      return a.name.localeCompare(b.name, 'pt-BR');
    });
    return finalists;
  }

  function shuffleArray(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function getModeMeta() {
    return { icon: '', label: '', cls: '' };
  }

  function drawPairsFromRoster() {
    var roster = window.JogosNatal.Roster ? window.JogosNatal.Roster.getAll() : [];
    if (roster.length < 2) {
      alert('Adicione pelo menos 2 pessoas na lista geral de Participantes (no Menu Inicial) para sortear as duplas!');
      return;
    }

    var rest = shuffleArray(roster);
    var paired = [];
    var idx = 0;
    while (rest.length >= 2) {
      var p1 = rest.pop();
      var p2 = rest.pop();
      paired.push({
        id: 'm_' + Date.now() + '_' + (idx++),
        name: p1.name + ' & ' + p2.name,
        score: 0,
        totalTime: 0,
        played: 0,
        finalScore: 0,
        finalTime: null
      });
    }

    if (rest.length === 1 && paired.length > 0) {
      var extra = rest.pop();
      var last = paired[paired.length - 1];
      last.name = last.name + ' & ' + extra.name;
    }

    state.pairs = shuffleArray(paired);
    saveState();
    if (window.JogosNatal.Audio) window.JogosNatal.Audio.playSelect();
    render();
  }

  // =========================================================
  // Print Area Builder (6 compact cut-ready cards per A4 page, 2x3)
  // =========================================================
  function printMimicaCards() {
    var printArea = document.getElementById('print-area');
    if (!printArea) return;
    var total = Math.max(1, Math.min(MIMICA_CARDS.length, parseInt(printCount, 10) || 24));
    var selected = MIMICA_CARDS.slice(0, total);
    var html = '';

    for (var i = 0; i < selected.length; i += 6) {
      html += '<div class="print-mimica-page">';
      html += '<div class="print-mimica-grid print-mimica-grid-6">';
      for (var k = 0; k < 6 && i + k < selected.length; k++) {
        var c = selected[i + k];
        html += '<div class="print-mimica-card pm-card-sm">';
        html += '  <div class="pm-header">';
        html += '    <span class="pm-kicker">Mímica em Dupla • Natal</span>';
        html += '    <span class="pm-num">#' + pad2(c.id) + '</span>';
        html += '  </div>';
        html += '  <div class="pm-sub">Faça as 4 opções no tempo limite! (1 pt cada)</div>';
        html += '  <div class="pm-rows">';
        html += '    <div class="pm-row pm-obj"><span class="pm-label">🎁 OBJETO</span><strong>' + escapeHtml(c.objeto) + '</strong></div>';
        html += '    <div class="pm-row pm-pro"><span class="pm-label">👩‍⚕️ PROFISSÃO</span><strong>' + escapeHtml(c.profissao) + '</strong></div>';
        html += '    <div class="pm-row pm-aca"><span class="pm-label">🤸 AÇÃO</span><strong>' + escapeHtml(c.acao) + '</strong></div>';
        html += '    <div class="pm-row pm-lug"><span class="pm-label">📍 LUGAR</span><strong>' + escapeHtml(c.lugar) + '</strong></div>';
        html += '  </div>';
        html += '  <div class="pm-foot">Empate em pontos? Avança quem acertou em menos tempo!</div>';
        html += '</div>';
      }
      html += '</div></div>';
    }

    printArea.innerHTML = html;
    setTimeout(function () {
      window.print();
    }, 120);
  }

  function copyNextRemoteCard() {
    var idx = state.nextRemoteCardIdx % MIMICA_CARDS.length;
    var c = MIMICA_CARDS[idx];
    state.nextRemoteCardIdx = (idx + 1) % MIMICA_CARDS.length;
    saveState();

    var text = [
      '🎭 MÍMICA EM DUPLA — Cartinha #' + pad2(c.id),
      'Faça as 4 opções no tempo limite (1 ponto cada, não conte para ninguém!):',
      '• Objeto: ' + c.objeto,
      '• Profissão: ' + c.profissao,
      '• Ação: ' + c.acao,
      '• Lugar: ' + c.lugar
    ].join('\n');

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        copyFeedback = 'Cartinha #' + pad2(c.id) + ' copiada! Cole no WhatsApp ou chat privado.';
        render();
      }).catch(function () {
        fallbackCopy(text, c.id);
      });
    } else {
      fallbackCopy(text, c.id);
    }
  }

  function fallbackCopy(text, cardId) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      copyFeedback = 'Cartinha #' + pad2(cardId) + ' copiada! Cole no WhatsApp ou chat privado.';
    } catch (e) {
      copyFeedback = 'Não foi possível copiar automaticamente neste navegador.';
    }
    render();
  }

  // =========================================================
  // Actions
  // =========================================================
  function addPair(name, mode) {
    var clean = String(name || '').trim();
    if (!clean) return;
    var validMode = mode === 'remota' || mode === 'mista' ? mode : 'presencial';
    state.pairs.push({
      id: 'm_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
      name: clean.slice(0, 48),
      mode: validMode,
      score: 0,
      totalTime: 0,
      played: 0,
      finalScore: 0,
      finalTime: null
    });
    saveState();
    render();
  }

  function addSamplePairs() {
    var samples = [
      { name: 'Vovó Maria & Tio Carlos', mode: 'mista' },
      { name: 'Vovô João & Tia Ana', mode: 'mista' },
      { name: 'Pedro & Bia', mode: 'presencial' },
      { name: 'Lucas & Júlia', mode: 'remota' }
    ];
    for (var i = 0; i < samples.length; i++) {
      state.pairs.push({
        id: 'm_' + Date.now() + '_' + i + '_' + Math.floor(Math.random() * 1000),
        name: samples[i].name,
        mode: samples[i].mode,
        score: 0,
        totalTime: 0,
        played: 0,
        finalScore: 0,
        finalTime: null
      });
    }
    saveState();
    render();
  }

  function removePair(id) {
    state.pairs = state.pairs.filter(function (p) { return p.id !== id; });
    saveState();
    render();
  }

  function movePair(index, delta) {
    var target = index + delta;
    if (target < 0 || target >= state.pairs.length) return;
    var tmp = state.pairs[index];
    state.pairs[index] = state.pairs[target];
    state.pairs[target] = tmp;
    saveState();
    render();
  }

  function shufflePairs() {
    state.pairs = shuffleArray(state.pairs);
    saveState();
    render();
  }

  function startGame() {
    if (state.pairs.length < 1) return;
    stopTimer();
    for (var i = 0; i < state.pairs.length; i++) {
      state.pairs[i].score = 0;
      state.pairs[i].totalTime = 0;
      state.pairs[i].played = 0;
      state.pairs[i].finalScore = 0;
      state.pairs[i].finalTime = null;
    }
    state.phase = 'playing';
    state.currentRound = 1;
    state.turnIndex = 0;
    state.finalistIds = [];
    state.finalTurnIndex = 0;
    state.elapsedMs = 0;
    state.turnHitsMap = emptyHitsMap();
    state.turnEnded = false;
    copyFeedback = '';
    saveState();
    render();
  }

  function nextTurn() {
    stopTimer();
    commitCurrentTurn();
    copyFeedback = '';

    if (state.phase === 'finalPlaying') {
      if (state.finalTurnIndex + 1 < state.finalistIds.length) {
        state.finalTurnIndex += 1;
        state.elapsedMs = 0;
        state.turnHitsMap = emptyHitsMap();
        state.turnEnded = false;
        saveState();
        render();
        return;
      }
      state.phase = 'podium';
      saveState();
      render();
      setTimeout(function () {
        if (window.JogosNatal.Audio) window.JogosNatal.Audio.playFanfare();
        if (window.JogosNatal.Confetti) window.JogosNatal.Confetti.launch(4600);
      }, 120);
      return;
    }

    if (state.turnIndex + 1 < state.pairs.length) {
      state.turnIndex += 1;
      state.elapsedMs = 0;
      state.turnHitsMap = emptyHitsMap();
      state.turnEnded = false;
      saveState();
      render();
      return;
    }

    if (state.currentRound < state.totalRounds) {
      state.phase = 'roundEnd';
      saveState();
      render();
    } else if (state.pairs.length >= 2) {
      var top2 = getQualifyingStandings().slice(0, 2);
      state.finalistIds = top2.map(function (e) { return e.player.id; });
      state.phase = 'finalIntro';
      saveState();
      render();
      setTimeout(function () {
        if (window.JogosNatal.Audio) window.JogosNatal.Audio.playFanfare();
      }, 100);
    } else {
      state.finalistIds = state.pairs.map(function (p) { return p.id; });
      state.phase = 'podium';
      saveState();
      render();
    }
  }

  function startNextRound() {
    stopTimer();
    state.currentRound += 1;
    state.phase = 'playing';
    state.turnIndex = 0;
    state.elapsedMs = 0;
    state.turnHitsMap = emptyHitsMap();
    state.turnEnded = false;
    copyFeedback = '';
    saveState();
    render();
  }

  function startFinal() {
    stopTimer();
    for (var i = 0; i < state.finalistIds.length; i++) {
      var p = getPairById(state.finalistIds[i]);
      if (p) {
        p.finalScore = 0;
        p.finalTime = null;
      }
    }
    state.phase = 'finalPlaying';
    state.finalTurnIndex = 0;
    state.elapsedMs = 0;
    state.turnHitsMap = emptyHitsMap();
    state.turnEnded = false;
    copyFeedback = '';
    saveState();
    render();
  }

  // =========================================================
  // Render Helpers
  // =========================================================
  function renderStandingsRowsHtml(standings, activeId, showFinal) {
    return standings
      .map(function (entry) {
        var p = entry.player;
        var isCurrent = activeId && p.id === activeId;
        var medal = entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : entry.rank + 'º';
        var mm = getModeMeta(p.mode);
        var sc = showFinal ? (p.finalScore || 0) : (p.score || 0);
        var tm = showFinal ? p.finalTime : ((p.played || 0) > 0 ? p.totalTime : null);
        var tmText = tm !== null && tm !== undefined ? ' • ' + formatTime(tm) : '';
        return [
          '<div class="ranking-row' + (isCurrent ? ' is-turn' : '') + '">',
          '  <span class="rk-pos">' + medal + '</span>',
          '  <span class="rk-name">' + escapeHtml(p.name) + (tmText ? ' <small>' + tmText.replace(/^ • /, '') + '</small>' : '') + '</span>',
          '  <span class="rk-score">' + sc + '</span>',
          '</div>'
        ].join('');
      })
      .join('');
  }

  function renderCardsModalHtml() {
    return [
      '<div class="modal-backdrop" data-modal-backdrop="1">',
      '  <div class="modal-panel modal-md" role="dialog" aria-modal="true" aria-labelledby="mimicaCardsTitle">',
      '    <div class="modal-header">',
      '      <div>',
      '        <h2 id="mimicaCardsTitle">Cartinhas de Mímica para Imprimir</h2>',
      '        <p class="modal-subtitle">Cada cartinha traz 4 desafios: <strong>Objeto</strong>, <strong>Profissão</strong>, <strong>Ação</strong> e <strong>Lugar</strong>.</p>',
      '      </div>',
      '      <button type="button" class="modal-close" data-action="close-cards">✕</button>',
      '    </div>',
      '    <div class="modal-body">',
      '      <div class="cards-config-grid">',
      '        <label class="field field-full">',
      '          <span>Quantas cartinhas imprimir? (6 por folha A4)</span>',
      '          <div class="mode-pills">',
      [12, 18, 24, 36].map(function (n) {
        return '<button type="button" class="mode-pill' + (printCount === n ? ' is-active' : '') + '" data-action="set-print-count" data-count="' + n + '">' + n + ' cartinhas (' + (n / 6) + ' pág. A4)</button>';
      }).join(''),
      '          </div>',
      '        </label>',
      '      </div>',
      '      <div class="cards-bulk-bar">',
      '        <button type="button" class="btn btn-primary" data-action="print-mimica">🖨️ Imprimir Cartinhas (PDF / A4)</button>',
      '        <span class="cards-bulk-hint">6 cartinhas compactas por folha A4 (2×3) com linha pontilhada</span>',
      '      </div>',
      '      <div class="mimica-remote-box">',
      '        <h3>💻 Para quem está remoto (sem aparecer na TV)</h3>',
      '        <p>O botão abaixo copia a próxima cartinha direto para a área de transferência, <strong>sem mostrar as palavras na tela da TV</strong>. É só colar no WhatsApp ou chat privado!</p>',
      '        <button type="button" class="btn btn-green" data-action="copy-remote">📋 Copiar Próxima Cartinha (#' + pad2((state.nextRemoteCardIdx % MIMICA_CARDS.length) + 1) + ')</button>',
      copyFeedback ? '        <div class="copy-feedback">' + escapeHtml(copyFeedback) + '</div>' : '',
      '      </div>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join('\n');
  }

  function renderSetupHtml() {
    var rosterCount = window.JogosNatal.Roster ? window.JogosNatal.Roster.getAll().length : 0;
    var pairsHtml = '';
    if (state.pairs.length === 0) {
      pairsHtml =
        '<div class="empty-players">' +
        '  <p>Nenhuma dupla formada ainda. Sorteie automaticamente a partir da lista geral ou adicione manualmente.</p>' +
        '  <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">' +
        (rosterCount >= 2 ? '    <button type="button" class="btn btn-sm btn-green" data-action="draw-pairs">🎲 Sortear Duplas (' + rosterCount + ' pessoas)</button>' : '') +
        '    <button type="button" class="btn btn-sm btn-outline" data-action="add-samples">Carregar exemplo (4 duplas)</button>' +
        '  </div>' +
        '</div>';
    } else {
      pairsHtml = state.pairs
        .map(function (p, idx) {
          var mm = getModeMeta(p.mode);
          return [
            '<div class="setup-player-row">',
            '  <span class="sp-order">' + (idx + 1) + 'º</span>',
            '  <span class="sp-name">' + escapeHtml(p.name) + '</span>',
            '  <div class="sp-controls">',
            '    <button type="button" class="icon-btn" data-action="move-up" data-idx="' + idx + '"' + (idx === 0 ? ' disabled' : '') + '>▲</button>',
            '    <button type="button" class="icon-btn" data-action="move-down" data-idx="' + idx + '"' + (idx === state.pairs.length - 1 ? ' disabled' : '') + '>▼</button>',
            '    <button type="button" class="icon-btn icon-btn-del" data-action="remove-pair" data-id="' + escapeHtml(p.id) + '">✕</button>',
            '  </div>',
            '</div>'
          ].join('');
        })
        .join('');
    }

    var roundBtns = [1, 2, 3].map(function (r) {
      return '<button type="button" class="mode-pill' + (state.totalRounds === r ? ' is-active' : '') + '" data-action="set-rounds" data-rounds="' + r + '">' + r + (r === 1 ? ' rodada' : ' rodadas') + '</button>';
    }).join('');

    var timeBtns = [60, 90, 120, 150].map(function (t) {
      return '<button type="button" class="mode-pill' + (state.turnSeconds === t ? ' is-active' : '') + '" data-action="set-time" data-time="' + t + '">' + t + 's</button>';
    }).join('');

    return [
      '<div class="quiz-setup">',
      '  <div class="setup-header">',
      '    <h1>Mímica em Dupla (4 Desafios + Desempate por Tempo)</h1>',
      '    <p>Cada dupla faz as <strong>4 opções da cartinha</strong> (1 ponto cada). Ao acertar todas as 4, o cronômetro para na hora! Em caso de empate em pontos, <strong>avança para a Grande Final quem acertou em menos tempo</strong>.</p>',
      '  </div>',
      '  <div class="setup-grid">',
      '    <section class="card setup-card">',
      '      <div class="card-title-row">',
      '        <h2>1. Duplas Participantes (' + state.pairs.length + ')</h2>',
      '        <div style="display:flex;gap:8px;flex-wrap:wrap;">',
      (rosterCount >= 2 ? '          <button type="button" class="btn btn-sm btn-gold" data-action="draw-pairs">🎲 Sortear Duplas</button>' : ''),
      state.pairs.length >= 2 ? '          <button type="button" class="btn btn-sm btn-outline" data-action="shuffle-pairs">🔀 Embaralhar ordem</button>' : '',
      '        </div>',
      '      </div>',
      '      <div class="add-player-form add-player-simple">',
      '        <div class="roster-add-row">',
      '          <input type="text" id="mimicaPairInput" class="input" maxlength="48" placeholder="Nome da dupla (ex.: Vovó Maria & Tio Carlos)">',
      '          <button type="button" class="btn btn-green" data-action="add-pair">+ Adicionar Dupla</button>',
      '        </div>',
      '      </div>',
      '      <div class="setup-players-list">' + pairsHtml + '</div>',
      '    </section>',
      '    <section class="card setup-card">',
      '      <h2>2. Configurações &amp; Cartinhas</h2>',
      '      <div class="setup-section">',
      '        <label class="field-label">Rodadas classificatórias (antes da Grande Final)</label>',
      '        <div class="mode-pills">' + roundBtns + '</div>',
      '      </div>',
      '      <div class="setup-section">',
      '        <label class="field-label">Tempo limite para fazer as 4 opções</label>',
      '        <div class="mode-pills">' + timeBtns + '</div>',
      '      </div>',
      '      <div class="setup-section mimica-cards-cta">',
      '        <div class="mct-title">🖨️ ' + MIMICA_CARDS.length + ' Cartinhas Prontas (6 por folha A4)</div>',
      '        <p>Imprima em A4 e recorte. Cada cartinha tem Objeto, Profissão, Ação e Lugar.</p>',
      '        <button type="button" class="btn btn-outline" data-action="open-cards">Abrir Cartinhas / Imprimir / Remoto</button>',
      '      </div>',
      '    </section>',
      '  </div>',
      '  <div class="setup-start-bar">',
      '    <button type="button" class="btn btn-primary btn-xl" data-action="start-game"' + (state.pairs.length < 1 ? ' disabled' : '') + '>▶ Começar Classificatória!</button>',
      '  </div>',
      '</div>',
      cardsModalOpen ? renderCardsModalHtml() : ''
    ].join('\n');
  }

  function renderPlayingHtml() {
    var isFinal = state.phase === 'finalPlaying';
    var pair = getActivePair();
    if (!pair) {
      return '<div class="card"><p>Erro ao carregar a dupla atual.</p><button type="button" class="btn btn-primary" data-action="back-setup">Voltar</button></div>';
    }
    var mm = getModeMeta(pair.mode);
    var standings = isFinal
      ? state.finalistIds.map(getPairById).filter(Boolean).sort(function (a, b) {
          if ((b.finalScore || 0) !== (a.finalScore || 0)) return (b.finalScore || 0) - (a.finalScore || 0);
          return (a.finalTime != null ? a.finalTime : 9999) - (b.finalTime != null ? b.finalTime : 9999);
        }).map(function (p, i) { return { player: p, rank: i + 1 }; })
      : getQualifyingStandings();

    var rem = getRemainingSec();
    var pct = state.turnSeconds > 0 ? Math.max(0, Math.min(100, (rem / state.turnSeconds) * 100)) : 0;
    var hitsCount = getTurnHitsCount();
    var lastHitT = getTurnLastHitTime();
    var completedAll = hitsCount >= 4;

    var topBadge = isFinal
      ? '⚡ GRANDE FINAL • Finalista ' + (state.finalTurnIndex + 1) + ' de ' + state.finalistIds.length
      : 'Rodada ' + state.currentRound + ' de ' + state.totalRounds + ' • Dupla ' + (state.turnIndex + 1) + ' de ' + state.pairs.length;

    var roleTip = isFinal
      ? '4 desafios — mais acertos em menos tempo vence!'
      : 'Faça as 4 opções da cartinha (1 pt cada)';

    var nextLabel = '';
    if (isFinal) {
      nextLabel = state.finalTurnIndex + 1 < state.finalistIds.length ? 'Próxima Finalista →' : 'Coroar Dupla Campeã 🏆';
    } else if (state.turnIndex + 1 < state.pairs.length) {
      nextLabel = 'Próxima Dupla →';
    } else if (state.currentRound < state.totalRounds) {
      nextLabel = 'Ver Classificação da Rodada →';
    } else if (state.pairs.length >= 2) {
      nextLabel = 'Ver as 2 Finalistas ⚡';
    } else {
      nextLabel = 'Ver Pódio Final 🏆';
    }

    var checklistHtml = MIMICA_TYPES.map(function (t) {
      var hitTime = state.turnHitsMap[t.key];
      var isHit = hitTime !== null && hitTime !== undefined;
      return [
        '<button type="button" class="mimica-check-btn ' + t.colorClass + (isHit ? ' is-checked' : '') + '" data-action="toggle-hit" data-type="' + t.key + '">',
        '  <span class="mc-icon">' + (isHit ? '✅' : t.icon) + '</span>',
        '  <span class="mc-label">' + t.label + '</span>',
        '  <span class="mc-time">' + (isHit ? formatTime(hitTime) : 'Marcar acerto') + '</span>',
        '</button>'
      ].join('');
    }).join('');

    var timerDisplay = completedAll ? '⏱ ' + formatTime(lastHitT) : Math.ceil(rem) + 's';
    var timerSub = completedAll
      ? '<div class="mimica-result-label is-hit">🎉 ACERTOU TODAS AS 4! Cronômetro parado em ' + formatTime(lastHitT) + '!</div>'
      : (rem <= 0
          ? '<div class="mimica-result-label is-timeout">⏰ Tempo esgotado! Total: ' + hitsCount + ' de 4 acertos' + (lastHitT !== null ? ' (último em ' + formatTime(lastHitT) + ')' : '') + '.</div>'
          : '');

    return [
      '<div class="quiz-layout">',
      '  <section class="quiz-stage">',
      '    <div class="quiz-top-bar">',
      '      <span class="quiz-round-badge' + (isFinal ? ' is-final-badge' : '') + '">' + topBadge + '</span>',
      '      <span class="quiz-cat-badge">🎭 ' + roleTip + '</span>',
      '    </div>',
      '    <div class="quiz-turn-banner ' + (isFinal ? 'turn-final' : 'turn-local') + '">',
      '      <span class="turn-label">' + (isFinal ? 'Finalista:' : 'Vez da dupla:') + '</span>',
      '      <span class="turn-name">' + escapeHtml(pair.name) + '</span>',
      '    </div>',
      '    <div class="mimica-stage-card">',
      '      <div class="mimica-timer-wrap' + (completedAll ? ' is-hit' : rem <= 0 ? ' is-done' : rem <= 10 ? ' is-urgent' : rem <= 20 ? ' is-warn' : '') + '" id="mimicaTimerWrap">',
      '        <div class="mimica-timer-num" id="mimicaTimerNum">' + timerDisplay + '</div>',
      '        <div class="mimica-bar-track"><div class="mimica-bar-fill" id="mimicaTimerBar" style="width:' + pct + '%;"></div></div>',
      timerSub,
      '      </div>',
      '      <div class="mimica-checklist-grid">' + checklistHtml + '</div>',
      '      <div class="mimica-controls-row">',
      !state.turnEnded
        ? '        <button type="button" class="btn btn-lg ' + (state.timerRunning ? 'btn-gold' : 'btn-green') + '" data-action="toggle-timer">' + (state.timerRunning ? '⏸ Pausar' : (state.elapsedMs > 0 ? '▶ Continuar Tempo' : '▶ Iniciar Tempo')) + '</button>' +
          '        <button type="button" class="btn btn-primary btn-lg" data-action="mark-next">✅ Marcar Acerto (+1 pt • ' + hitsCount + '/4)</button>'
        : '        <button type="button" class="btn btn-green btn-xl" data-action="next-turn">' + nextLabel + '</button>',
      '      </div>',
      '      <div class="mimica-turn-stats">',
      '        Acertos nesta vez: <strong>' + hitsCount + ' / 4</strong>' + (lastHitT !== null ? ' • Último acerto: <strong>' + formatTime(lastHitT) + '</strong>' : ''),
      '      </div>',
      '      <div class="quiz-action-row">',
      '        <button type="button" class="btn btn-outline" data-action="open-cards">🖨️ Cartinhas / Remoto</button>',
      '        <div class="quiz-util-btns">',
      '          <button type="button" class="btn btn-sm btn-outline" data-action="reset-turn">↺ Reiniciar Vez</button>',
      '          <button type="button" class="btn btn-sm btn-outline-danger" data-action="back-setup">Configurar</button>',
      !state.turnEnded
        ? '          <button type="button" class="btn btn-green" data-action="next-turn">' + nextLabel + '</button>'
        : '',
      '        </div>',
      '      </div>',
      copyFeedback ? '      <div class="copy-feedback">' + escapeHtml(copyFeedback) + '</div>' : '',
      '    </div>',
      '  </section>',
      '  <aside class="quiz-sidebar">',
      '    <div class="ranking-card">',
      '      <h3>' + (isFinal ? '⚡ Placar da Final' : '🏆 Classificação (Top 2 vão à Final)') + '</h3>',
      '      <div class="ranking-list">' + renderStandingsRowsHtml(standings, pair.id, isFinal) + '</div>',
      '    </div>',
      '  </aside>',
      '</div>',
      cardsModalOpen ? renderCardsModalHtml() : ''
    ].join('\n');
  }

  function renderRoundEndHtml() {
    var standings = getQualifyingStandings();
    return [
      '<div class="quiz-interstitial">',
      '  <div class="interstitial-card">',
      '    <div class="inter-kicker">Fim da Rodada ' + state.currentRound + ' de ' + state.totalRounds + '</div>',
      '    <h2>Classificação Atual</h2>',
      '    <div class="inter-standings">' + renderStandingsRowsHtml(standings, null, false) + '</div>',
      '    <button type="button" class="btn btn-primary btn-xl" data-action="next-round">Iniciar Rodada ' + (state.currentRound + 1) + ' →</button>',
      '  </div>',
      '</div>'
    ].join('\n');
  }

  function renderFinalIntroHtml() {
    var f1 = getPairById(state.finalistIds[0]);
    var f2 = getPairById(state.finalistIds[1]);
    var standings = getQualifyingStandings();
    return [
      '<div class="quiz-interstitial">',
      '  <div class="interstitial-card is-final-card">',
      '    <div class="inter-kicker">⚡ GRANDE FINAL DA MÍMICA ⚡</div>',
      '    <h2>As 2 Duplas Finalistas!</h2>',
      '    <div class="finalists-vs">',
      '      <div class="finalist-box">',
      '        <span class="fb-badge">🥇 1ª Classificada</span>',
      '        <strong>' + escapeHtml(f1 ? f1.name : '') + '</strong>',
      '        <small>' + (f1 ? f1.score : 0) + ' pts • ' + formatTime(f1 ? f1.totalTime : 0) + '</small>',
      '      </div>',
      '      <span class="vs-pill">VS</span>',
      '      <div class="finalist-box">',
      '        <span class="fb-badge">🥈 2ª Classificada</span>',
      '        <strong>' + escapeHtml(f2 ? f2.name : '') + '</strong>',
      '        <small>' + (f2 ? f2.score : 0) + ' pts • ' + formatTime(f2 ? f2.totalTime : 0) + '</small>',
      '      </div>',
      '    </div>',
      '    <div class="inter-standings">' + renderStandingsRowsHtml(standings, null, false) + '</div>',
      '    <button type="button" class="btn btn-gold btn-xl" data-action="start-final">▶ Iniciar Grande Final!</button>',
      '  </div>',
      '</div>'
    ].join('\n');
  }

  function renderPodiumHtml() {
    var finalists = getFinalWinnerStandings();
    var champ = finalists[0] || getQualifyingStandings()[0].player;
    var runnerUp = finalists[1] || null;
    var standings = getQualifyingStandings();

    var tableRows = standings.map(function (entry) {
      var p = entry.player;
      var mm = getModeMeta(p.mode);
      var isChamp = champ && p.id === champ.id;
      var tStr = (p.played || 0) > 0 ? formatTime(p.totalTime) : '—';
      return '<tr><td><strong>' + entry.rank + 'º</strong></td><td>' + (isChamp ? '🏆 ' : '') + escapeHtml(p.name) + '</td><td><strong>' + (p.score || 0) + '</strong></td><td>' + tStr + '</td></tr>';
    }).join('');

    var champLabel = champ ? (champ.finalScore || 0) + ' pts • ' + formatTime(champ.finalTime) : '';
    var runLabel = runnerUp ? (runnerUp.finalScore || 0) + ' pts • ' + formatTime(runnerUp.finalTime) : '';

    return [
      '<div class="quiz-podium">',
      '  <div class="inter-kicker">🏆 RESULTADO DA GRANDE FINAL</div>',
      '  <h1 class="podium-title">Dupla Campeã: ' + escapeHtml(champ ? champ.name : '') + '!</h1>',
      runnerUp
        ? '  <p class="podium-sub">Final: <strong>' + champLabel + '</strong> × <strong>' + runLabel + '</strong> — Parabéns a toda a família! 🌟</p>'
        : '  <p class="podium-sub">Parabéns a toda a família! 🌟</p>',
      '  <div class="podium-stage">',
      runnerUp
        ? '    <div class="podium-col pod-2"><div class="pod-medal">🥈</div><div class="pod-name">' + escapeHtml(runnerUp.name) + '</div><div class="pod-mode">' + runLabel + '</div><div class="pod-block">2º</div></div>'
        : '',
      '    <div class="podium-col pod-1"><div class="pod-medal">🥇</div><div class="pod-name">' + escapeHtml(champ ? champ.name : '') + '</div><div class="pod-mode">' + champLabel + '</div><div class="pod-block">1º</div></div>',
      '  </div>',
      '  <div class="card podium-table-card">',
      '    <h3>Classificação Geral</h3>',
      '    <div class="table-wrap">',
      '      <table class="standings-table">',
      '        <thead><tr><th>Pos.</th><th>Dupla</th><th>Pontos</th><th>Tempo</th></tr></thead>',
      '        <tbody>' + tableRows + '</tbody>',
      '      </table>',
      '    </div>',
      '  </div>',
      '  <div class="podium-actions">',
      '    <button type="button" class="btn btn-primary btn-lg" data-action="play-again">🔁 Nova Partida (mesmas duplas)</button>',
      '    <button type="button" class="btn btn-outline btn-lg" data-action="back-setup">⚙️ Configurar / Sortear Novas Duplas</button>',
      '  </div>',
      '</div>'
    ].join('\n');
  }

  function render() {
    if (!rootEl) return;
    if (state.phase === 'setup') rootEl.innerHTML = renderSetupHtml();
    else if (state.phase === 'playing' || state.phase === 'finalPlaying') rootEl.innerHTML = renderPlayingHtml();
    else if (state.phase === 'roundEnd') rootEl.innerHTML = renderRoundEndHtml();
    else if (state.phase === 'finalIntro') rootEl.innerHTML = renderFinalIntroHtml();
    else if (state.phase === 'podium') rootEl.innerHTML = renderPodiumHtml();
    bindEvents();
  }

  function bindEvents() {
    if (!rootEl) return;
    var btns = rootEl.querySelectorAll('[data-action]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', handleAction);
    }

    var backdrop = rootEl.querySelector('[data-modal-backdrop]');
    if (backdrop) {
      backdrop.addEventListener('click', function (ev) {
        if (ev.target === backdrop) {
          cardsModalOpen = false;
          render();
        }
      });
    }

    var input = document.getElementById('mimicaPairInput');
    if (input) {
      input.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          addPair(input.value, 'presencial');
          var nextEl = document.getElementById('mimicaPairInput');
          if (nextEl) nextEl.focus();
        }
      });
    }
  }

  function handleAction(ev) {
    var btn = ev.currentTarget;
    var action = btn.getAttribute('data-action');
    if (!action) return;

    switch (action) {
      case 'add-pair': {
        var inp = document.getElementById('mimicaPairInput');
        if (inp) {
          addPair(inp.value, 'presencial');
          var nextEl = document.getElementById('mimicaPairInput');
          if (nextEl) nextEl.focus();
        }
        break;
      }
      case 'draw-pairs':
        drawPairsFromRoster();
        break;
      case 'add-samples':
        addSamplePairs();
        break;
      case 'remove-pair':
        removePair(btn.getAttribute('data-id'));
        break;
      case 'move-up':
        movePair(parseInt(btn.getAttribute('data-idx'), 10), -1);
        break;
      case 'move-down':
        movePair(parseInt(btn.getAttribute('data-idx'), 10), 1);
        break;
      case 'shuffle-pairs':
        shufflePairs();
        break;
      case 'set-rounds':
        state.totalRounds = parseInt(btn.getAttribute('data-rounds'), 10) || 1;
        saveState();
        render();
        break;
      case 'set-time':
        state.turnSeconds = parseInt(btn.getAttribute('data-time'), 10) || 90;
        state.elapsedMs = 0;
        saveState();
        render();
        break;
      case 'open-cards':
        cardsModalOpen = true;
        render();
        break;
      case 'close-cards':
        cardsModalOpen = false;
        render();
        break;
      case 'set-print-count':
        printCount = parseInt(btn.getAttribute('data-count'), 10) || 24;
        render();
        break;
      case 'print-mimica':
        printMimicaCards();
        break;
      case 'copy-remote':
        copyNextRemoteCard();
        break;
      case 'start-game':
      case 'play-again':
        startGame();
        break;
      case 'start-final':
        startFinal();
        break;
      case 'back-setup':
        stopTimer();
        state.phase = 'setup';
        saveState();
        render();
        break;
      case 'toggle-hit':
        toggleTypeHit(btn.getAttribute('data-type'));
        break;
      case 'mark-next':
        markNextAvailableHit();
        break;
      case 'toggle-timer':
        if (state.timerRunning) pauseTimer();
        else startTimer();
        break;
      case 'reset-turn':
        resetTurn();
        break;
      case 'next-turn':
        nextTurn();
        break;
      case 'next-round':
        startNextRound();
        break;
    }
  }

  function mount(container) {
    rootEl = container;
    cardsModalOpen = false;
    render();
  }

  function unmount() {
    stopTimer();
    rootEl = null;
    cardsModalOpen = false;
  }

  function handleKeyDown(ev) {
    if (cardsModalOpen && ev.key === 'Escape') {
      ev.preventDefault();
      cardsModalOpen = false;
      render();
      return true;
    }
    if (cardsModalOpen) return false;
    if (state.phase === 'playing' || state.phase === 'finalPlaying') {
      if (!state.turnEnded && (ev.code === 'Space' || ev.key === ' ')) {
        ev.preventDefault();
        if (state.timerRunning) pauseTimer();
        else startTimer();
        return true;
      }
      if (ev.key === 'Enter') {
        ev.preventDefault();
        if (!state.turnEnded) markNextAvailableHit();
        else nextTurn();
        return true;
      }
    } else if (state.phase === 'roundEnd' && (ev.key === 'Enter' || ev.code === 'Space')) {
      ev.preventDefault();
      startNextRound();
      return true;
    } else if (state.phase === 'finalIntro' && (ev.key === 'Enter' || ev.code === 'Space')) {
      ev.preventDefault();
      startFinal();
      return true;
    }
    return false;
  }

  window.JogosNatal.Mimica = {
    mount: mount,
    unmount: unmount,
    handleKeyDown: handleKeyDown,
    hasSavedProgress: hasSavedProgress,
    MIMICA_CARDS: MIMICA_CARDS,
    MIMICA_TYPES: MIMICA_TYPES
  };
})();
