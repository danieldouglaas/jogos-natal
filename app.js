(function () {
  'use strict';

  window.JogosNatal = window.JogosNatal || {};

  var currentView = 'home'; // 'home' | 'bingo' | 'quiz' | 'adivinhe' | 'mimica'
  var rosterModalOpen = false;
  var pendingPhotoData = '';
  var viewRoot = null;
  var btnHome = null;
  var btnNavMenu = null;
  var btnSound = null;
  var btnVoice = null;
  var btnFullscreen = null;

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function updateAudioButtons() {
    var audio = window.JogosNatal.Audio;
    if (!audio) return;

    var sOn = audio.isSoundEnabled();
    btnSound.textContent = sOn ? '🔊 Sons: Ligado' : '🔇 Sons: Mudo';
    btnSound.setAttribute('aria-pressed', sOn ? 'true' : 'false');
    btnSound.classList.toggle('is-off', !sOn);

    var vOn = audio.isVoiceEnabled();
    btnVoice.textContent = vOn ? '🗣️ Voz: Ligada' : '🤐 Voz: Desligada';
    btnVoice.setAttribute('aria-pressed', vOn ? 'true' : 'false');
    btnVoice.classList.toggle('is-off', !vOn);
  }

  function updateFullscreenButton() {
    var isFull = Boolean(document.fullscreenElement);
    btnFullscreen.textContent = isFull ? '🗗 Sair Tela Cheia' : '⛶ Tela Cheia';
  }

  function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(function () {});
        }
      } else if (document.exitFullscreen) {
        document.exitFullscreen().catch(function () {});
      }
    } catch (e) {
      // ignore fullscreen errors
    }
  }

  function renderRosterModalHtml() {
    var R = window.JogosNatal.Roster;
    var roster = R ? R.getAll() : [];
    var listHtml = '';
    if (roster.length === 0) {
      listHtml =
        '<div class="empty-players">' +
        '  <p>Nenhum participante cadastrado ainda. Adicione a família uma vez e eles aparecem em <strong>todos os jogos</strong>!</p>' +
        '  <button type="button" class="btn btn-sm btn-outline" id="rosterSamplesBtn">Carregar exemplo (6 pessoas)</button>' +
        '</div>';
    } else {
      listHtml = roster.map(function (p, idx) {
        var avatar = R ? R.renderAvatarHtml(p.id, p.name, 'avatar-sm') : '';
        return [
          '<div class="setup-player-row">',
          '  <span class="sp-order">' + (idx + 1) + 'º</span>',
          avatar,
          '  <span class="sp-name">' + escapeHtml(p.name) + '</span>',
          '  <label class="btn btn-sm btn-outline photo-upload-btn" title="Adicionar ou trocar foto">📷 ' + (p.photo ? 'Trocar' : 'Foto') + '<input type="file" accept="image/*" hidden data-roster-photo="' + escapeHtml(p.id) + '"></label>',
          '  <div class="sp-controls">',
          '    <button type="button" class="icon-btn" data-roster-up="' + idx + '"' + (idx === 0 ? ' disabled' : '') + '>▲</button>',
          '    <button type="button" class="icon-btn" data-roster-down="' + idx + '"' + (idx === roster.length - 1 ? ' disabled' : '') + '>▼</button>',
          '    <button type="button" class="icon-btn icon-btn-del" data-roster-del="' + escapeHtml(p.id) + '">✕</button>',
          '  </div>',
          '</div>'
        ].join('');
      }).join('');
    }

    var previewHtml = pendingPhotoData
      ? '<img class="player-avatar avatar-sm" src="' + pendingPhotoData + '" alt="Prévia">'
      : '<span class="player-avatar avatar-sm is-initial" style="background:#D6CCC2;color:#57534E;">👤</span>';

    return [
      '<div class="modal-backdrop" id="rosterModalBackdrop">',
      '  <div class="modal-panel modal-md" role="dialog" aria-modal="true" aria-labelledby="rosterModalTitle">',
      '    <div class="modal-header">',
      '      <div>',
      '        <h2 id="rosterModalTitle">👥 Participantes da Família (' + roster.length + ')</h2>',
      '        <p class="modal-subtitle">Adicione apenas o nome (e uma foto opcional). Eles já entram automaticamente em todos os jogos!</p>',
      '      </div>',
      '      <button type="button" class="modal-close" id="rosterCloseBtn" aria-label="Fechar">✕</button>',
      '    </div>',
      '    <div class="modal-body">',
      '      <div class="add-player-form add-player-simple">',
      '        <div class="roster-add-row">',
      '          <label class="roster-photo-picker" title="Escolher foto opcional">' + previewHtml + '<input type="file" accept="image/*" hidden id="rosterPhotoInput"></label>',
      '          <input type="text" id="rosterNameInput" class="input" maxlength="32" placeholder="Nome do participante (ex.: Vovó Maria)">',
      '          <button type="button" class="btn btn-green" id="rosterAddBtn">+ Adicionar</button>',
      '        </div>',
      '        <small class="roster-photo-hint">Toque no círculo para adicionar uma foto (opcional).</small>',
      '      </div>',
      '      <div class="setup-players-list">' + listHtml + '</div>',
      roster.length > 0
        ? '      <div class="modal-actions" style="justify-content:space-between;">' +
          '        <button type="button" class="btn btn-sm btn-outline-danger" id="rosterClearBtn">Limpar lista</button>' +
          '        <button type="button" class="btn btn-primary" id="rosterDoneBtn">Pronto!</button>' +
          '      </div>'
        : '',
      '    </div>',
      '  </div>',
      '</div>'
    ].join('\n');
  }

  function renderHome() {
    var bingoSaved = window.JogosNatal.Bingo && window.JogosNatal.Bingo.hasSavedProgress();
    var quizSaved = window.JogosNatal.Quiz && window.JogosNatal.Quiz.hasSavedProgress();
    var adivinheSaved = window.JogosNatal.Adivinhe && window.JogosNatal.Adivinhe.hasSavedProgress();
    var mimicaSaved = window.JogosNatal.Mimica && window.JogosNatal.Mimica.hasSavedProgress();
    var roster = window.JogosNatal.Roster ? window.JogosNatal.Roster.getAll() : [];

    var rosterSummary = roster.length > 0
      ? '<span><strong>' + roster.length + ' ' + (roster.length === 1 ? 'participante' : 'participantes') + '</strong> prontos para todos os jogos</span>'
      : '<span>Cadastre a família uma vez e jogue tudo sem redigitar nomes</span>';

    viewRoot.innerHTML = [
      '<section class="home-screen">',
      '  <div class="home-hero">',
      '    <span class="home-badge">✨ Natal em Família • TV na Sala + Chamada de Vídeo</span>',
      '    <h1>Jogos de Natal em Família</h1>',
      '    <p>Escolha uma brincadeira para transmitir na TV. Quem está na sala participa sem precisar de celular!</p>',
      '    <div class="home-roster-bar">',
      '      <button type="button" class="btn btn-green btn-lg" id="btnOpenRoster">👥 Participantes (' + roster.length + ')</button>',
      '      <div class="home-roster-note">' + rosterSummary + '</div>',
      '    </div>',
      '  </div>',
      '  <div class="home-grid">',
      '    <button type="button" class="game-tile tile-bingo" id="tileBingo">',
      bingoSaved ? '      <span class="tile-status">⏳ Em andamento</span>' : '',
      '      <div class="tile-icon" aria-hidden="true">🎱</div>',
      '      <h2>Bingo Clássico (1 a 75)</h2>',
      '      <p>Painel na TV com giro de suspense (letra primeiro, depois número!) e voz. 4 cartelas por folha A4, PNG para WhatsApp ou interativa.</p>',
      '      <span class="tile-cta">' + (bingoSaved ? 'Continuar Bingo →' : 'Abrir Bingo →') + '</span>',
      '    </button>',
      '    <button type="button" class="game-tile tile-quiz" id="tileQuiz">',
      quizSaved ? '      <span class="tile-status">⏳ Em andamento</span>' : '',
      '      <div class="tile-icon" aria-hidden="true">🏆</div>',
      '      <h2>Quiz Perguntados</h2>',
      '      <p>Tela de "Pronto!", escolha de tema sem repetir na rodada seguinte, Tema Surpresa e 210 perguntas (30 por tema) + família!</p>',
      '      <span class="tile-cta">' + (quizSaved ? 'Continuar Quiz →' : 'Abrir Quiz →') + '</span>',
      '    </button>',
      '    <button type="button" class="game-tile tile-word" id="tileAdivinhe">',
      adivinheSaved ? '      <span class="tile-status">⏳ Em andamento</span>' : '',
      '      <div class="tile-icon" aria-hidden="true">🔤</div>',
      '      <h2>Adivinhe a Palavra</h2>',
      '      <p>Forca natalina com estrelas! Fale letras ou chute a palavra (+3 pts). 96 palavras em 6 temas + palavras da família!</p>',
      '      <span class="tile-cta">' + (adivinheSaved ? 'Continuar Jogo →' : 'Abrir Jogo →') + '</span>',
      '    </button>',
      '    <button type="button" class="game-tile tile-mimica" id="tileMimica">',
      mimicaSaved ? '      <span class="tile-status">⏳ Em andamento</span>' : '',
      '      <div class="tile-icon" aria-hidden="true">🎭</div>',
      '      <h2>Mímica em Dupla</h2>',
      '      <p>Sorteio de duplas, 4 desafios por cartinha (Objeto, Profissão, Ação e Lugar), 6 cards por A4, tempo por acerto e Grande Final!</p>',
      '      <span class="tile-cta">' + (mimicaSaved ? 'Continuar Mímica →' : 'Abrir Mímica →') + '</span>',
      '    </button>',
      '  </div>',
      '  <div class="home-tips">',
      '    <strong>💡 Dica rápida:</strong> Use <strong>Tela Cheia</strong> no topo e compartilhe esta janela no Google Meet ou Zoom para os parentes remotos acompanharem tudo junto com a sala.',
      '  </div>',
      '</section>',
      rosterModalOpen ? renderRosterModalHtml() : ''
    ].join('\n');

    var btnOpenRoster = document.getElementById('btnOpenRoster');
    if (btnOpenRoster) {
      btnOpenRoster.addEventListener('click', function () {
        pendingPhotoData = '';
        rosterModalOpen = true;
        renderHome();
      });
    }

    var tileBingo = document.getElementById('tileBingo');
    var tileQuiz = document.getElementById('tileQuiz');
    var tileAdivinhe = document.getElementById('tileAdivinhe');
    var tileMimica = document.getElementById('tileMimica');
    if (tileBingo) tileBingo.addEventListener('click', function () { navigate('bingo'); });
    if (tileQuiz) tileQuiz.addEventListener('click', function () { navigate('quiz'); });
    if (tileAdivinhe) tileAdivinhe.addEventListener('click', function () { navigate('adivinhe'); });
    if (tileMimica) tileMimica.addEventListener('click', function () { navigate('mimica'); });

    if (rosterModalOpen) bindRosterModalEvents();
  }

  function bindRosterModalEvents() {
    var R = window.JogosNatal.Roster;
    if (!R) return;

    var closeBtn = document.getElementById('rosterCloseBtn');
    var doneBtn = document.getElementById('rosterDoneBtn');
    var backdrop = document.getElementById('rosterModalBackdrop');
    var addBtn = document.getElementById('rosterAddBtn');
    var input = document.getElementById('rosterNameInput');
    var photoInput = document.getElementById('rosterPhotoInput');
    var samplesBtn = document.getElementById('rosterSamplesBtn');
    var clearBtn = document.getElementById('rosterClearBtn');

    function close() {
      pendingPhotoData = '';
      rosterModalOpen = false;
      renderHome();
    }

    if (closeBtn) closeBtn.addEventListener('click', close);
    if (doneBtn) doneBtn.addEventListener('click', close);
    if (backdrop) {
      backdrop.addEventListener('click', function (ev) {
        if (ev.target === backdrop) close();
      });
    }

    if (photoInput) {
      photoInput.addEventListener('change', function () {
        var file = photoInput.files && photoInput.files[0];
        if (!file) return;
        R.resizeImageFile(file, function (dataUrl) {
          pendingPhotoData = dataUrl;
          var savedName = input ? input.value : '';
          renderHome();
          var nextInput = document.getElementById('rosterNameInput');
          if (nextInput) {
            nextInput.value = savedName;
            nextInput.focus();
          }
        });
      });
    }

    function doAdd() {
      if (!input || !input.value.trim()) return;
      R.add(input.value, pendingPhotoData);
      pendingPhotoData = '';
      renderHome();
      var nextInput = document.getElementById('rosterNameInput');
      if (nextInput) nextInput.focus();
    }

    if (addBtn) addBtn.addEventListener('click', doAdd);
    if (input) {
      input.focus();
      input.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          doAdd();
        }
      });
    }

    if (samplesBtn) {
      samplesBtn.addEventListener('click', function () {
        R.loadSamples();
        renderHome();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (confirm('Limpar todos os participantes da lista geral?')) {
          R.clear();
          renderHome();
        }
      });
    }

    var rowPhotos = viewRoot.querySelectorAll('[data-roster-photo]');
    for (var p = 0; p < rowPhotos.length; p++) {
      rowPhotos[p].addEventListener('change', function (ev) {
        var pid = ev.currentTarget.getAttribute('data-roster-photo');
        var file = ev.currentTarget.files && ev.currentTarget.files[0];
        if (!file) return;
        R.resizeImageFile(file, function (dataUrl) {
          if (dataUrl) {
            R.setPhoto(pid, dataUrl);
            renderHome();
          }
        });
      });
    }

    var ups = viewRoot.querySelectorAll('[data-roster-up]');
    for (var u = 0; u < ups.length; u++) {
      ups[u].addEventListener('click', function (ev) {
        R.move(parseInt(ev.currentTarget.getAttribute('data-roster-up'), 10), -1);
        renderHome();
      });
    }

    var downs = viewRoot.querySelectorAll('[data-roster-down]');
    for (var d = 0; d < downs.length; d++) {
      downs[d].addEventListener('click', function (ev) {
        R.move(parseInt(ev.currentTarget.getAttribute('data-roster-down'), 10), 1);
        renderHome();
      });
    }

    var dels = viewRoot.querySelectorAll('[data-roster-del]');
    for (var k = 0; k < dels.length; k++) {
      dels[k].addEventListener('click', function (ev) {
        R.remove(ev.currentTarget.getAttribute('data-roster-del'));
        renderHome();
      });
    }
  }

  function navigate(view) {
    rosterModalOpen = false;
    pendingPhotoData = '';
    if (currentView === 'bingo' && window.JogosNatal.Bingo) {
      window.JogosNatal.Bingo.unmount();
    } else if (currentView === 'quiz' && window.JogosNatal.Quiz) {
      window.JogosNatal.Quiz.unmount();
    } else if (currentView === 'adivinhe' && window.JogosNatal.Adivinhe) {
      window.JogosNatal.Adivinhe.unmount();
    } else if (currentView === 'mimica' && window.JogosNatal.Mimica) {
      window.JogosNatal.Mimica.unmount();
    }

    if (window.JogosNatal.Confetti) {
      window.JogosNatal.Confetti.clear();
    }

    currentView = view;
    btnNavMenu.hidden = view === 'home';

    if (view === 'bingo' && window.JogosNatal.Bingo) {
      window.JogosNatal.Bingo.mount(viewRoot, function () {
        navigate('home');
      });
    } else if (view === 'quiz' && window.JogosNatal.Quiz) {
      window.JogosNatal.Quiz.mount(viewRoot);
    } else if (view === 'adivinhe' && window.JogosNatal.Adivinhe) {
      window.JogosNatal.Adivinhe.mount(viewRoot);
    } else if (view === 'mimica' && window.JogosNatal.Mimica) {
      window.JogosNatal.Mimica.mount(viewRoot);
    } else {
      renderHome();
    }
  }

  function handleGlobalKeyDown(ev) {
    if (currentView === 'home' && rosterModalOpen && ev.key === 'Escape') {
      ev.preventDefault();
      pendingPhotoData = '';
      rosterModalOpen = false;
      renderHome();
      return;
    }

    var tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') {
      if (ev.key === 'Escape' && currentView === 'bingo' && window.JogosNatal.Bingo) {
        window.JogosNatal.Bingo.handleKeyDown(ev);
      } else if (ev.key === 'Escape' && currentView === 'adivinhe' && window.JogosNatal.Adivinhe) {
        window.JogosNatal.Adivinhe.handleKeyDown(ev);
      } else if (ev.key === 'Escape' && currentView === 'mimica' && window.JogosNatal.Mimica) {
        window.JogosNatal.Mimica.handleKeyDown(ev);
      }
      return;
    }

    if (currentView === 'bingo' && window.JogosNatal.Bingo) {
      window.JogosNatal.Bingo.handleKeyDown(ev);
    } else if (currentView === 'quiz' && window.JogosNatal.Quiz) {
      window.JogosNatal.Quiz.handleKeyDown(ev);
    } else if (currentView === 'adivinhe' && window.JogosNatal.Adivinhe) {
      window.JogosNatal.Adivinhe.handleKeyDown(ev);
    } else if (currentView === 'mimica' && window.JogosNatal.Mimica) {
      window.JogosNatal.Mimica.handleKeyDown(ev);
    }
  }

  function init() {
    viewRoot = document.getElementById('viewRoot');
    btnHome = document.getElementById('btnHome');
    btnNavMenu = document.getElementById('btnNavMenu');
    btnSound = document.getElementById('btnToggleSound');
    btnVoice = document.getElementById('btnToggleVoice');
    btnFullscreen = document.getElementById('btnFullscreen');

    btnHome.addEventListener('click', function () {
      navigate('home');
    });
    btnNavMenu.addEventListener('click', function () {
      navigate('home');
    });
    btnSound.addEventListener('click', function () {
      if (window.JogosNatal.Audio) window.JogosNatal.Audio.toggleSound();
      updateAudioButtons();
    });
    btnVoice.addEventListener('click', function () {
      if (window.JogosNatal.Audio) window.JogosNatal.Audio.toggleVoice();
      updateAudioButtons();
    });
    btnFullscreen.addEventListener('click', toggleFullscreen);

    document.addEventListener('fullscreenchange', updateFullscreenButton);
    document.addEventListener('keydown', handleGlobalKeyDown);

    updateAudioButtons();
    updateFullscreenButton();
    navigate('home');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
