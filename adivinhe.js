(function () {
  'use strict';

  window.JogosNatal = window.JogosNatal || {};

  var STORAGE_KEY = 'jogos_natal_adivinhe_state_v1';
  var CUSTOM_W_KEY = 'jogos_natal_custom_words_v1';
  var ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  var rootEl = null;
  var customFormOpen = false;
  var guessModalOpen = false;
  var sessionUsedIds = [];
  var lastTurnStatus = 'start'; // 'start' | 'same' | 'changed'
  var turnAnimCounter = 0;

  var state = loadState();

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeText(str) {
    return String(str || '')
      .toUpperCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizeChar(ch) {
    return String(ch || '')
      .toUpperCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function isLetterChar(ch) {
    return /^[A-Z]$/.test(normalizeChar(ch));
  }

  function getCategoryMeta(cat) {
    var map = window.JogosNatal.WORD_CATEGORY_META || {};
    if (map[cat]) return map[cat];
    return { icon: '🔤', colorClass: 'cat-default' };
  }

  function loadCustomWords() {
    try {
      var raw = localStorage.getItem(CUSTOM_W_KEY);
      if (raw) {
        var arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch (e) {
      // ignore
    }
    return [];
  }

  function saveCustomWords(list) {
    try {
      localStorage.setItem(CUSTOM_W_KEY, JSON.stringify(list));
    } catch (e) {
      // ignore
    }
  }

  function getAllCategories() {
    var base = (window.JogosNatal.WORD_CATEGORIES || []).slice();
    var customs = loadCustomWords();
    if (customs.length > 0 && base.indexOf('Família (Personalizadas)') === -1) {
      base.push('Família (Personalizadas)');
    }
    return base;
  }

  function getAllWords() {
    var base = window.JogosNatal.WORDS || [];
    var customs = loadCustomWords();
    return base.concat(customs);
  }

  function defaultState() {
    return {
      phase: 'setup', // 'setup' | 'playing' | 'wordEnd' | 'podium'
      players: [], // { id, name, mode, score, solved, letterHits }
      totalWords: 6,
      maxErrors: 6,
      selectedCategories: (window.JogosNatal.WORD_CATEGORIES || []).slice(),
      // Active match state
      currentWordIndex: 0, // 0-based
      turnIndex: 0,
      usedWordIds: [],
      currentWordId: null,
      guessedLetters: [], // normalized A-Z
      errorsLeft: 6,
      showHint: false,
      wordOutcome: null, // null | 'solved' | 'failed' | 'revealed'
      solvedByPlayerId: null,
      solvedViaFullGuess: false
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
          if (!Array.isArray(merged.players)) merged.players = [];
          if (!Array.isArray(merged.selectedCategories) || merged.selectedCategories.length === 0) {
            merged.selectedCategories = (window.JogosNatal.WORD_CATEGORIES || []).slice();
          }
          if (!Array.isArray(merged.usedWordIds)) merged.usedWordIds = [];
          if (!Array.isArray(merged.guessedLetters)) merged.guessedLetters = [];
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
      state.phase === 'wordEnd' ||
      (state.phase === 'podium' && state.players.length > 0)
    );
  }

  function getAvailableWords() {
    var all = getAllWords();
    var set = new Set(state.selectedCategories);
    return all.filter(function (w) {
      return set.has(w.category);
    });
  }

  function getWordById(id) {
    var all = getAllWords();
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === id) return all[i];
    }
    return null;
  }

  function getSortedStandings() {
    var list = state.players.slice();
    list.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      if (b.solved !== a.solved) return b.solved - a.solved;
      return a.name.localeCompare(b.name, 'pt-BR');
    });
    var rank = 0;
    var prevScore = null;
    return list.map(function (p, idx) {
      if (prevScore === null || p.score !== prevScore) {
        rank = idx + 1;
        prevScore = p.score;
      }
      return { player: p, rank: rank };
    });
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

  function pickNextWord(excludeId) {
    var pool = getAvailableWords();
    if (pool.length === 0) return null;
    var usedSet = new Set(state.usedWordIds);
    var sessionSet = new Set(sessionUsedIds);

    var candidates = pool.filter(function (w) {
      return w.id !== excludeId && !usedSet.has(w.id) && !sessionSet.has(w.id);
    });
    if (candidates.length === 0) {
      candidates = pool.filter(function (w) {
        return w.id !== excludeId && !usedSet.has(w.id);
      });
    }
    if (candidates.length === 0) {
      candidates = pool.filter(function (w) {
        return w.id !== excludeId;
      });
    }
    if (candidates.length === 0) candidates = pool;

    var chosen = candidates[Math.floor(Math.random() * candidates.length)];
    if (chosen) {
      if (state.usedWordIds.indexOf(chosen.id) === -1) state.usedWordIds.push(chosen.id);
      if (sessionUsedIds.indexOf(chosen.id) === -1) sessionUsedIds.push(chosen.id);
    }
    return chosen;
  }

  function isWordFullyGuessed(wordStr, guessedArr) {
    var guessedSet = new Set(guessedArr);
    for (var i = 0; i < wordStr.length; i++) {
      var ch = wordStr[i];
      if (isLetterChar(ch) && !guessedSet.has(normalizeChar(ch))) {
        return false;
      }
    }
    return true;
  }

  function countLetterOccurrences(wordStr, normLetter) {
    var count = 0;
    for (var i = 0; i < wordStr.length; i++) {
      if (normalizeChar(wordStr[i]) === normLetter) count++;
    }
    return count;
  }

  // =========================================================
  // Actions
  // =========================================================
  function addPlayer(name, mode) {
    var cleanName = String(name || '').trim();
    if (!cleanName) return;
    state.players.push({
      id: 'w_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
      name: cleanName.slice(0, 32),
      mode: mode === 'remoto' ? 'remoto' : 'presencial',
      score: 0,
      solved: 0,
      letterHits: 0
    });
    saveState();
    render();
  }

  function syncPlayersFromRoster() {
    if (!window.JogosNatal.Roster) return;
    var rList = window.JogosNatal.Roster.getAll();
    if (rList.length === 0) return;
    state.players = rList.map(function (p) {
      return {
        id: p.id,
        name: p.name,
        mode: p.mode === 'remoto' ? 'remoto' : 'presencial',
        score: 0,
        solved: 0,
        letterHits: 0
      };
    });
    saveState();
    render();
  }

  function addSamplePlayers() {
    var samples = [
      { name: 'Vovó Maria', mode: 'presencial' },
      { name: 'Vovô João', mode: 'presencial' },
      { name: 'Tio Carlos', mode: 'remoto' },
      { name: 'Tia Ana', mode: 'remoto' }
    ];
    for (var i = 0; i < samples.length; i++) {
      state.players.push({
        id: 'w_' + Date.now() + '_' + i + '_' + Math.floor(Math.random() * 1000),
        name: samples[i].name,
        mode: samples[i].mode,
        score: 0,
        solved: 0,
        letterHits: 0
      });
    }
    saveState();
    render();
  }

  function removePlayer(id) {
    state.players = state.players.filter(function (p) {
      return p.id !== id;
    });
    saveState();
    render();
  }

  function movePlayer(index, delta) {
    var target = index + delta;
    if (target < 0 || target >= state.players.length) return;
    var tmp = state.players[index];
    state.players[index] = state.players[target];
    state.players[target] = tmp;
    saveState();
    render();
  }

  function shufflePlayers() {
    state.players = shuffleArray(state.players);
    saveState();
    render();
  }

  function startGame(resetUsed) {
    if (state.players.length < 1) return;
    var avail = getAvailableWords();
    if (avail.length === 0) return;

    for (var i = 0; i < state.players.length; i++) {
      state.players[i].score = 0;
      state.players[i].solved = 0;
      state.players[i].letterHits = 0;
    }

    if (resetUsed) state.usedWordIds = [];
    state.currentWordIndex = 0;
    state.turnIndex = 0;
    guessModalOpen = false;
    beginNewWord(null);
  }

  function beginNewWord(excludeId) {
    var w = pickNextWord(excludeId);
    if (!w) return;
    state.currentWordId = w.id;
    state.guessedLetters = [];
    state.errorsLeft = state.maxErrors;
    state.showHint = false;
    state.wordOutcome = null;
    state.solvedByPlayerId = null;
    state.solvedViaFullGuess = false;
    state.phase = 'playing';
    guessModalOpen = false;
    lastTurnStatus = 'start';
    turnAnimCounter++;
    saveState();
    render();
  }

  function guessLetter(letter) {
    if (state.phase !== 'playing' || guessModalOpen) return;
    var norm = normalizeChar(letter);
    if (!/^[A-Z]$/.test(norm)) return;
    if (state.guessedLetters.indexOf(norm) !== -1) return;

    var w = getWordById(state.currentWordId);
    var player = state.players[state.turnIndex];
    if (!w || !player) return;

    state.guessedLetters.push(norm);
    var hits = countLetterOccurrences(w.word, norm);

    if (hits > 0) {
      player.score += hits;
      player.letterHits += hits;

      if (isWordFullyGuessed(w.word, state.guessedLetters)) {
        player.score += 2; // small completion bonus
        player.solved += 1;
        state.wordOutcome = 'solved';
        state.solvedByPlayerId = player.id;
        state.solvedViaFullGuess = false;
        state.phase = 'wordEnd';
        if (window.JogosNatal.Audio) window.JogosNatal.Audio.playFanfare();
        if (window.JogosNatal.Confetti) window.JogosNatal.Confetti.launch(2600);
      } else {
        if (window.JogosNatal.Audio) window.JogosNatal.Audio.playCorrect();
      }
      // Player keeps turn on correct letter!
      lastTurnStatus = 'same';
      turnAnimCounter++;
    } else {
      state.errorsLeft = Math.max(0, state.errorsLeft - 1);
      if (window.JogosNatal.Audio) window.JogosNatal.Audio.playWrong();

      if (state.errorsLeft <= 0) {
        state.wordOutcome = 'failed';
        state.solvedByPlayerId = null;
        state.phase = 'wordEnd';
      } else {
        state.turnIndex = (state.turnIndex + 1) % state.players.length;
        lastTurnStatus = state.players.length > 1 ? 'changed' : 'same';
        turnAnimCounter++;
      }
    }

    saveState();
    render();
  }

  function submitFullGuess(rawGuess) {
    if (state.phase !== 'playing') return;
    var w = getWordById(state.currentWordId);
    var player = state.players[state.turnIndex];
    if (!w || !player) return;

    var guessNorm = normalizeText(rawGuess);
    if (!guessNorm) return;
    var targetNorm = normalizeText(w.word);

    guessModalOpen = false;

    if (guessNorm === targetNorm) {
      player.score += 3;
      player.solved += 1;
      state.wordOutcome = 'solved';
      state.solvedByPlayerId = player.id;
      state.solvedViaFullGuess = true;
      state.phase = 'wordEnd';
      if (window.JogosNatal.Audio) window.JogosNatal.Audio.playFanfare();
      if (window.JogosNatal.Confetti) window.JogosNatal.Confetti.launch(2800);
    } else {
      state.errorsLeft = Math.max(0, state.errorsLeft - 1);
      if (window.JogosNatal.Audio) window.JogosNatal.Audio.playWrong();
      if (state.errorsLeft <= 0) {
        state.wordOutcome = 'failed';
        state.solvedByPlayerId = null;
        state.phase = 'wordEnd';
      } else {
        state.turnIndex = (state.turnIndex + 1) % state.players.length;
        lastTurnStatus = state.players.length > 1 ? 'changed' : 'same';
        turnAnimCounter++;
      }
    }

    saveState();
    render();
  }

  function revealWord() {
    if (state.phase !== 'playing') return;
    guessModalOpen = false;
    state.wordOutcome = 'revealed';
    state.solvedByPlayerId = null;
    state.phase = 'wordEnd';
    saveState();
    render();
  }

  function nextWordOrPodium() {
    if (state.phase !== 'wordEnd') return;
    if (state.currentWordIndex + 1 >= state.totalWords) {
      state.phase = 'podium';
      saveState();
      render();
      setTimeout(function () {
        if (window.JogosNatal.Audio) window.JogosNatal.Audio.playFanfare();
        if (window.JogosNatal.Confetti) window.JogosNatal.Confetti.launch(4200);
      }, 100);
      return;
    }
    state.currentWordIndex += 1;
    state.turnIndex = (state.turnIndex + 1) % state.players.length;
    beginNewWord(state.currentWordId);
  }

  function swapWord() {
    if (state.phase !== 'playing') return;
    beginNewWord(state.currentWordId);
  }

  // =========================================================
  // Render Helpers
  // =========================================================
  function avatarHtml(p, sizeCls) {
    if (window.JogosNatal.Roster && window.JogosNatal.Roster.renderAvatarHtml) {
      return window.JogosNatal.Roster.renderAvatarHtml(p.id, p.name, sizeCls);
    }
    return '';
  }

  function renderStandingsRowsHtml(standings, activePlayerId) {
    return standings
      .map(function (entry) {
        var p = entry.player;
        var isCurrent = activePlayerId && p.id === activePlayerId;
        var medal = entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : entry.rank + 'º';
        return [
          '<div class="ranking-row' + (isCurrent ? ' is-turn' : '') + '">',
          '  <span class="rk-pos">' + medal + '</span>',
          avatarHtml(p, 'avatar-xs'),
          '  <span class="rk-name">' + escapeHtml(p.name) + '</span>',
          '  <span class="rk-score">' + p.score + '</span>',
          '</div>'
        ].join('');
      })
      .join('');
  }

  function renderWordTilesHtml(wordStr, revealAll) {
    var guessedSet = new Set(state.guessedLetters);
    var tokens = String(wordStr || '').split(' ');
    return tokens
      .map(function (token) {
        var lettersHtml = '';
        for (var i = 0; i < token.length; i++) {
          var ch = token[i];
          if (!isLetterChar(ch)) {
            lettersHtml += '<span class="word-tile is-punct">' + escapeHtml(ch) + '</span>';
          } else {
            var norm = normalizeChar(ch);
            var shown = revealAll || guessedSet.has(norm);
            var cls = 'word-tile' + (shown ? (guessedSet.has(norm) ? ' is-hit' : ' is-revealed') : '');
            lettersHtml += '<span class="' + cls + '">' + (shown ? escapeHtml(ch.toUpperCase()) : '&nbsp;') + '</span>';
          }
        }
        return '<div class="word-group">' + lettersHtml + '</div>';
      })
      .join('');
  }

  function renderStarsHtml() {
    var html = '';
    for (var i = 0; i < state.maxErrors; i++) {
      var alive = i < state.errorsLeft;
      html += '<span class="life-star' + (alive ? ' is-alive' : ' is-lost') + '" aria-hidden="true">' + (alive ? '⭐' : '✦') + '</span>';
    }
    return html;
  }

  // =========================================================
  // Render Setup
  // =========================================================
  function renderSetupHtml() {
    var allCats = getAllCategories();
    var customs = loadCustomWords();
    var availCount = getAvailableWords().length;
    var noCats = state.selectedCategories.length === 0 || availCount === 0;
    var canStart = state.players.length >= 1 && !noCats;

    var playersHtml = '';
    if (state.players.length === 0) {
      playersHtml =
        '<div class="empty-players">' +
        '  <p>Nenhum jogador cadastrado ainda. Adicione pessoas ou duplas abaixo.</p>' +
        '  <button type="button" class="btn btn-sm btn-outline" data-action="add-samples">Carregar exemplo (4 pessoas)</button>' +
        '</div>';
    } else {
      playersHtml = state.players
        .map(function (p, idx) {
          return [
            '<div class="setup-player-row">',
            '  <span class="sp-order">' + (idx + 1) + 'º</span>',
            avatarHtml(p, 'avatar-sm'),
            '  <span class="sp-name">' + escapeHtml(p.name) + '</span>',
            '  <div class="sp-controls">',
            '    <button type="button" class="icon-btn" data-action="move-up" data-idx="' + idx + '"' + (idx === 0 ? ' disabled' : '') + '>▲</button>',
            '    <button type="button" class="icon-btn" data-action="move-down" data-idx="' + idx + '"' + (idx === state.players.length - 1 ? ' disabled' : '') + '>▼</button>',
            '    <button type="button" class="icon-btn icon-btn-del" data-action="remove-player" data-id="' + escapeHtml(p.id) + '">✕</button>',
            '  </div>',
            '</div>'
          ].join('');
        })
        .join('');
    }

    var wordCountBtns = [4, 6, 8, 10]
      .map(function (n) {
        var active = state.totalWords === n ? ' is-active' : '';
        return '<button type="button" class="mode-pill' + active + '" data-action="set-words" data-words="' + n + '">' + n + ' palavras</button>';
      })
      .join('');

    var errBtns = [
      { v: 6, label: '6 chances (padrão)' },
      { v: 8, label: '8 chances (fácil)' },
      { v: 5, label: '5 chances (desafio)' }
    ]
      .map(function (e) {
        var active = state.maxErrors === e.v ? ' is-active' : '';
        return '<button type="button" class="mode-pill' + active + '" data-action="set-errors" data-errors="' + e.v + '">' + e.label + '</button>';
      })
      .join('');

    var catCheckboxes = allCats
      .map(function (cat) {
        var checked = state.selectedCategories.indexOf(cat) !== -1;
        var countCat = getAllWords().filter(function (w) {
          return w.category === cat;
        }).length;
        var meta = getCategoryMeta(cat);
        return (
          '<label class="cat-chip' + (checked ? ' is-checked' : '') + '">' +
          '  <input type="checkbox" data-wcat="' + escapeHtml(cat) + '"' + (checked ? ' checked' : '') + '>' +
          '  <span>' + meta.icon + ' ' + escapeHtml(cat) + ' <em>(' + countCat + ')</em></span>' +
          '</label>'
        );
      })
      .join('');

    var customListHtml = customs
      .map(function (cw) {
        return (
          '<div class="custom-q-item">' +
          '  <div><strong>' + escapeHtml(cw.word) + '</strong><br><small>Dica: ' + escapeHtml(cw.hint) + '</small></div>' +
          '  <button type="button" class="icon-btn icon-btn-del" data-action="del-custom-w" data-id="' + escapeHtml(cw.id) + '">✕</button>' +
          '</div>'
        );
      })
      .join('');

    return [
      '<div class="quiz-setup">',
      '  <div class="setup-header">',
      '    <h1>Adivinhe a Palavra (Forca de Natal)</h1>',
      '    <p>Cada jogador fala uma letra na sua vez (ou chuta a palavra inteira!). Letra certa vale <strong>+1 ponto por letra</strong> e continua jogando; acertar a palavra dá bônus!</p>',
      '  </div>',
      '  <div class="setup-grid">',
      '    <section class="card setup-card">',
      '      <div class="card-title-row">',
      '        <h2>1. Jogadores ou Duplas (' + state.players.length + ')</h2>',
      '        <div style="display:flex;gap:8px;flex-wrap:wrap;">',
      (window.JogosNatal.Roster && window.JogosNatal.Roster.getAll().length > 0)
        ? '          <button type="button" class="btn btn-sm btn-outline" data-action="sync-roster">🔄 Sincronizar (' + window.JogosNatal.Roster.getAll().length + ')</button>'
        : '',
      state.players.length >= 2
        ? '          <button type="button" class="btn btn-sm btn-outline" data-action="shuffle-players">🔀 Sortear ordem</button>'
        : '',
      '        </div>',
      '      </div>',
      '      <div class="add-player-form add-player-simple">',
      '        <div class="roster-add-row">',
      '          <input type="text" id="wordPlayerNameInput" class="input" maxlength="32" placeholder="Nome (ex.: Vovó Maria, Dupla Pedro e Bia)">',
      '          <button type="button" class="btn btn-green" data-action="add-player">+ Adicionar</button>',
      '        </div>',
      '      </div>',
      '      <div class="setup-players-list">' + playersHtml + '</div>',
      '    </section>',
      '    <section class="card setup-card">',
      '      <h2>2. Configurações da Partida</h2>',
      '      <div class="setup-section">',
      '        <label class="field-label">Quantas palavras na partida?</label>',
      '        <div class="rounds-row">',
      '          <div class="mode-pills">' + wordCountBtns + '</div>',
      '          <input type="number" id="wordCountInput" class="input input-rounds" min="1" max="20" value="' + state.totalWords + '">',
      '        </div>',
      '        <div class="rounds-summary">Palavras disponíveis nos temas selecionados: <strong>' + availCount + '</strong></div>',
      '      </div>',
      '      <div class="setup-section">',
      '        <label class="field-label">Tentativas erradas por palavra</label>',
      '        <div class="mode-pills">' + errBtns + '</div>',
      '      </div>',
      '      <div class="setup-section">',
      '        <label class="field-label">Temas (' + state.selectedCategories.length + ' de ' + allCats.length + ')</label>',
      '        <div class="cat-grid">' + catCheckboxes + '</div>',
      '      </div>',
      '      <div class="setup-section">',
      '        <button type="button" class="btn btn-sm btn-outline" data-action="toggle-custom-form">' + (customFormOpen ? '− Fechar' : '+ Adicionar Palavras da Família') + (customs.length ? ' (' + customs.length + ')' : '') + '</button>',
      customFormOpen
        ? [
            '<div class="custom-q-panel">',
            '  <input type="text" id="cwText" class="input" placeholder="Palavra ou frase curta (ex.: BOLO DA VOVÓ)">',
            '  <input type="text" id="cwHint" class="input" placeholder="Dica curta (ex.: Doce favorito da família)">',
            '  <div class="cq-footer" style="justify-content:flex-end;">',
            '    <button type="button" class="btn btn-sm btn-green" data-action="save-custom-w">Salvar palavra</button>',
            '  </div>',
            customs.length ? '<div class="custom-q-list">' + customListHtml + '</div>' : '',
            '</div>'
          ].join('\n')
        : '',
      '      </div>',
      '    </section>',
      '  </div>',
      '  <div class="setup-start-bar">',
      '    <button type="button" class="btn btn-primary btn-xl" data-action="start-game"' + (canStart ? '' : ' disabled') + '>▶ Começar Adivinhe a Palavra!</button>',
      '  </div>',
      '</div>'
    ].join('\n');
  }

  // =========================================================
  // Render Gameplay & Word End
  // =========================================================
  function renderPlayingHtml() {
    var w = getWordById(state.currentWordId);
    var activePlayer = state.players[state.turnIndex];
    if (!w || !activePlayer) {
      return '<div class="card"><p>Erro ao carregar a palavra.</p><button type="button" class="btn btn-primary" data-action="back-setup">Voltar à configuração</button></div>';
    }

    var meta = getCategoryMeta(w.category);
    var isEnded = state.phase === 'wordEnd';
    var guessedSet = new Set(state.guessedLetters);
    var standings = getSortedStandings();

    var keyboardHtml = ALPHABET.map(function (letter) {
      var used = guessedSet.has(letter);
      var hit = used && countLetterOccurrences(w.word, letter) > 0;
      var cls = 'alpha-key' + (used ? (hit ? ' is-hit' : ' is-miss') : '');
      return '<button type="button" class="' + cls + '" data-action="guess-letter" data-letter="' + letter + '"' + (used || isEnded ? ' disabled' : '') + '>' + letter + '</button>';
    }).join('');

    var outcomeHtml = '';
    if (isEnded) {
      var solver = state.solvedByPlayerId ? state.players.filter(function (p) { return p.id === state.solvedByPlayerId; })[0] : null;
      if (state.wordOutcome === 'solved' && solver) {
        var bonusLabel = state.solvedViaFullGuess ? '+3 pts de bônus pelo chute certo' : '+2 pts de bônus por completar';
        outcomeHtml =
          '<div class="quiz-feedback is-right">' +
          '  <div class="qf-title">🎉 ' + escapeHtml(solver.name) + ' acertou a palavra! (' + bonusLabel + ')</div>' +
          '  <div class="qf-exp">Palavra: <strong>' + escapeHtml(w.word) + '</strong> — ' + escapeHtml(w.hint) + '</div>' +
          '</div>';
      } else {
        outcomeHtml =
          '<div class="quiz-feedback is-wrong">' +
          '  <div class="qf-title">' + (state.wordOutcome === 'failed' ? '⭐ Acabaram as chances!' : '👀 Palavra revelada!') + '</div>' +
          '  <div class="qf-exp">A palavra era: <strong>' + escapeHtml(w.word) + '</strong> — ' + escapeHtml(w.hint) + '</div>' +
          '</div>';
      }
    }

    var guessModalHtml = '';
    if (guessModalOpen && !isEnded) {
      guessModalHtml = [
        '<div class="modal-backdrop" data-modal-backdrop="1">',
        '  <div class="modal-panel modal-sm" role="dialog" aria-modal="true" aria-labelledby="fullGuessTitle">',
        '    <div class="modal-header">',
        '      <h2 id="fullGuessTitle">Chutar a Palavra Inteira</h2>',
        '      <button type="button" class="modal-close" data-action="close-guess">✕</button>',
        '    </div>',
        '    <div class="modal-body">',
        '      <p class="modal-text">Palpite de <strong>' + escapeHtml(activePlayer.name) + '</strong> (acertar vale <strong>+3 pontos</strong>; errar perde 1 chance):</p>',
        '      <input type="text" id="fullGuessInput" class="input input-lg" placeholder="Digite a palavra ou frase...">',
        '      <div class="modal-actions">',
        '        <button type="button" class="btn btn-outline" data-action="close-guess">Cancelar</button>',
        '        <button type="button" class="btn btn-green" data-action="submit-guess">Confirmar Palpite</button>',
        '      </div>',
        '    </div>',
        '  </div>',
        '</div>'
      ].join('\n');
    }

    var isLastWord = state.currentWordIndex + 1 >= state.totalWords;

    var turnStatusPill = '';
    var turnBannerExtra = '';
    if (!isEnded) {
      if (lastTurnStatus === 'same') {
        turnStatusPill = '<span class="turn-status-pill is-same">🔁 Continua jogando!</span>';
        turnBannerExtra = ' turn-pulse-same';
      } else if (lastTurnStatus === 'changed') {
        turnStatusPill = '<span class="turn-status-pill is-changed">🔄 Mudou a vez!</span>';
        turnBannerExtra = ' turn-pulse-changed';
      }
    }

    return [
      '<div class="quiz-layout">',
      '  <section class="quiz-stage">',
      '    <div class="quiz-top-bar">',
      '      <span class="quiz-round-badge">Palavra ' + (state.currentWordIndex + 1) + ' de ' + state.totalWords + '</span>',
      '      <div class="word-lives" title="Chances restantes">' + renderStarsHtml() + ' <span class="lives-num">' + state.errorsLeft + '/' + state.maxErrors + '</span></div>',
      '      <span class="quiz-cat-badge cat-pill ' + meta.colorClass + '">' + meta.icon + ' ' + escapeHtml(w.category) + '</span>',
      '    </div>',
      '<div class="quiz-turn-banner turn-prominent turn-local' + turnBannerExtra + '" data-turn-anim="' + turnAnimCounter + '">',
      '  <div class="turn-main-group">',
      avatarHtml(activePlayer, 'avatar-md'),
      '    <span class="turn-label">' + (isEnded ? 'Rodada encerrada' : 'Vez de:') + '</span>',
      '    <span class="turn-name">' + escapeHtml(activePlayer.name) + '</span>',
      '  </div>',
      turnStatusPill ? '  <div class="turn-badges-group">' + turnStatusPill + '</div>' : '',
      '</div>',
      '    <div class="word-board-card">',
      '      <div class="word-tiles-wrap">' + renderWordTilesHtml(w.word, isEnded) + '</div>',
      state.showHint && !isEnded
        ? '      <div class="word-hint-box">💡 <strong>Dica:</strong> ' + escapeHtml(w.hint) + '</div>'
        : '',
      outcomeHtml,
      !isEnded
        ? '      <div class="alpha-grid">' + keyboardHtml + '</div>'
        : '',
      '      <div class="quiz-action-row">',
      !isEnded
        ? '        <button type="button" class="btn btn-gold btn-lg" data-action="open-guess">🎯 Chutar Palavra (+3 pts)</button>'
        : '        <button type="button" class="btn btn-green btn-lg" data-action="next-word">' + (isLastWord ? 'Ver Pódio Final 🏆' : 'Próxima Palavra →') + '</button>',
      '        <div class="quiz-util-btns">',
      !isEnded && !state.showHint
        ? '          <button type="button" class="btn btn-sm btn-outline" data-action="show-hint">💡 Ver Dica</button>'
        : '',
      !isEnded
        ? '          <button type="button" class="btn btn-sm btn-outline" data-action="swap-word">🔄 Trocar Palavra</button>'
        : '',
      !isEnded
        ? '          <button type="button" class="btn btn-sm btn-outline-danger" data-action="reveal-word">👀 Revelar</button>'
        : '',
      '          <button type="button" class="btn btn-sm btn-outline-danger" data-action="back-setup">Configurar</button>',
      '        </div>',
      '      </div>',
      '    </div>',
      '  </section>',
      '  <aside class="quiz-sidebar">',
      '    <div class="ranking-card">',
      '      <h3>🏆 Ranking ao Vivo</h3>',
      '      <div class="ranking-list">' + renderStandingsRowsHtml(standings, isEnded ? null : activePlayer.id) + '</div>',
      '    </div>',
      '  </aside>',
      '</div>',
      guessModalHtml
    ].join('\n');
  }

  // =========================================================
  // Render Podium
  // =========================================================
  function renderPodiumHtml() {
    var standings = getSortedStandings();
    var topScore = standings[0] ? standings[0].player.score : 0;
    var leaders = standings.filter(function (e) { return e.player.score === topScore; }).map(function (e) { return e.player; });
    var isTie = leaders.length >= 2;

    var top3 = standings.slice(0, 3);
    var orderedPodium = [];
    if (top3.length === 1) orderedPodium = [top3[0]];
    else if (top3.length === 2) orderedPodium = [top3[1], top3[0]];
    else orderedPodium = [top3[1], top3[0], top3[2]];

    var podiumCols = orderedPodium
      .map(function (entry) {
        var p = entry.player;
        var slotCls = entry.rank === 1 ? 'pod-1' : entry.rank === 2 ? 'pod-2' : 'pod-3';
        var medal = entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : '🥉';
        return [
          '<div class="podium-col ' + slotCls + '">',
          '  <div class="pod-medal">' + medal + '</div>',
          avatarHtml(p, 'avatar-md'),
          '  <div class="pod-name">' + escapeHtml(p.name) + '</div>',
          '  <div class="pod-mode">' + p.score + ' ' + (p.score === 1 ? 'pt' : 'pts') + '</div>',
          '  <div class="pod-block">' + entry.rank + 'º</div>',
          '</div>'
        ].join('');
      })
      .join('');

    var tableRows = standings
      .map(function (entry) {
        var p = entry.player;
        return [
          '<tr>',
          '  <td><strong>' + entry.rank + 'º</strong></td>',
          '  <td><div class="table-player">' + avatarHtml(p, 'avatar-xs') + '<span>' + escapeHtml(p.name) + '</span></div></td>',
          '  <td><strong>' + p.score + '</strong></td>',
          '  <td>' + p.letterHits + ' letras • ' + p.solved + ' palavras</td>',
          '</tr>'
        ].join('');
      })
      .join('');

    var headline = isTie
      ? '<h1 class="podium-title">Empate no 1º Lugar!</h1><p class="podium-sub">Empatados com <strong>' + topScore + ' pts</strong>: ' + escapeHtml(leaders.map(function (l) { return l.name; }).join(', ')) + '</p>'
      : '<h1 class="podium-title">🏆 Campeão: ' + escapeHtml(leaders[0] ? leaders[0].name : '') + '!</h1><p class="podium-sub">Parabéns a toda a família! 🌟</p>';

    return [
      '<div class="quiz-podium">',
      headline,
      '  <div class="podium-stage">' + podiumCols + '</div>',
      '  <div class="card podium-table-card">',
      '    <h3>Classificação Completa</h3>',
      '    <div class="table-wrap">',
      '      <table class="standings-table">',
      '        <thead><tr><th>Pos.</th><th>Participante</th><th>Pontos</th><th>Desempenho</th></tr></thead>',
      '        <tbody>' + tableRows + '</tbody>',
      '      </table>',
      '    </div>',
      '  </div>',
      '  <div class="podium-actions">',
      '    <button type="button" class="btn btn-primary btn-lg" data-action="play-again">🔁 Nova Partida (mesmos jogadores)</button>',
      '    <button type="button" class="btn btn-outline btn-lg" data-action="back-setup">⚙️ Configurar</button>',
      '  </div>',
      '</div>'
    ].join('\n');
  }

  // =========================================================
  // Render & Event Binding
  // =========================================================
  function render() {
    if (!rootEl) return;
    if (state.phase === 'setup') {
      rootEl.innerHTML = renderSetupHtml();
    } else if (state.phase === 'playing' || state.phase === 'wordEnd') {
      rootEl.innerHTML = renderPlayingHtml();
    } else if (state.phase === 'podium') {
      rootEl.innerHTML = renderPodiumHtml();
    }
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
          guessModalOpen = false;
          render();
        }
      });
    }

    var fullGuessInput = document.getElementById('fullGuessInput');
    if (fullGuessInput) {
      fullGuessInput.focus();
      fullGuessInput.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          submitFullGuess(fullGuessInput.value);
        }
      });
    }

    var nameInput = document.getElementById('wordPlayerNameInput');
    if (nameInput) {
      nameInput.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          addPlayer(nameInput.value, 'presencial');
          var nextEl = document.getElementById('wordPlayerNameInput');
          if (nextEl) nextEl.focus();
        }
      });
    }

    var countInput = document.getElementById('wordCountInput');
    if (countInput) {
      countInput.addEventListener('change', function () {
        state.totalWords = Math.max(1, Math.min(20, parseInt(countInput.value, 10) || 6));
        saveState();
        render();
      });
    }

    var catInputs = rootEl.querySelectorAll('input[data-wcat]');
    for (var c = 0; c < catInputs.length; c++) {
      catInputs[c].addEventListener('change', function (ev) {
        var cat = ev.target.getAttribute('data-wcat');
        var idx = state.selectedCategories.indexOf(cat);
        if (ev.target.checked && idx === -1) state.selectedCategories.push(cat);
        else if (!ev.target.checked && idx !== -1) state.selectedCategories.splice(idx, 1);
        saveState();
        render();
      });
    }
  }

  function handleAction(ev) {
    var btn = ev.currentTarget;
    var action = btn.getAttribute('data-action');
    if (!action) return;

    switch (action) {
      case 'add-player': {
        var input = document.getElementById('wordPlayerNameInput');
        if (input) {
          addPlayer(input.value, 'presencial');
          var nextEl = document.getElementById('wordPlayerNameInput');
          if (nextEl) nextEl.focus();
        }
        break;
      }
      case 'add-samples':
        addSamplePlayers();
        break;
      case 'remove-player':
        removePlayer(btn.getAttribute('data-id'));
        break;
      case 'move-up':
        movePlayer(parseInt(btn.getAttribute('data-idx'), 10), -1);
        break;
      case 'move-down':
        movePlayer(parseInt(btn.getAttribute('data-idx'), 10), 1);
        break;
      case 'shuffle-players':
        shufflePlayers();
        break;
      case 'sync-roster':
        syncPlayersFromRoster();
        break;
      case 'set-words':
        state.totalWords = parseInt(btn.getAttribute('data-words'), 10) || 6;
        saveState();
        render();
        break;
      case 'set-errors':
        state.maxErrors = parseInt(btn.getAttribute('data-errors'), 10) || 6;
        saveState();
        render();
        break;
      case 'toggle-custom-form':
        customFormOpen = !customFormOpen;
        render();
        break;
      case 'save-custom-w': {
        var wText = ((document.getElementById('cwText') || {}).value || '').trim().toUpperCase();
        var wHint = ((document.getElementById('cwHint') || {}).value || '').trim();
        if (!wText || !wHint) {
          alert('Preencha a palavra e a dica.');
          return;
        }
        var list = loadCustomWords();
        list.push({
          id: 'wfam-' + Date.now(),
          category: 'Família (Personalizadas)',
          word: wText,
          hint: wHint
        });
        saveCustomWords(list);
        if (state.selectedCategories.indexOf('Família (Personalizadas)') === -1) {
          state.selectedCategories.push('Família (Personalizadas)');
        }
        saveState();
        render();
        break;
      }
      case 'del-custom-w': {
        var delId = btn.getAttribute('data-id');
        var updated = loadCustomWords().filter(function (cw) { return cw.id !== delId; });
        saveCustomWords(updated);
        if (updated.length === 0) {
          state.selectedCategories = state.selectedCategories.filter(function (c) {
            return c !== 'Família (Personalizadas)';
          });
        }
        saveState();
        render();
        break;
      }
      case 'start-game':
        startGame(true);
        break;
      case 'play-again':
        startGame(false);
        break;
      case 'back-setup':
        guessModalOpen = false;
        state.phase = 'setup';
        saveState();
        render();
        break;
      case 'guess-letter':
        guessLetter(btn.getAttribute('data-letter'));
        break;
      case 'open-guess':
        guessModalOpen = true;
        render();
        break;
      case 'close-guess':
        guessModalOpen = false;
        render();
        break;
      case 'submit-guess': {
        var gInput = document.getElementById('fullGuessInput');
        if (gInput) submitFullGuess(gInput.value);
        break;
      }
      case 'show-hint':
        state.showHint = true;
        saveState();
        render();
        break;
      case 'swap-word':
        swapWord();
        break;
      case 'reveal-word':
        revealWord();
        break;
      case 'next-word':
        nextWordOrPodium();
        break;
    }
  }

  function mount(container) {
    rootEl = container;
    guessModalOpen = false;
    if (state.phase === 'setup' && state.players.length === 0 && window.JogosNatal.Roster && window.JogosNatal.Roster.getAll().length > 0) {
      syncPlayersFromRoster();
      return;
    }
    render();
  }

  function unmount() {
    rootEl = null;
    guessModalOpen = false;
  }

  function handleKeyDown(ev) {
    if (guessModalOpen && ev.key === 'Escape') {
      ev.preventDefault();
      guessModalOpen = false;
      render();
      return true;
    }
    if (guessModalOpen) return false;

    if (state.phase === 'playing' && ev.key && ev.key.length === 1 && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
      var norm = normalizeChar(ev.key);
      if (/^[A-Z]$/.test(norm)) {
        ev.preventDefault();
        guessLetter(norm);
        return true;
      }
    } else if (state.phase === 'wordEnd' && (ev.key === 'Enter' || ev.code === 'Space')) {
      ev.preventDefault();
      nextWordOrPodium();
      return true;
    }
    return false;
  }

  window.JogosNatal.Adivinhe = {
    mount: mount,
    unmount: unmount,
    handleKeyDown: handleKeyDown,
    hasSavedProgress: hasSavedProgress,
    normalizeText: normalizeText,
    normalizeChar: normalizeChar
  };
})();
