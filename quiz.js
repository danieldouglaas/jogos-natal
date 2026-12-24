(function () {
  'use strict';

  window.JogosNatal = window.JogosNatal || {};

  var STORAGE_KEY = 'jogos_natal_quiz_state_v1';
  var CUSTOM_Q_KEY = 'jogos_natal_custom_questions_v1';
  var OPTION_LETTERS = ['A', 'B', 'C', 'D'];

  var rootEl = null;
  var timerInterval = null;
  var rouletteTimerId = null;
  var isSpinningCategory = false;
  var customFormOpen = false;
  var sessionUsedIds = [];

  var state = loadState();

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clearRouletteTimer() {
    if (rouletteTimerId !== null) {
      clearTimeout(rouletteTimerId);
      rouletteTimerId = null;
    }
    isSpinningCategory = false;
  }

  function getCategoryMeta(cat) {
    var map = window.JogosNatal.CATEGORY_META || {};
    if (map[cat]) return map[cat];
    return { icon: '❓', colorClass: 'cat-default' };
  }

  function loadCustomQuestions() {
    try {
      var raw = localStorage.getItem(CUSTOM_Q_KEY);
      if (raw) {
        var arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch (e) {
      // ignore
    }
    return [];
  }

  function saveCustomQuestions(list) {
    try {
      localStorage.setItem(CUSTOM_Q_KEY, JSON.stringify(list));
    } catch (e) {
      // ignore
    }
  }

  function getAllCategories() {
    var base = (window.JogosNatal.CATEGORIES || []).slice();
    var customs = loadCustomQuestions();
    if (customs.length > 0 && base.indexOf('Família (Personalizadas)') === -1) {
      base.push('Família (Personalizadas)');
    }
    return base;
  }

  function getOrderedSelectedCategories() {
    var all = getAllCategories();
    var selectedSet = new Set(state.selectedCategories);
    return all.filter(function (c) {
      return selectedSet.has(c);
    });
  }

  function getAllQuestions() {
    var base = window.JogosNatal.QUESTIONS || [];
    var customs = loadCustomQuestions();
    return base.concat(customs);
  }

  function defaultState() {
    return {
      phase: 'setup', // 'setup' | 'turnReady' | 'chooseCategory' | 'playing' | 'roundEnd' | 'podium'
      players: [], // { id, name, mode: 'presencial'|'remoto', score, answered, correct }
      totalRounds: 5,
      selectedCategories: (window.JogosNatal.CATEGORIES || []).slice(),
      timerSeconds: 0, // 0 = no limit
      // Active match state
      currentRound: 1,
      turnIndex: 0,
      turnOrderIds: [], // IDs of players in current round (all players or tied leaders during tiebreaker)
      isTiebreaker: false,
      tiebreakerRound: 0,
      usedQuestionIds: [],
      lastCategoryByPlayerId: {},
      currentCategory: null,
      currentQuestionId: null,
      selectedOption: null,
      revealed: false,
      timeLeft: 0,
      timerPaused: false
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
            merged.selectedCategories = (window.JogosNatal.CATEGORIES || []).slice();
          }
          if (!Array.isArray(merged.usedQuestionIds)) merged.usedQuestionIds = [];
          if (!Array.isArray(merged.turnOrderIds)) merged.turnOrderIds = [];
          if (!merged.lastCategoryByPlayerId || typeof merged.lastCategoryByPlayerId !== 'object') {
            merged.lastCategoryByPlayerId = {};
          }
          // Backward compatibility: if saved mid-playing without a valid question, land cleanly on chooseCategory
          if (merged.phase === 'playing' && !merged.currentQuestionId) {
            merged.phase = 'chooseCategory';
          }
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
      state.phase === 'turnReady' ||
      state.phase === 'chooseCategory' ||
      state.phase === 'playing' ||
      state.phase === 'roundEnd' ||
      (state.phase === 'podium' && state.players.length > 0)
    );
  }

  function getAvailableQuestions() {
    var all = getAllQuestions();
    var selectedSet = new Set(state.selectedCategories);
    return all.filter(function (q) {
      return selectedSet.has(q.category);
    });
  }

  function getQuestionsForCategory(cat) {
    return getAllQuestions().filter(function (q) {
      return q.category === cat;
    });
  }

  function getUnusedQuestionsForCategory(cat) {
    var usedSet = new Set(state.usedQuestionIds);
    return getAllQuestions().filter(function (q) {
      return q.category === cat && !usedSet.has(q.id);
    });
  }

  function areAllSelectedCategoriesExhausted() {
    var cats = getOrderedSelectedCategories();
    if (cats.length === 0) return false;
    for (var i = 0; i < cats.length; i++) {
      if (getUnusedQuestionsForCategory(cats[i]).length > 0) return false;
    }
    return true;
  }

  function getQuestionById(id) {
    var all = getAllQuestions();
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === id) return all[i];
    }
    return null;
  }

  function getPlayerById(id) {
    for (var i = 0; i < state.players.length; i++) {
      if (state.players[i].id === id) return state.players[i];
    }
    return null;
  }

  function getSortedStandings(playersList) {
    var list = (playersList || state.players).slice();
    list.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      if (b.correct !== a.correct) return b.correct - a.correct;
      return a.name.localeCompare(b.name, 'pt-BR');
    });
    var rank = 0;
    var prevScore = null;
    return list.map(function (p, idx) {
      if (prevScore === null || p.score !== prevScore) {
        rank = idx + 1;
        prevScore = p.score;
      }
      return {
        player: p,
        rank: rank
      };
    });
  }

  function getTiedLeaders() {
    if (state.players.length < 2) return [];
    var standings = getSortedStandings();
    var topScore = standings[0].player.score;
    return standings
      .filter(function (entry) {
        return entry.player.score === topScore;
      })
      .map(function (entry) {
        return entry.player;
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

  function markQuestionUsed(id) {
    if (!id) return;
    if (state.usedQuestionIds.indexOf(id) === -1) {
      state.usedQuestionIds.push(id);
    }
    if (sessionUsedIds.indexOf(id) === -1) {
      sessionUsedIds.push(id);
    }
  }

  function refundQuestionId(id) {
    if (!id) return;
    state.usedQuestionIds = state.usedQuestionIds.filter(function (x) {
      return x !== id;
    });
    sessionUsedIds = sessionUsedIds.filter(function (x) {
      return x !== id;
    });
  }

  function pickQuestionFromCategory(cat, excludeId) {
    var catPool = getQuestionsForCategory(cat);
    var usedSet = new Set(state.usedQuestionIds);
    var sessionSet = new Set(sessionUsedIds);

    // 1. Unused in both current match and session in this category
    var candidates = catPool.filter(function (q) {
      return q.id !== excludeId && !usedSet.has(q.id) && !sessionSet.has(q.id);
    });

    // 2. Unused in current match in this category
    if (candidates.length === 0) {
      candidates = catPool.filter(function (q) {
        return q.id !== excludeId && !usedSet.has(q.id);
      });
    }

    // 3. Fallback only when this category is exhausted AND all selected categories are exhausted (marathon reuse)
    if (candidates.length === 0 && areAllSelectedCategoriesExhausted()) {
      candidates = catPool.filter(function (q) {
        return q.id !== excludeId;
      });
      if (candidates.length === 0) candidates = catPool;
    }

    // 4. Last fallback if swapping inside a category with only 1 unused question left: try any other unused question
    if (candidates.length === 0) {
      var allAvail = getAvailableQuestions();
      candidates = allAvail.filter(function (q) {
        return q.id !== excludeId && !usedSet.has(q.id);
      });
      if (candidates.length === 0) {
        candidates = catPool.filter(function (q) {
          return q.id !== excludeId;
        });
      }
      if (candidates.length === 0) candidates = catPool;
    }

    if (candidates.length === 0) return null;

    var chosen = candidates[Math.floor(Math.random() * candidates.length)];
    if (chosen) markQuestionUsed(chosen.id);
    return chosen;
  }

  // =========================================================
  // Timer
  // =========================================================
  function stopTimer() {
    if (timerInterval !== null) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function startTimerIfNeeded() {
    stopTimer();
    if (state.phase !== 'playing' || state.revealed || state.timerSeconds <= 0 || state.timerPaused) {
      return;
    }
    if (state.timeLeft <= 0) state.timeLeft = state.timerSeconds;
    timerInterval = setInterval(function () {
      if (state.phase !== 'playing' || state.revealed || state.timerPaused) {
        stopTimer();
        return;
      }
      state.timeLeft = Math.max(0, state.timeLeft - 1);
      var timerEl = document.getElementById('quizTimerValue');
      var timerBox = document.getElementById('quizTimerBox');
      if (timerEl) timerEl.textContent = state.timeLeft + 's';
      if (timerBox) {
        if (state.timeLeft <= 8) timerBox.classList.add('is-urgent');
        else timerBox.classList.remove('is-urgent');
      }
      if (state.timeLeft <= 0) {
        stopTimer();
        if (window.JogosNatal.Audio) window.JogosNatal.Audio.playWrong();
      }
    }, 1000);
  }

  // =========================================================
  // Actions
  // =========================================================
  function addPlayer(name, mode) {
    var cleanName = String(name || '').trim();
    if (!cleanName) return;
    state.players.push({
      id: 'p_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
      name: cleanName.slice(0, 32),
      mode: mode === 'remoto' ? 'remoto' : 'presencial',
      score: 0,
      answered: 0,
      correct: 0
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
        id: 'p_' + Date.now() + '_' + i + '_' + Math.floor(Math.random() * 1000),
        name: samples[i].name,
        mode: samples[i].mode,
        score: 0,
        answered: 0,
        correct: 0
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
        answered: 0,
        correct: 0
      };
    });
    saveState();
    render();
  }

  function isCategoryBlockedForPlayer(cat, playerId) {
    if (!playerId) return false;
    var lastCat = state.lastCategoryByPlayerId ? state.lastCategoryByPlayerId[playerId] : null;
    if (!lastCat || lastCat !== cat) return false;
    var cats = getOrderedSelectedCategories();
    var allExhausted = areAllSelectedCategoriesExhausted();
    var otherAvailable = cats.some(function (c) {
      return c !== cat && (allExhausted || getUnusedQuestionsForCategory(c).length > 0);
    });
    return otherAvailable;
  }

  function startQuiz(resetUsedForNewGame) {
    if (state.players.length < 1) return;
    var avail = getAvailableQuestions();
    if (avail.length === 0) return;
    clearRouletteTimer();

    for (var i = 0; i < state.players.length; i++) {
      state.players[i].score = 0;
      state.players[i].answered = 0;
      state.players[i].correct = 0;
    }

    state.phase = 'turnReady';
    state.currentRound = 1;
    state.turnIndex = 0;
    state.isTiebreaker = false;
    state.tiebreakerRound = 0;
    state.turnOrderIds = state.players.map(function (p) {
      return p.id;
    });
    if (resetUsedForNewGame) {
      state.usedQuestionIds = [];
    }
    state.lastCategoryByPlayerId = {};
    state.currentCategory = null;
    state.currentQuestionId = null;
    state.selectedOption = null;
    state.revealed = false;
    state.timeLeft = state.timerSeconds;
    state.timerPaused = false;

    saveState();
    render();
  }

  function startTiebreaker() {
    var leaders = getTiedLeaders();
    if (leaders.length < 2) return;
    clearRouletteTimer();
    state.phase = 'turnReady';
    state.isTiebreaker = true;
    state.tiebreakerRound += 1;
    state.turnOrderIds = leaders.map(function (p) {
      return p.id;
    });
    state.turnIndex = 0;
    state.currentCategory = null;
    state.currentQuestionId = null;
    state.selectedOption = null;
    state.revealed = false;
    state.timeLeft = state.timerSeconds;
    state.timerPaused = false;

    saveState();
    render();
  }

  function chooseCategory(cat) {
    if (state.phase !== 'chooseCategory' || isSpinningCategory) return;
    var activePlayerId = state.turnOrderIds[state.turnIndex];
    var allExhausted = areAllSelectedCategoriesExhausted();
    if (!allExhausted && getUnusedQuestionsForCategory(cat).length === 0) return;
    if (isCategoryBlockedForPlayer(cat, activePlayerId)) return;

    var q = pickQuestionFromCategory(cat, null);
    if (!q) return;

    state.currentCategory = q.category;
    state.currentQuestionId = q.id;
    state.selectedOption = null;
    state.revealed = false;
    state.timeLeft = state.timerSeconds;
    state.timerPaused = false;
    state.phase = 'playing';

    if (window.JogosNatal.Audio) window.JogosNatal.Audio.playSelect();
    saveState();
    render();
  }

  function spinCategoryRoulette() {
    if (state.phase !== 'chooseCategory' || isSpinningCategory || !rootEl) return;
    var cats = getOrderedSelectedCategories();
    if (cats.length === 0) return;

    var allExhausted = areAllSelectedCategoriesExhausted();
    var activePlayerId = state.turnOrderIds[state.turnIndex];
    var selectable = cats.filter(function (c) {
      var hasQ = allExhausted || getUnusedQuestionsForCategory(c).length > 0;
      return hasQ && !isCategoryBlockedForPlayer(c, activePlayerId);
    });
    if (selectable.length === 0) return;

    if (selectable.length === 1) {
      chooseCategory(selectable[0]);
      return;
    }

    clearRouletteTimer();
    isSpinningCategory = true;

    var spinBtn = rootEl.querySelector('[data-action="spin-category"]');
    var pickBtns = rootEl.querySelectorAll('[data-action="pick-category"]');
    if (spinBtn) {
      spinBtn.disabled = true;
      spinBtn.textContent = '🎡 Girando os temas...';
    }
    for (var i = 0; i < pickBtns.length; i++) {
      pickBtns[i].disabled = true;
    }

    var winnerCat = selectable[Math.floor(Math.random() * selectable.length)];
    // ~1.8s decelerating highlight across selectable category cards
    var delays = [55, 60, 65, 75, 85, 95, 110, 125, 145, 170, 200, 240, 290];
    var step = 0;
    var lastIdx = -1;
    var activeEl = null;

    function getCardEl(catName) {
      if (!rootEl) return null;
      var allBtns = rootEl.querySelectorAll('.cat-pick-btn');
      for (var k = 0; k < allBtns.length; k++) {
        if (allBtns[k].getAttribute('data-cat-name') === catName) return allBtns[k];
      }
      return null;
    }

    function runStep() {
      if (!rootEl || !isSpinningCategory || state.phase !== 'chooseCategory') {
        clearRouletteTimer();
        return;
      }

      if (activeEl) {
        activeEl.classList.remove('is-roulette-active');
      }

      if (step >= delays.length) {
        var winEl = getCardEl(winnerCat);
        if (winEl) {
          winEl.classList.add('is-roulette-winner');
        }
        if (window.JogosNatal.Audio) {
          window.JogosNatal.Audio.playSelect();
        }
        rouletteTimerId = setTimeout(function () {
          clearRouletteTimer();
          chooseCategory(winnerCat);
        }, 420);
        return;
      }

      var idx = Math.floor(Math.random() * selectable.length);
      if (idx === lastIdx) {
        idx = (idx + 1) % selectable.length;
      }
      // Avoid showing winner right before stopping on final 2 ticks when > 2 themes exist
      if (step >= delays.length - 2 && selectable.length > 2 && selectable[idx] === winnerCat) {
        idx = (idx + 1) % selectable.length;
      }
      lastIdx = idx;

      activeEl = getCardEl(selectable[idx]);
      if (activeEl) {
        activeEl.classList.add('is-roulette-active');
      }
      if (window.JogosNatal.Audio && window.JogosNatal.Audio.playTick) {
        window.JogosNatal.Audio.playTick(step / delays.length);
      }

      var wait = delays[step];
      step += 1;
      rouletteTimerId = setTimeout(runStep, wait);
    }

    runStep();
  }

  function changeTheme() {
    if (state.phase !== 'playing' || state.revealed) return;
    stopTimer();
    if (window.JogosNatal.Audio) window.JogosNatal.Audio.stopSpeech();
    if (state.currentQuestionId) {
      refundQuestionId(state.currentQuestionId);
    }
    state.currentQuestionId = null;
    state.currentCategory = null;
    state.selectedOption = null;
    state.revealed = false;
    state.timeLeft = state.timerSeconds;
    state.timerPaused = false;
    state.phase = 'chooseCategory';
    saveState();
    render();
  }

  function selectOption(optIndex) {
    if (state.phase !== 'playing' || state.revealed) return;
    if (optIndex < 0 || optIndex > 3) return;
    state.selectedOption = optIndex;
    saveState();
    if (window.JogosNatal.Audio) window.JogosNatal.Audio.playSelect();
    render();
  }

  function confirmAnswer() {
    if (state.phase !== 'playing' || state.revealed || state.selectedOption === null) return;
    var q = getQuestionById(state.currentQuestionId);
    var player = getPlayerById(state.turnOrderIds[state.turnIndex]);
    if (!q || !player) return;

    stopTimer();
    state.revealed = true;
    state.lastCategoryByPlayerId[player.id] = q.category;
    player.answered += 1;
    var isCorrect = state.selectedOption === q.answerIndex;
    if (isCorrect) {
      player.score += 1;
      player.correct += 1;
      if (window.JogosNatal.Audio) window.JogosNatal.Audio.playCorrect();
    } else {
      if (window.JogosNatal.Audio) window.JogosNatal.Audio.playWrong();
    }

    saveState();
    render();
  }

  function swapQuestion() {
    if (state.phase !== 'playing' || state.revealed) return;
    var oldId = state.currentQuestionId;
    var cat = state.currentCategory;
    if (!cat && oldId) {
      var prev = getQuestionById(oldId);
      if (prev) cat = prev.category;
    }
    if (!cat) return;

    var q = pickQuestionFromCategory(cat, oldId);
    if (!q) return;
    state.currentQuestionId = q.id;
    state.currentCategory = q.category;
    state.selectedOption = null;
    state.timeLeft = state.timerSeconds;
    state.timerPaused = false;
    saveState();
    render();
  }

  function speakCurrentQuestion() {
    var q = getQuestionById(state.currentQuestionId);
    if (!q || !window.JogosNatal.Audio) return;
    var parts = [
      q.question,
      'A: ' + q.options[0],
      'B: ' + q.options[1],
      'C: ' + q.options[2],
      'D: ' + q.options[3]
    ];
    window.JogosNatal.Audio.speak(parts.join('. '), { force: true, rate: 0.96 });
  }

  function advanceTurn() {
    if (state.phase !== 'playing' || !state.revealed) return;
    if (window.JogosNatal.Audio) window.JogosNatal.Audio.stopSpeech();

    var nextTurn = state.turnIndex + 1;
    if (nextTurn < state.turnOrderIds.length) {
      state.turnIndex = nextTurn;
      state.currentCategory = null;
      state.currentQuestionId = null;
      state.selectedOption = null;
      state.revealed = false;
      state.timeLeft = state.timerSeconds;
      state.timerPaused = false;
      state.phase = 'turnReady';
      saveState();
      render();
      return;
    }

    // End of round (regular or tiebreaker)
    if (state.isTiebreaker) {
      var leaders = getTiedLeaders();
      state.phase = 'podium';
      if (leaders.length === 1) {
        state.isTiebreaker = false;
      }
      saveState();
      render();
      celebratePodium();
      return;
    }

    if (state.currentRound < state.totalRounds) {
      state.phase = 'roundEnd';
      saveState();
      render();
    } else {
      state.phase = 'podium';
      saveState();
      render();
      celebratePodium();
    }
  }

  function startNextRound() {
    if (state.phase !== 'roundEnd') return;
    state.currentRound += 1;
    state.phase = 'turnReady';
    state.turnIndex = 0;
    state.turnOrderIds = state.players.map(function (p) {
      return p.id;
    });
    state.currentCategory = null;
    state.currentQuestionId = null;
    state.selectedOption = null;
    state.revealed = false;
    state.timeLeft = state.timerSeconds;
    state.timerPaused = false;
    saveState();
    render();
  }

  function celebratePodium() {
    setTimeout(function () {
      if (window.JogosNatal.Audio) window.JogosNatal.Audio.playFanfare();
      if (window.JogosNatal.Confetti) window.JogosNatal.Confetti.launch(4200);
    }, 100);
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

  function renderTurnBannerHtml(activePlayer) {
    return [
      '<div class="quiz-turn-banner turn-local">',
      '  <span class="turn-label">Vez de:</span>',
      avatarHtml(activePlayer, 'avatar-md'),
      '  <span class="turn-name">' + escapeHtml(activePlayer.name) + '</span>',
      '</div>'
    ].join('\n');
  }

  // =========================================================
  // Render Setup Screen
  // =========================================================
  function renderSetupHtml() {
    var allCats = getAllCategories();
    var customs = loadCustomQuestions();
    var availCount = getAvailableQuestions().length;
    var totalNeeded = state.players.length * state.totalRounds;
    var notEnough = state.players.length > 0 && totalNeeded > availCount;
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
            '    <button type="button" class="icon-btn" data-action="move-up" data-idx="' + idx + '" aria-label="Subir"' + (idx === 0 ? ' disabled' : '') + '>▲</button>',
            '    <button type="button" class="icon-btn" data-action="move-down" data-idx="' + idx + '" aria-label="Descer"' + (idx === state.players.length - 1 ? ' disabled' : '') + '>▼</button>',
            '    <button type="button" class="icon-btn icon-btn-del" data-action="remove-player" data-id="' + escapeHtml(p.id) + '" aria-label="Remover">✕</button>',
            '  </div>',
            '</div>'
          ].join('');
        })
        .join('');
    }

    var roundQuickBtns = [3, 5, 8, 10]
      .map(function (r) {
        var active = state.totalRounds === r ? ' is-active' : '';
        return '<button type="button" class="mode-pill' + active + '" data-action="set-rounds" data-rounds="' + r + '">' + r + ' rodadas</button>';
      })
      .join('');

    var timerBtns = [
      { v: 0, label: 'Sem limite (recomendado)' },
      { v: 30, label: '30s' },
      { v: 45, label: '45s' },
      { v: 60, label: '60s' }
    ]
      .map(function (t) {
        var active = state.timerSeconds === t.v ? ' is-active' : '';
        return '<button type="button" class="mode-pill' + active + '" data-action="set-timer" data-timer="' + t.v + '">' + t.label + '</button>';
      })
      .join('');

    var catCheckboxes = allCats
      .map(function (cat) {
        var checked = state.selectedCategories.indexOf(cat) !== -1;
        var countCat = getQuestionsForCategory(cat).length;
        var meta = getCategoryMeta(cat);
        return (
          '<label class="cat-chip' + (checked ? ' is-checked' : '') + '">' +
          '  <input type="checkbox" data-cat="' + escapeHtml(cat) + '"' + (checked ? ' checked' : '') + '>' +
          '  <span>' + meta.icon + ' ' + escapeHtml(cat) + ' <em>(' + countCat + ')</em></span>' +
          '</label>'
        );
      })
      .join('');

    var customListHtml = customs
      .map(function (cq) {
        return (
          '<div class="custom-q-item">' +
          '  <div><strong>' + escapeHtml(cq.question) + '</strong><br><small>Resposta: ' + escapeHtml(cq.options[cq.answerIndex]) + '</small></div>' +
          '  <button type="button" class="icon-btn icon-btn-del" data-action="del-custom-q" data-id="' + escapeHtml(cq.id) + '" aria-label="Remover pergunta">✕</button>' +
          '</div>'
        );
      })
      .join('');

    return [
      '<div class="quiz-setup">',
      '  <div class="setup-header">',
      '    <h1>Quiz de Conhecimento Geral — Estilo Perguntados</h1>',
      '    <p>Na sua vez, cada jogador ou dupla escolhe o tema da pergunta (ou gira o Tema Surpresa!) e responde em voz alta ou pelo chat.</p>',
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
      '          <input type="text" id="quizPlayerNameInput" class="input" maxlength="32" placeholder="Nome (ex.: Vovó Maria, Dupla Pedro e Bia)">',
      '          <button type="button" class="btn btn-green" data-action="add-player">+ Adicionar</button>',
      '        </div>',
      '      </div>',
      '      <div class="setup-players-list">' + playersHtml + '</div>',
      '    </section>',
      '    <section class="card setup-card">',
      '      <h2>2. Configurações da Partida</h2>',
      '      <div class="setup-section">',
      '        <label class="field-label">Quantas rodadas?</label>',
      '        <div class="rounds-row">',
      '          <div class="mode-pills">' + roundQuickBtns + '</div>',
      '          <input type="number" id="quizRoundsInput" class="input input-rounds" min="1" max="20" value="' + state.totalRounds + '" aria-label="Número de rodadas">',
      '        </div>',
      '        <div class="rounds-summary' + (notEnough ? ' is-warn' : '') + '">',
      state.players.length > 0
        ? '<strong>' + state.players.length + ' ' + (state.players.length === 1 ? 'jogador' : 'jogadores') + ' × ' + state.totalRounds + ' ' + (state.totalRounds === 1 ? 'rodada' : 'rodadas') + ' = ' + totalNeeded + ' perguntas</strong> (disponíveis: ' + availCount + ')'
        : 'Perguntas disponíveis nos temas selecionados: <strong>' + availCount + '</strong>',
      notEnough
        ? '<br><span>Atenção: há menos perguntas únicas que o total necessário. Algumas poderão repetir ou reduza as rodadas / ative mais temas.</span>'
        : '',
      '        </div>',
      '      </div>',
      '      <div class="setup-section">',
      '        <label class="field-label">Tempo por pergunta</label>',
      '        <div class="mode-pills">' + timerBtns + '</div>',
      '      </div>',
      '      <div class="setup-section">',
      '        <label class="field-label">Temas (' + state.selectedCategories.length + ' de ' + allCats.length + ')</label>',
      '        <div class="cat-grid">' + catCheckboxes + '</div>',
      '      </div>',
      '      <div class="setup-section">',
      '        <button type="button" class="btn btn-sm btn-outline" data-action="toggle-custom-form">' + (customFormOpen ? '− Fechar' : '+ Adicionar Perguntas da Família') + (customs.length ? ' (' + customs.length + ')' : '') + '</button>',
      customFormOpen
        ? [
            '<div class="custom-q-panel">',
            '  <input type="text" id="cqText" class="input" placeholder="Pergunta (ex.: Em que ano foi a viagem pra praia?)">',
            '  <div class="cq-opts-grid">',
            '    <input type="text" id="cqOpt0" class="input" placeholder="Alternativa A">',
            '    <input type="text" id="cqOpt1" class="input" placeholder="Alternativa B">',
            '    <input type="text" id="cqOpt2" class="input" placeholder="Alternativa C">',
            '    <input type="text" id="cqOpt3" class="input" placeholder="Alternativa D">',
            '  </div>',
            '  <div class="cq-footer">',
            '    <label class="field-inline">Correta: <select id="cqAns" class="input"><option value="0">A</option><option value="1">B</option><option value="2">C</option><option value="3">D</option></select></label>',
            '    <button type="button" class="btn btn-sm btn-green" data-action="save-custom-q">Salvar pergunta</button>',
            '  </div>',
            customs.length ? '<div class="custom-q-list">' + customListHtml + '</div>' : '',
            '</div>'
          ].join('\n')
        : '',
      '      </div>',
      '    </section>',
      '  </div>',
      '  <div class="setup-start-bar">',
      '    <button type="button" class="btn btn-primary btn-xl" data-action="start-quiz"' + (canStart ? '' : ' disabled') + '>▶ Começar o Quiz!</button>',
      '  </div>',
      '</div>'
    ].join('\n');
  }

  // =========================================================
  // Render Turn Ready Screen ("Vez de [Nome] — Pronto!")
  // =========================================================
  function renderTurnReadyHtml() {
    var activePlayer = getPlayerById(state.turnOrderIds[state.turnIndex]);
    if (!activePlayer) {
      return '<div class="card"><p>Não foi possível identificar o jogador da vez.</p><button type="button" class="btn btn-primary" data-action="back-setup">Voltar à configuração</button></div>';
    }

    var roundBadge = state.isTiebreaker
      ? '⚡ DESEMPATE ' + state.tiebreakerRound
      : 'Rodada ' + state.currentRound + ' de ' + state.totalRounds;
    var standings = getSortedStandings();
    return [
      '<div class="quiz-layout">',
      '  <section class="quiz-stage">',
      '    <div class="quiz-top-bar">',
      '      <span class="quiz-round-badge">' + roundBadge + ' • Turno ' + (state.turnIndex + 1) + ' de ' + state.turnOrderIds.length + '</span>',
      '      <span class="quiz-cat-badge">📣 Prepare-se!</span>',
      '    </div>',
      '    <div class="turn-ready-card ready-local">',
      '      <div class="tr-kicker">Agora é a vez de:</div>',
      avatarHtml(activePlayer, 'avatar-lg'),
      '      <h2 class="tr-name">' + escapeHtml(activePlayer.name) + '</h2>',
      '      <p class="tr-tip">Quando <strong>' + escapeHtml(activePlayer.name) + '</strong> estiver pronto(a), clique no botão abaixo para escolher o tema!</p>',
      '      <button type="button" class="btn btn-primary btn-xl" data-action="turn-ready-go">✅ Pronto! Escolher Tema →</button>',
      '      <div class="tr-sub-actions">',
      '        <button type="button" class="btn btn-sm btn-outline-danger" data-action="back-setup">Configurar</button>',
      '      </div>',
      '    </div>',
      '  </section>',
      '  <aside class="quiz-sidebar">',
      '    <div class="ranking-card">',
      '      <h3>🏆 Ranking ao Vivo</h3>',
      '      <div class="ranking-list">' + renderStandingsRowsHtml(standings, activePlayer.id) + '</div>',
      '    </div>',
      '  </aside>',
      '</div>'
    ].join('\n');
  }

  // =========================================================
  // Render Choose Category Screen (Perguntados Style)
  // =========================================================
  function renderChooseCategoryHtml() {
    var activePlayer = getPlayerById(state.turnOrderIds[state.turnIndex]);
    if (!activePlayer) {
      return '<div class="card"><p>Não foi possível identificar o jogador da vez.</p><button type="button" class="btn btn-primary" data-action="back-setup">Voltar à configuração</button></div>';
    }

    var roundBadge = state.isTiebreaker
      ? '⚡ DESEMPATE ' + state.tiebreakerRound
      : 'Rodada ' + state.currentRound + ' de ' + state.totalRounds;

    var cats = getOrderedSelectedCategories();
    var allExhausted = areAllSelectedCategoriesExhausted();
    var standings = getSortedStandings();

    var cardsHtml = cats
      .map(function (cat, idx) {
        var meta = getCategoryMeta(cat);
        var unusedCount = getUnusedQuestionsForCategory(cat).length;
        var totalCat = getQuestionsForCategory(cat).length;
        var isEmpty = !allExhausted && unusedCount === 0;
        var isBlocked = !isEmpty && isCategoryBlockedForPlayer(cat, activePlayer.id);
        var isDisabled = isEmpty || isBlocked;
        var countLabel = isBlocked
          ? 'Última rodada (bloqueado)'
          : allExhausted
            ? 'Modo repetição (' + totalCat + ')'
            : isEmpty
              ? 'Esgotado'
              : unusedCount === 1
                ? '1 disponível'
                : unusedCount + ' disponíveis';
        var keyHint = idx < 8 ? '<span class="cp-key">' + (idx + 1) + '</span>' : '';
        return [
          '<button type="button" class="cat-pick-btn ' + meta.colorClass + (isEmpty ? ' is-empty' : '') + (isBlocked ? ' is-blocked' : '') + '" data-action="pick-category" data-cat-name="' + escapeHtml(cat) + '"' + (isDisabled ? ' disabled' : '') + '>',
          keyHint,
          '  <span class="cp-icon" aria-hidden="true">' + meta.icon + '</span>',
          '  <span class="cp-title">' + escapeHtml(cat) + '</span>',
          '  <span class="cp-count">' + countLabel + '</span>',
          '</button>'
        ].join('');
      })
      .join('');

    return [
      '<div class="quiz-layout">',
      '  <section class="quiz-stage">',
      '    <div class="quiz-top-bar">',
      '      <span class="quiz-round-badge">' + roundBadge + ' • Turno ' + (state.turnIndex + 1) + ' de ' + state.turnOrderIds.length + '</span>',
      '      <span class="quiz-cat-badge">🎯 Escolha do Tema</span>',
      '    </div>',
      renderTurnBannerHtml(activePlayer),
      '    <div class="quiz-category-card">',
      '      <div class="cat-pick-header">',
      '        <h2>Qual tema você escolhe?</h2>',
      allExhausted
        ? '        <p class="cat-pick-warn">Todas as perguntas inéditas dos temas selecionados já foram usadas! Liberamos todos os temas novamente para vocês continuarem jogando.</p>'
        : '        <p>Clique no tema escolhido por <strong>' + escapeHtml(activePlayer.name) + '</strong> (ou pressione 1–' + Math.min(8, cats.length) + ').</p>',
      '      </div>',
      '      <div class="category-picker-grid">' + cardsHtml + '</div>',
      '      <div class="cat-pick-footer">',
      '        <button type="button" class="btn btn-gold btn-lg" data-action="spin-category">🎲 Tema Surpresa (Girar Roleta!)</button>',
      '        <button type="button" class="btn btn-sm btn-outline-danger" data-action="back-setup">Configurar</button>',
      '      </div>',
      '      <div class="cat-pick-shortcut">Atalho: tecla Espaço para girar a roleta de temas</div>',
      '    </div>',
      '  </section>',
      '  <aside class="quiz-sidebar">',
      '    <div class="ranking-card">',
      '      <h3>🏆 Ranking ao Vivo</h3>',
      '      <div class="ranking-list">' + renderStandingsRowsHtml(standings, activePlayer.id) + '</div>',
      '    </div>',
      '  </aside>',
      '</div>'
    ].join('\n');
  }

  // =========================================================
  // Render Gameplay Screen
  // =========================================================
  function renderPlayingHtml() {
    var activePlayer = getPlayerById(state.turnOrderIds[state.turnIndex]);
    var q = getQuestionById(state.currentQuestionId);
    if (!activePlayer || !q) {
      return '<div class="card"><p>Não foi possível carregar a pergunta atual.</p><button type="button" class="btn btn-primary" data-action="back-setup">Voltar à configuração</button></div>';
    }

    var meta = getCategoryMeta(q.category);
    var isLastTurnInRound = state.turnIndex + 1 >= state.turnOrderIds.length;
    var isLastRound = !state.isTiebreaker && state.currentRound >= state.totalRounds;
    var nextBtnLabel = 'Próximo Jogador →';
    if (isLastTurnInRound) {
      if (state.isTiebreaker) nextBtnLabel = 'Ver Resultado do Desempate 🏆';
      else if (isLastRound) nextBtnLabel = 'Ver Pódio Final 🏆';
      else nextBtnLabel = 'Ver Ranking da Rodada →';
    }

    var roundBadge = state.isTiebreaker
      ? '⚡ DESEMPATE ' + state.tiebreakerRound
      : 'Rodada ' + state.currentRound + ' de ' + state.totalRounds;

    var optionsHtml = q.options
      .map(function (optText, idx) {
        var cls = 'quiz-option';
        if (state.revealed) {
          if (idx === q.answerIndex) cls += ' is-correct';
          else if (idx === state.selectedOption && idx !== q.answerIndex) cls += ' is-wrong';
          else cls += ' is-dim';
        } else if (idx === state.selectedOption) {
          cls += ' is-selected';
        }
        var statusTag = '';
        if (state.revealed && idx === q.answerIndex) statusTag = '<span class="opt-mark">✓</span>';
        else if (state.revealed && idx === state.selectedOption && idx !== q.answerIndex) statusTag = '<span class="opt-mark">✕</span>';
        return (
          '<button type="button" class="' + cls + '" data-action="select-opt" data-opt="' + idx + '"' + (state.revealed ? ' disabled' : '') + '>' +
          '  <span class="opt-letter">' + OPTION_LETTERS[idx] + '</span>' +
          '  <span class="opt-text">' + escapeHtml(optText) + '</span>' +
          statusTag +
          '</button>'
        );
      })
      .join('');

    var feedbackHtml = '';
    if (state.revealed) {
      var gotRight = state.selectedOption === q.answerIndex;
      feedbackHtml = [
        '<div class="quiz-feedback ' + (gotRight ? 'is-right' : 'is-wrong') + '">',
        '  <div class="qf-title">' + (gotRight ? '✅ Acertou! +1 ponto para ' + escapeHtml(activePlayer.name) + '!' : '❌ Não foi dessa vez! A resposta correta é ' + OPTION_LETTERS[q.answerIndex] + '.') + '</div>',
        q.explanation ? '  <div class="qf-exp">' + escapeHtml(q.explanation) + '</div>' : '',
        '</div>'
      ].join('\n');
    }

    var standings = getSortedStandings();

    var timerHtml = '';
    if (state.timerSeconds > 0 && !state.revealed) {
      timerHtml = [
        '<div class="quiz-timer' + (state.timeLeft <= 8 ? ' is-urgent' : '') + '" id="quizTimerBox">',
        '  <span id="quizTimerValue">' + state.timeLeft + 's</span>',
        '  <button type="button" class="timer-btn" data-action="toggle-pause">' + (state.timerPaused ? '▶' : '⏸') + '</button>',
        '</div>'
      ].join('');
    }

    return [
      '<div class="quiz-layout">',
      '  <section class="quiz-stage">',
      '    <div class="quiz-top-bar">',
      '      <span class="quiz-round-badge">' + roundBadge + ' • Turno ' + (state.turnIndex + 1) + ' de ' + state.turnOrderIds.length + '</span>',
      timerHtml,
      '      <span class="quiz-cat-badge cat-pill ' + meta.colorClass + '">' + meta.icon + ' ' + escapeHtml(q.category) + '</span>',
      '    </div>',
      renderTurnBannerHtml(activePlayer),
      '    <div class="quiz-question-card">',
      '      <h2 class="quiz-question-text">' + escapeHtml(q.question) + '</h2>',
      '      <div class="quiz-options-grid">' + optionsHtml + '</div>',
      feedbackHtml,
      '      <div class="quiz-action-row">',
      !state.revealed
        ? '        <button type="button" class="btn btn-primary btn-lg" data-action="confirm-answer"' + (state.selectedOption === null ? ' disabled' : '') + '>Confirmar Resposta (Enter)</button>'
        : '        <button type="button" class="btn btn-green btn-lg" data-action="next-turn">' + nextBtnLabel + '</button>',
      '        <div class="quiz-util-btns">',
      '          <button type="button" class="btn btn-sm btn-outline" data-action="speak-q">🔊 Ler Pergunta</button>',
      !state.revealed
        ? '          <button type="button" class="btn btn-sm btn-outline" data-action="swap-q">🔄 Trocar Pergunta</button>'
        : '',
      !state.revealed
        ? '          <button type="button" class="btn btn-sm btn-outline" data-action="change-theme">↩ Trocar Tema</button>'
        : '',
      '          <button type="button" class="btn btn-sm btn-outline-danger" data-action="back-setup">Configurar</button>',
      '        </div>',
      '      </div>',
      '    </div>',
      '  </section>',
      '  <aside class="quiz-sidebar">',
      '    <div class="ranking-card">',
      '      <h3>🏆 Ranking ao Vivo</h3>',
      '      <div class="ranking-list">' + renderStandingsRowsHtml(standings, activePlayer.id) + '</div>',
      '    </div>',
      '  </aside>',
      '</div>'
    ].join('\n');
  }

  // =========================================================
  // Render End-of-Round Interstitial
  // =========================================================
  function renderRoundEndHtml() {
    var standings = getSortedStandings();
    return [
      '<div class="quiz-interstitial">',
      '  <div class="interstitial-card">',
      '    <div class="inter-kicker">Fim da Rodada ' + state.currentRound + ' de ' + state.totalRounds + '</div>',
      '    <h2>Ranking Atual</h2>',
      '    <div class="inter-standings">' + renderStandingsRowsHtml(standings, null) + '</div>',
      '    <button type="button" class="btn btn-primary btn-xl" data-action="next-round">Iniciar Rodada ' + (state.currentRound + 1) + ' →</button>',
      '  </div>',
      '</div>'
    ].join('\n');
  }

  // =========================================================
  // Render Podium & Tiebreaker
  // =========================================================
  function renderPodiumHtml() {
    var standings = getSortedStandings();
    var leaders = getTiedLeaders();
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
        var pct = p.answered > 0 ? Math.round((p.correct / p.answered) * 100) : 0;
        return [
          '<tr>',
          '  <td><strong>' + entry.rank + 'º</strong></td>',
          '  <td><div class="table-player">' + avatarHtml(p, 'avatar-xs') + '<span>' + escapeHtml(p.name) + '</span></div></td>',
          '  <td><strong>' + p.score + '</strong></td>',
          '  <td>' + p.correct + ' / ' + p.answered + ' (' + pct + '%)</td>',
          '</tr>'
        ].join('');
      })
      .join('');

    var headlineHtml = isTie
      ? '<h1 class="podium-title">Empate no 1º Lugar!</h1>' +
        '<p class="podium-sub">Empatados com <strong>' + leaders[0].score + ' pts</strong>: ' + escapeHtml(leaders.map(function (l) { return l.name; }).join(', ')) + '</p>'
      : '<h1 class="podium-title">🏆 Campeão: ' + escapeHtml(leaders[0] ? leaders[0].name : '') + '!</h1>' +
        '<p class="podium-sub">Parabéns a toda a família pela participação! 🌟</p>';

    return [
      '<div class="quiz-podium">',
      headlineHtml,
      '  <div class="podium-stage">' + podiumCols + '</div>',
      isTie
        ? '  <div class="tiebreaker-cta"><button type="button" class="btn btn-gold btn-xl" data-action="start-tiebreaker">⚡ Rodada de Desempate (Morte Súbita)</button></div>'
        : '',
      '  <div class="card podium-table-card">',
      '    <h3>Classificação Completa</h3>',
      '    <div class="table-wrap">',
      '      <table class="standings-table">',
      '        <thead><tr><th>Pos.</th><th>Participante</th><th>Pontos</th><th>Acertos</th></tr></thead>',
      '        <tbody>' + tableRows + '</tbody>',
      '      </table>',
      '    </div>',
      '  </div>',
      '  <div class="podium-actions">',
      '    <button type="button" class="btn btn-primary btn-lg" data-action="play-again">🔁 Nova Partida (mesmos jogadores)</button>',
      '    <button type="button" class="btn btn-outline btn-lg" data-action="back-setup">⚙️ Configurar Novo Quiz</button>',
      '  </div>',
      '</div>'
    ].join('\n');
  }

  // =========================================================
  // Render & Event Binding
  // =========================================================
  function render() {
    if (!rootEl) return;
    stopTimer();

    if (state.phase === 'setup') {
      rootEl.innerHTML = renderSetupHtml();
    } else if (state.phase === 'turnReady') {
      rootEl.innerHTML = renderTurnReadyHtml();
    } else if (state.phase === 'chooseCategory') {
      rootEl.innerHTML = renderChooseCategoryHtml();
    } else if (state.phase === 'playing') {
      rootEl.innerHTML = renderPlayingHtml();
      startTimerIfNeeded();
    } else if (state.phase === 'roundEnd') {
      rootEl.innerHTML = renderRoundEndHtml();
    } else if (state.phase === 'podium') {
      rootEl.innerHTML = renderPodiumHtml();
    }

    bindEvents();
  }

  function bindEvents() {
    if (!rootEl) return;

    var actionButtons = rootEl.querySelectorAll('[data-action]');
    for (var i = 0; i < actionButtons.length; i++) {
      actionButtons[i].addEventListener('click', handleAction);
    }

    var nameInput = document.getElementById('quizPlayerNameInput');
    if (nameInput) {
      nameInput.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          addPlayer(nameInput.value, 'presencial');
          var nextEl = document.getElementById('quizPlayerNameInput');
          if (nextEl) nextEl.focus();
        }
      });
    }

    var roundsInput = document.getElementById('quizRoundsInput');
    if (roundsInput) {
      roundsInput.addEventListener('change', function () {
        state.totalRounds = Math.max(1, Math.min(20, parseInt(roundsInput.value, 10) || 5));
        saveState();
        render();
      });
    }

    var catInputs = rootEl.querySelectorAll('input[data-cat]');
    for (var c = 0; c < catInputs.length; c++) {
      catInputs[c].addEventListener('change', function (ev) {
        var cat = ev.target.getAttribute('data-cat');
        var idx = state.selectedCategories.indexOf(cat);
        if (ev.target.checked && idx === -1) {
          state.selectedCategories.push(cat);
        } else if (!ev.target.checked && idx !== -1) {
          state.selectedCategories.splice(idx, 1);
        }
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
        var input = document.getElementById('quizPlayerNameInput');
        if (input) {
          addPlayer(input.value, 'presencial');
          var nextEl = document.getElementById('quizPlayerNameInput');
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
      case 'set-rounds':
        state.totalRounds = parseInt(btn.getAttribute('data-rounds'), 10) || 5;
        saveState();
        render();
        break;
      case 'set-timer':
        state.timerSeconds = parseInt(btn.getAttribute('data-timer'), 10) || 0;
        saveState();
        render();
        break;
      case 'toggle-custom-form':
        customFormOpen = !customFormOpen;
        render();
        break;
      case 'save-custom-q': {
        var qText = (document.getElementById('cqText') || {}).value || '';
        var o0 = (document.getElementById('cqOpt0') || {}).value || '';
        var o1 = (document.getElementById('cqOpt1') || {}).value || '';
        var o2 = (document.getElementById('cqOpt2') || {}).value || '';
        var o3 = (document.getElementById('cqOpt3') || {}).value || '';
        var ans = parseInt((document.getElementById('cqAns') || {}).value, 10) || 0;
        if (!qText.trim() || !o0.trim() || !o1.trim() || !o2.trim() || !o3.trim()) {
          alert('Preencha a pergunta e todas as 4 alternativas.');
          return;
        }
        var list = loadCustomQuestions();
        list.push({
          id: 'fam-' + Date.now(),
          category: 'Família (Personalizadas)',
          difficulty: 'facil',
          question: qText.trim(),
          options: [o0.trim(), o1.trim(), o2.trim(), o3.trim()],
          answerIndex: ans,
          explanation: 'Pergunta especial criada pela família!'
        });
        saveCustomQuestions(list);
        if (state.selectedCategories.indexOf('Família (Personalizadas)') === -1) {
          state.selectedCategories.push('Família (Personalizadas)');
        }
        saveState();
        render();
        break;
      }
      case 'del-custom-q': {
        var delId = btn.getAttribute('data-id');
        var updated = loadCustomQuestions().filter(function (cq) {
          return cq.id !== delId;
        });
        saveCustomQuestions(updated);
        if (updated.length === 0) {
          state.selectedCategories = state.selectedCategories.filter(function (c) {
            return c !== 'Família (Personalizadas)';
          });
        }
        saveState();
        render();
        break;
      }
      case 'start-quiz':
        startQuiz(true);
        break;
      case 'play-again':
        startQuiz(false);
        break;
      case 'start-tiebreaker':
        startTiebreaker();
        break;
      case 'turn-ready-go':
        state.phase = 'chooseCategory';
        if (window.JogosNatal.Audio) window.JogosNatal.Audio.playSelect();
        saveState();
        render();
        break;
      case 'pick-category':
        chooseCategory(btn.getAttribute('data-cat-name'));
        break;
      case 'spin-category':
        spinCategoryRoulette();
        break;
      case 'change-theme':
        changeTheme();
        break;
      case 'back-setup':
        clearRouletteTimer();
        stopTimer();
        if (window.JogosNatal.Audio) window.JogosNatal.Audio.stopSpeech();
        state.phase = 'setup';
        saveState();
        render();
        break;
      case 'select-opt':
        selectOption(parseInt(btn.getAttribute('data-opt'), 10));
        break;
      case 'confirm-answer':
        confirmAnswer();
        break;
      case 'next-turn':
        advanceTurn();
        break;
      case 'next-round':
        startNextRound();
        break;
      case 'swap-q':
        swapQuestion();
        break;
      case 'speak-q':
        speakCurrentQuestion();
        break;
      case 'toggle-pause':
        state.timerPaused = !state.timerPaused;
        saveState();
        render();
        break;
    }
  }

  function mount(container) {
    rootEl = container;
    if (state.phase === 'setup' && state.players.length === 0 && window.JogosNatal.Roster && window.JogosNatal.Roster.getAll().length > 0) {
      syncPlayersFromRoster();
      return;
    }
    render();
  }

  function unmount() {
    clearRouletteTimer();
    stopTimer();
    if (window.JogosNatal.Audio) window.JogosNatal.Audio.stopSpeech();
    rootEl = null;
  }

  function handleKeyDown(ev) {
    if (state.phase === 'turnReady' && (ev.key === 'Enter' || ev.code === 'Space')) {
      ev.preventDefault();
      state.phase = 'chooseCategory';
      if (window.JogosNatal.Audio) window.JogosNatal.Audio.playSelect();
      saveState();
      render();
      return true;
    }

    if (state.phase === 'chooseCategory') {
      if (isSpinningCategory) return false;
      var key = ev.key || '';
      if (ev.code === 'Space' || key === ' ') {
        ev.preventDefault();
        spinCategoryRoulette();
        return true;
      }
      if (/^[1-8]$/.test(key)) {
        var idx = parseInt(key, 10) - 1;
        var cats = getOrderedSelectedCategories();
        if (idx >= 0 && idx < cats.length) {
          var targetCat = cats[idx];
          var curPId = state.turnOrderIds[state.turnIndex];
          var hasQ = areAllSelectedCategoriesExhausted() || getUnusedQuestionsForCategory(targetCat).length > 0;
          if (hasQ && !isCategoryBlockedForPlayer(targetCat, curPId)) {
            ev.preventDefault();
            chooseCategory(targetCat);
            return true;
          }
        }
      }
      return false;
    }

    if (state.phase === 'playing') {
      var k = (ev.key || '').toLowerCase();
      if (!state.revealed) {
        if (k === 'a' || k === '1') { ev.preventDefault(); selectOption(0); return true; }
        if (k === 'b' || k === '2') { ev.preventDefault(); selectOption(1); return true; }
        if (k === 'c' || k === '3') { ev.preventDefault(); selectOption(2); return true; }
        if (k === 'd' || k === '4') { ev.preventDefault(); selectOption(3); return true; }
        if (ev.key === 'Enter' && state.selectedOption !== null) {
          ev.preventDefault();
          confirmAnswer();
          return true;
        }
      } else {
        if (ev.key === 'Enter' || ev.code === 'Space') {
          ev.preventDefault();
          advanceTurn();
          return true;
        }
      }
    } else if (state.phase === 'roundEnd' && (ev.key === 'Enter' || ev.code === 'Space')) {
      ev.preventDefault();
      startNextRound();
      return true;
    }
    return false;
  }

  window.JogosNatal.Quiz = {
    mount: mount,
    unmount: unmount,
    handleKeyDown: handleKeyDown,
    hasSavedProgress: hasSavedProgress
  };
})();
