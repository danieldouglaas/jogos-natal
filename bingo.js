(function () {
  'use strict';

  window.JogosNatal = window.JogosNatal || {};

  var STORAGE_KEY = 'jogos_natal_bingo_state_v1';
  var LETTERS = ['B', 'I', 'N', 'G', 'O'];
  var RANGES = [
    [1, 15],
    [16, 30],
    [31, 45],
    [46, 60],
    [61, 75]
  ];

  var WIN_MODES = {
    linha: {
      id: 'linha',
      label: 'Linha, Coluna ou Diagonal',
      shortLabel: 'Linha / Coluna / Diagonal'
    },
    cheia: {
      id: 'cheia',
      label: 'Cartela Cheia',
      shortLabel: 'Cartela Cheia'
    },
    cantos: {
      id: 'cantos',
      label: 'Quatro Cantos + Centro',
      shortLabel: '4 Cantos + Centro'
    }
  };

  var defaultState = {
    batchCode: 'NATAL26',
    winMode: 'linha',
    drawn: [],
    cardCount: 12,
    playerNamesText: ''
  };

  var state = loadState();
  var activeModal = null; // null | 'cards' | 'verify' | 'confirmReset'
  var verifyCardNumber = 1;
  var verifyBatchOverride = '';
  var lastCelebratedKey = '';
  var isDrawing = false;
  var spinTimerId = null;
  var rootEl = null;
  var onBackToMenu = null;

  function clearSpinTimer() {
    if (spinTimerId !== null) {
      clearTimeout(spinTimerId);
      spinTimerId = null;
    }
    isDrawing = false;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeFilename(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 32);
  }

  function normalizeBatchCode(code) {
    var clean = String(code || '')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '');
    return clean || 'NATAL26';
  }

  function pad2(n) {
    var num = parseInt(n, 10) || 0;
    return num < 10 ? '0' + num : String(num);
  }

  function getLetterForNumber(num) {
    var n = parseInt(num, 10);
    if (n >= 1 && n <= 15) return 'B';
    if (n >= 16 && n <= 30) return 'I';
    if (n >= 31 && n <= 45) return 'N';
    if (n >= 46 && n <= 60) return 'G';
    if (n >= 61 && n <= 75) return 'O';
    return '';
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        var drawn = Array.isArray(parsed.drawn)
          ? parsed.drawn.filter(function (n) {
              return Number.isInteger(n) && n >= 1 && n <= 75;
            })
          : [];
        // Remove duplicates preserving order
        var seen = {};
        var uniqueDrawn = [];
        for (var i = 0; i < drawn.length; i++) {
          if (!seen[drawn[i]]) {
            seen[drawn[i]] = true;
            uniqueDrawn.push(drawn[i]);
          }
        }
        return {
          batchCode: normalizeBatchCode(parsed.batchCode || defaultState.batchCode),
          winMode: WIN_MODES[parsed.winMode] ? parsed.winMode : defaultState.winMode,
          drawn: uniqueDrawn,
          cardCount: Math.max(1, Math.min(40, parseInt(parsed.cardCount, 10) || defaultState.cardCount)),
          playerNamesText: typeof parsed.playerNamesText === 'string' ? parsed.playerNamesText : ''
        };
      }
    } catch (e) {
      // ignore storage errors
    }
    return {
      batchCode: defaultState.batchCode,
      winMode: defaultState.winMode,
      drawn: [],
      cardCount: defaultState.cardCount,
      playerNamesText: defaultState.playerNamesText
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // ignore storage errors
    }
  }

  function hasSavedProgress() {
    return state.drawn.length > 0;
  }

  // Deterministic PRNG (FNV-1a hash + mulberry32)
  function hashString(str) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /**
   * Generates a deterministic 5x5 B-I-N-G-O card.
   * Returned matrix is rows[row][col], where col 0=B, 1=I, 2=N, 3=G, 4=O.
   * Center rows[2][2] is 'FREE'.
   */
  function generateCard(batchCode, cardNumber) {
    var code = normalizeBatchCode(batchCode);
    var num = Math.max(1, Math.min(999, parseInt(cardNumber, 10) || 1));
    var seed = hashString('JOGOS_NATAL_BINGO::' + code + '::#' + num);
    var rand = mulberry32(seed);

    var columns = [];
    for (var c = 0; c < 5; c++) {
      var min = RANGES[c][0];
      var max = RANGES[c][1];
      var pool = [];
      for (var v = min; v <= max; v++) {
        pool.push(v);
      }
      // Fisher-Yates shuffle
      for (var i = pool.length - 1; i > 0; i--) {
        var j = Math.floor(rand() * (i + 1));
        var tmp = pool[i];
        pool[i] = pool[j];
        pool[j] = tmp;
      }
      var picked = pool.slice(0, 5).sort(function (a, b) {
        return a - b;
      });
      columns.push(picked);
    }

    var rows = [];
    for (var r = 0; r < 5; r++) {
      var row = [];
      for (var col = 0; col < 5; col++) {
        if (r === 2 && col === 2) {
          row.push('FREE');
        } else {
          row.push(columns[col][r]);
        }
      }
      rows.push(row);
    }

    return {
      batchCode: code,
      cardNumber: num,
      rows: rows
    };
  }

  function isCellMarked(cell, drawnSet) {
    if (cell === 'FREE') return true;
    return drawnSet.has(cell);
  }

  function checkCardWin(card, drawnInput, mode) {
    var activeMode = WIN_MODES[mode] ? mode : 'linha';
    var drawnSet = drawnInput instanceof Set ? drawnInput : new Set(drawnInput || []);
    var rows = card.rows;
    var rowWins = [];
    var colWins = [];
    var diagMainWin = true;
    var diagAntiWin = true;
    var fullHouse = true;

    for (var r = 0; r < 5; r++) {
      var rOk = true;
      for (var c = 0; c < 5; c++) {
        var marked = isCellMarked(rows[r][c], drawnSet);
        if (!marked) {
          rOk = false;
          fullHouse = false;
        }
      }
      if (rOk) rowWins.push(r);
    }

    for (var col = 0; col < 5; col++) {
      var cOk = true;
      for (var rr = 0; rr < 5; rr++) {
        if (!isCellMarked(rows[rr][col], drawnSet)) {
          cOk = false;
        }
      }
      if (cOk) colWins.push(col);
    }

    for (var d = 0; d < 5; d++) {
      if (!isCellMarked(rows[d][d], drawnSet)) diagMainWin = false;
      if (!isCellMarked(rows[d][4 - d], drawnSet)) diagAntiWin = false;
    }

    var cornersWin =
      isCellMarked(rows[0][0], drawnSet) &&
      isCellMarked(rows[0][4], drawnSet) &&
      isCellMarked(rows[4][0], drawnSet) &&
      isCellMarked(rows[4][4], drawnSet) &&
      isCellMarked(rows[2][2], drawnSet);

    var hasLine = rowWins.length > 0 || colWins.length > 0 || diagMainWin || diagAntiWin;

    var isWin = false;
    var matchedLabel = '';
    var winningCells = {};

    function markWinCell(rr, cc) {
      winningCells[rr + '-' + cc] = true;
    }

    if (activeMode === 'linha') {
      isWin = hasLine;
      if (rowWins.length > 0) {
        matchedLabel = 'Linha ' + (rowWins[0] + 1);
        rowWins.forEach(function (rw) {
          for (var cc = 0; cc < 5; cc++) markWinCell(rw, cc);
        });
      }
      if (colWins.length > 0) {
        matchedLabel = matchedLabel || 'Coluna ' + LETTERS[colWins[0]];
        colWins.forEach(function (cw) {
          for (var rr2 = 0; rr2 < 5; rr2++) markWinCell(rr2, cw);
        });
      }
      if (diagMainWin) {
        matchedLabel = matchedLabel || 'Diagonal Principal';
        for (var dm = 0; dm < 5; dm++) markWinCell(dm, dm);
      }
      if (diagAntiWin) {
        matchedLabel = matchedLabel || 'Diagonal Secundária';
        for (var da = 0; da < 5; da++) markWinCell(da, 4 - da);
      }
    } else if (activeMode === 'cantos') {
      isWin = cornersWin;
      if (cornersWin) {
        matchedLabel = 'Quatro Cantos + Centro';
        markWinCell(0, 0);
        markWinCell(0, 4);
        markWinCell(4, 0);
        markWinCell(4, 4);
        markWinCell(2, 2);
      }
    } else if (activeMode === 'cheia') {
      isWin = fullHouse;
      if (fullHouse) {
        matchedLabel = 'Cartela Cheia';
        for (var r3 = 0; r3 < 5; r3++) {
          for (var c3 = 0; c3 < 5; c3++) {
            markWinCell(r3, c3);
          }
        }
      }
    }

    var otherPatterns = [];
    if (hasLine) otherPatterns.push('Linha/Coluna/Diagonal');
    if (cornersWin) otherPatterns.push('Quatro Cantos + Centro');
    if (fullHouse) otherPatterns.push('Cartela Cheia');

    return {
      isWin: isWin,
      matchedLabel: matchedLabel,
      winningCells: winningCells,
      patterns: {
        linha: rowWins.length > 0,
        coluna: colWins.length > 0,
        diagonal: diagMainWin || diagAntiWin,
        cantos: cornersWin,
        cheia: fullHouse
      },
      otherPatterns: otherPatterns
    };
  }

  function getPlayerNamesList() {
    var lines = String(state.playerNamesText || '').split(/\r?\n/);
    return lines.map(function (l) {
      return l.trim();
    });
  }

  function getPlayerNameForCard(cardNumber) {
    var names = getPlayerNamesList();
    var idx = cardNumber - 1;
    return names[idx] ? names[idx] : '';
  }

  // =========================================================
  // PNG Generator (1000 x 1280 for WhatsApp)
  // =========================================================
  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function downloadCardPng(cardNumber, playerName) {
    var card = generateCard(state.batchCode, cardNumber);
    var name = typeof playerName === 'string' ? playerName.trim() : getPlayerNameForCard(cardNumber);

    var W = 1000;
    var H = 1280;
    var canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background cream
    ctx.fillStyle = '#FBF7F0';
    ctx.fillRect(0, 0, W, H);

    // Outer decorative border
    drawRoundedRect(ctx, 28, 28, W - 56, H - 56, 28);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#14532D';
    ctx.stroke();

    // Inner gold accent border
    drawRoundedRect(ctx, 44, 44, W - 88, H - 88, 20);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#D97706';
    ctx.stroke();

    // Header banner
    drawRoundedRect(ctx, 64, 64, W - 128, 178, 18);
    ctx.fillStyle = '#14532D';
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FDE68A';
    ctx.font = 'bold 28px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('NATAL EM FAMÍLIA  •  BINGO CLÁSSICO', W / 2, 112);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 62px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('CARTELA #' + pad2(card.cardNumber), W / 2, 178);

    // Metadata strip (Batch code only — no mode or player name)
    ctx.fillStyle = '#57534E';
    ctx.font = 'bold 28px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('Lote: ' + card.batchCode + '   •   Cartela nº ' + pad2(card.cardNumber), W / 2, 300);

    // 5x5 BINGO Grid
    var gridX = 76;
    var gridY = 372;
    var gridW = W - 152; // 848
    var cellGap = 10;
    var cellW = (gridW - cellGap * 4) / 5;
    var headerH = 104;
    var cellH = 132;

    // B-I-N-G-O headers
    var headerColors = ['#B91C1C', '#14532D', '#B45309', '#14532D', '#B91C1C'];
    for (var c = 0; c < 5; c++) {
      var hx = gridX + c * (cellW + cellGap);
      drawRoundedRect(ctx, hx, gridY, cellW, headerH, 14);
      ctx.fillStyle = headerColors[c];
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 62px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(LETTERS[c], hx + cellW / 2, gridY + headerH / 2 + 2);
    }

    // Cells
    for (var r = 0; r < 5; r++) {
      for (var col = 0; col < 5; col++) {
        var cx = gridX + col * (cellW + cellGap);
        var cy = gridY + headerH + 14 + r * (cellH + cellGap);
        var val = card.rows[r][col];
        var isFree = val === 'FREE';

        drawRoundedRect(ctx, cx, cy, cellW, cellH, 14);
        ctx.fillStyle = isFree ? '#FEF3C7' : '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = isFree ? 5 : 4;
        ctx.strokeStyle = isFree ? '#D97706' : '#D6CCC2';
        ctx.stroke();

        if (isFree) {
          ctx.fillStyle = '#14532D';
          ctx.font = '82px "Segoe UI Emoji", "Apple Color Emoji", "Segoe UI", sans-serif';
          ctx.fillText('🎄', cx + cellW / 2, cy + cellH / 2 + 4);
        } else {
          ctx.fillStyle = '#1C1917';
          ctx.font = 'bold 64px "Segoe UI", system-ui, sans-serif';
          ctx.fillText(String(val), cx + cellW / 2, cy + cellH / 2 + 3);
        }
      }
    }

    // Footer instruction
    drawRoundedRect(ctx, 76, 1126, W - 152, 84, 14);
    ctx.fillStyle = '#F5EFE6';
    ctx.fill();

    ctx.fillStyle = '#44403C';
    ctx.font = '600 24px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('Marque os números sorteados na TV • Avise "BINGO!" com o nº da cartela', W / 2, 1168);

    var safeName = '';
    var filename = 'cartela-' + pad2(card.cardNumber) + '.png';

    var dataUrl = canvas.toDataURL('image/png');
    triggerDownloadUrl(dataUrl, filename);
  }

  // =========================================================
  // Standalone Interactive HTML Generator (Remote players)
  // =========================================================
  function buildInteractiveCardHtml(batchCode, cardNumber, playerName) {
    var card = generateCard(batchCode, cardNumber);
    var safeName = String(playerName || '').trim();
    var titleText = 'Cartela #' + pad2(card.cardNumber) + ' | Bingo de Natal';

    var payload = JSON.stringify({
      batchCode: card.batchCode,
      cardNumber: card.cardNumber,
      rows: card.rows
    }).replace(/</g, '\\u003c');

    return [
      '<!DOCTYPE html>',
      '<html lang="pt-BR">',
      '<head>',
      '<meta charset="UTF-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">',
      '<title>' + escapeHtml(titleText) + '</title>',
      '<style>',
      '*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;}',
      'body{margin:0;padding:16px;background:#FBF7F0;color:#1C1917;font-family:"Segoe UI",system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;align-items:center;min-height:100vh;}',
      '.card{width:100%;max-width:460px;background:#FFF;border:4px solid #14532D;border-radius:20px;overflow:hidden;box-shadow:0 10px 28px rgba(28,25,23,0.12);}',
      '.hdr{background:#14532D;color:#FFF;padding:16px 14px;text-align:center;border-bottom:4px solid #D97706;}',
      '.hdr .kicker{font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:#FDE68A;font-weight:700;}',
      '.hdr h1{margin:4px 0 2px;font-size:28px;line-height:1.1;}',
      '.hdr .meta{font-size:14px;color:#E7E5E4;margin-top:4px;}',
      '.banner{display:none;background:#15803D;color:#FFF;text-align:center;padding:12px;font-weight:800;font-size:17px;border-bottom:3px solid #FDE68A;}',
      '.banner.show{display:block;}',
      '.grid{padding:12px;display:grid;grid-template-columns:repeat(5,1fr);gap:8px;}',
      '.col-h{border-radius:10px;padding:10px 0;text-align:center;color:#FFF;font-weight:900;font-size:24px;}',
      '.c-r{background:#B91C1C;}.c-g{background:#14532D;}.c-y{background:#B45309;}',
      '.cell{aspect-ratio:1/1.05;border:3px solid #D6CCC2;border-radius:12px;background:#FFF;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:clamp(22px,6.5vw,32px);font-weight:800;color:#1C1917;cursor:pointer;position:relative;user-select:none;transition:transform 0.1s,background 0.15s,border-color 0.15s;font-variant-numeric:tabular-nums;}',
      '.cell:active{transform:scale(0.94);}',
      '.cell.free{background:#FEF3C7;border-color:#D97706;color:#92400E;font-size:12px;cursor:default;}',
      '.cell.free .star{font-size:24px;color:#B45309;line-height:1;}',
      '.cell.marked{background:#B91C1C;border-color:#7F1D1D;color:#FFF;box-shadow:inset 0 0 0 3px rgba(254,243,199,0.55);}',
      '.cell.marked::after{content:"";position:absolute;inset:4px;border-radius:50%;border:2px dashed rgba(254,243,199,0.65);pointer-events:none;}',
      '.cell.win{background:#14532D;border-color:#F59E0B;color:#FFF;}',
      '.foot{padding:10px 12px 14px;display:flex;gap:8px;justify-content:space-between;align-items:center;border-top:1px solid #E5DDD0;background:#FBF7F0;}',
      '.btn{border:2px solid #D6CCC2;background:#FFF;color:#1C1917;font-weight:700;font-size:14px;padding:10px 14px;border-radius:10px;cursor:pointer;}',
      '.btn:active{background:#EFE8DC;}',
      '.tip{max-width:460px;text-align:center;font-size:13px;color:#57534E;margin-top:12px;line-height:1.4;}',
      '.count{font-size:14px;font-weight:700;color:#44403C;}',
      '</style>',
      '</head>',
      '<body>',
      '<div class="card">',
      '  <div class="hdr">',
      '    <div class="kicker">Natal em Família • Bingo Clássico</div>',
      '    <h1 id="title"></h1>',
      '    <div class="meta" id="meta"></div>',
      '  </div>',
      '  <div class="banner" id="banner"></div>',
      '  <div class="grid" id="grid"></div>',
      '  <div class="foot">',
      '    <div class="count" id="count"></div>',
      '    <div style="display:flex;gap:6px;">',
      '      <button type="button" class="btn" id="btnUndo">Desfazer</button>',
      '      <button type="button" class="btn" id="btnReset">Limpar</button>',
      '    </div>',
      '  </div>',
      '</div>',
      '<div class="tip">Toque em um número para marcar ou desmarcar.<br>Ao completar o objetivo da rodada, diga <strong>BINGO!</strong> e informe o número desta cartela.</div>',
      '<script>',
      '(function(){',
      'var DATA=' + payload + ';',
      'var LETTERS=["B","I","N","G","O"];',
      'var HCLS=["c-r","c-g","c-y","c-g","c-r"];',
      'var STORE="bingo_card_"+DATA.batchCode+"_"+DATA.cardNumber;',
      'var marked={};var history=[];',
      'try{var s=JSON.parse(localStorage.getItem(STORE)||"null");if(s&&s.marked){marked=s.marked;history=s.history||[];}}catch(e){}',
      'function save(){try{localStorage.setItem(STORE,JSON.stringify({marked:marked,history:history}));}catch(e){}}',
      'function isM(r,c){return (r===2&&c===2)||!!marked[DATA.rows[r][c]];}',
      'function detect(){',
      'var winCells={};var msgs=[];var full=true;',
      'for(var r=0;r<5;r++){var ok=true;for(var c=0;c<5;c++){if(!isM(r,c)){ok=false;full=false;}}if(ok){msgs.push("Linha "+(r+1));for(var cc=0;cc<5;cc++)winCells[r+"-"+cc]=1;}}',
      'for(var c=0;c<5;c++){var okc=true;for(var r=0;r<5;r++){if(!isM(r,c))okc=false;}if(okc){msgs.push("Coluna "+LETTERS[c]);for(var rr=0;rr<5;rr++)winCells[rr+"-"+c]=1;}}',
      'var d1=true,d2=true;for(var d=0;d<5;d++){if(!isM(d,d))d1=false;if(!isM(d,4-d))d2=false;}',
      'if(d1){msgs.push("Diagonal");for(var i=0;i<5;i++)winCells[i+"-"+i]=1;}',
      'if(d2){msgs.push("Diagonal");for(var i=0;i<5;i++)winCells[i+"-"+(4-i)]=1;}',
      'var corners=isM(0,0)&&isM(0,4)&&isM(4,0)&&isM(4,4)&&isM(2,2);',
      'if(full){return {text:"CARTELA CHEIA! GRITE BINGO!",winCells:winCells};}',
      'if(msgs.length){return {text:"POSSÍVEL BINGO! ("+msgs[0]+")",winCells:winCells};}',
      'if(corners){var wc={"0-0":1,"0-4":1,"4-0":1,"4-4":1,"2-2":1};return {text:"QUATRO CANTOS + CENTRO!",winCells:wc};}',
      'return {text:"",winCells:{}};',
      '}',
      'function pad(n){return n<10?"0"+n:""+n;}',
      'function render(){',
      'document.getElementById("title").textContent="CARTELA #"+pad(DATA.cardNumber);',
      'document.getElementById("meta").textContent="Lote: "+DATA.batchCode;',
      'var grid=document.getElementById("grid");grid.innerHTML="";',
      'for(var h=0;h<5;h++){var hd=document.createElement("div");hd.className="col-h "+HCLS[h];hd.textContent=LETTERS[h];grid.appendChild(hd);}',
      'var res=detect();var b=document.getElementById("banner");',
      'if(res.text){b.textContent=res.text;b.className="banner show";}else{b.className="banner";}',
      'var totalMarked=0;',
      'for(var r=0;r<5;r++){for(var c=0;c<5;c++){',
      'var val=DATA.rows[r][c];var el=document.createElement("button");el.type="button";',
      'if(val==="FREE"){el.className="cell free"+(res.winCells[r+"-"+c]?" win":"");el.innerHTML="<span style=\\"font-size:clamp(26px,7vw,38px);line-height:1;\\">🎄</span>";}',
      'else{var m=!!marked[val];if(m)totalMarked++;el.className="cell"+(m?" marked":"")+(res.winCells[r+"-"+c]?" win":"");el.textContent=String(val);',
      '(function(v){el.onclick=function(){if(marked[v]){delete marked[v];}else{marked[v]=1;history.push(v);}save();render();};})(val);}',
      'grid.appendChild(el);}}',
      'document.getElementById("count").textContent="Marcados: "+totalMarked+" / 24";',
      '}',
      'document.getElementById("btnUndo").onclick=function(){if(!history.length)return;var last=history.pop();delete marked[last];save();render();};',
      'document.getElementById("btnReset").onclick=function(){if(confirm("Limpar todas as marcações desta cartela?")){marked={};history=[];save();render();}};',
      'render();',
      '})();',
      '<\/script>',
      '</body>',
      '</html>'
    ].join('\n');
  }

  function triggerDownloadUrl(url, filename) {
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function downloadInteractiveCard(cardNumber, playerName) {
    var name = typeof playerName === 'string' ? playerName.trim() : getPlayerNameForCard(cardNumber);
    var html = buildInteractiveCardHtml(state.batchCode, cardNumber, name);
    var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var safeName = '';
    var filename = 'cartela-interativa-' + pad2(cardNumber) + '.html';
    triggerDownloadUrl(url, filename);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1500);
  }

  // =========================================================
  // Print Area Builder (2 large high-contrast cards per A4 page)
  // =========================================================
  function printCards() {
    var printArea = document.getElementById('print-area');
    if (!printArea) return;

    var count = state.cardCount;
    var pagesHtml = '';

    for (var i = 1; i <= count; i += 4) {
      pagesHtml += '<div class="print-page print-bingo-page">';
      pagesHtml += '<div class="print-bingo-grid">';
      for (var k = 0; k < 4 && i + k <= count; k++) {
        var cardNum = i + k;
        var card = generateCard(state.batchCode, cardNum);
        var pName = getPlayerNameForCard(cardNum);
        pagesHtml += '<div class="print-card">';
        pagesHtml += '  <div class="print-card-header">';
        pagesHtml += '    <div class="print-card-kicker">Natal em Família • Bingo</div>';
        pagesHtml += '    <div class="print-card-title">CARTELA #' + pad2(cardNum) + '</div>';
        pagesHtml += '    <div class="print-card-meta">Lote: ' + escapeHtml(card.batchCode) + '</div>';
        pagesHtml += '  </div>';
        pagesHtml += '  <table class="print-bingo-table">';
        pagesHtml += '    <thead><tr>';
        for (var h = 0; h < 5; h++) {
          var cls = h === 0 || h === 4 ? 'ph-red' : h === 2 ? 'ph-gold' : 'ph-green';
          pagesHtml += '<th class="' + cls + '">' + LETTERS[h] + '</th>';
        }
        pagesHtml += '    </tr></thead><tbody>';
        for (var r = 0; r < 5; r++) {
          pagesHtml += '<tr>';
          for (var c = 0; c < 5; c++) {
            var val = card.rows[r][c];
            if (val === 'FREE') {
              pagesHtml += '<td class="print-free">🎄</td>';
            } else {
              pagesHtml += '<td>' + val + '</td>';
            }
          }
          pagesHtml += '</tr>';
        }
        pagesHtml += '    </tbody></table>';
        pagesHtml += '</div>';
      }
      pagesHtml += '</div></div>';
    }

    printArea.innerHTML = pagesHtml;
    setTimeout(function () {
      window.print();
    }, 120);
  }

  // =========================================================
  // Game Actions
  // =========================================================
  function getBallColorClass(letter) {
    if (letter === 'B' || letter === 'O') return 'ball-red';
    if (letter === 'N') return 'ball-gold';
    if (letter) return 'ball-green';
    return '';
  }

  function commitDrawnNumber(picked) {
    state.drawn.push(picked);
    saveState();

    var letter = getLetterForNumber(picked);
    if (window.JogosNatal.Audio) {
      window.JogosNatal.Audio.playDraw();
      window.JogosNatal.Audio.speak('Letra ' + letter + ', número ' + picked);
    }

    render(true);
    return picked;
  }

  function drawNumber() {
    if (isDrawing || state.drawn.length >= 75) return null;
    clearSpinTimer();

    var drawnSet = new Set(state.drawn);
    var remaining = [];
    for (var n = 1; n <= 75; n++) {
      if (!drawnSet.has(n)) remaining.push(n);
    }
    var picked = remaining[Math.floor(Math.random() * remaining.length)];

    // If only one number remains, or not mounted, commit right away
    if (remaining.length <= 1 || !rootEl) {
      return commitDrawnNumber(picked);
    }

    var ballEl = rootEl.querySelector('.bingo-ball');
    var drawBtn = rootEl.querySelector('[data-action="draw"]');
    var undoBtn = rootEl.querySelector('[data-action="undo"]');
    var resetBtn = rootEl.querySelector('[data-action="open-reset"]');

    if (!ballEl) {
      return commitDrawnNumber(picked);
    }

    isDrawing = true;
    if (drawBtn) {
      drawBtn.disabled = true;
      drawBtn.textContent = '🎡 Girando o globo...';
    }
    if (undoBtn) undoBtn.disabled = true;
    if (resetBtn) resetBtn.disabled = true;

    ballEl.classList.remove('animate-reveal', 'is-letter-only', 'ball-red', 'ball-green', 'ball-gold');
    ballEl.classList.add('has-value', 'is-spinning');

    // ~3.3s decelerating spin on the ball only (no scanning on the 1-75 board),
    // then reveal Letter first, pause ~1.78s (+1s extra suspense), and reveal Number!
    var delays = [60, 65, 70, 75, 85, 95, 110, 125, 145, 170, 200, 235, 275, 320, 370, 430, 500];
    var step = 0;
    var lastPreview = null;

    function runTick() {
      if (!rootEl || !isDrawing) {
        clearSpinTimer();
        return;
      }

      if (step >= delays.length) {
        var finalLetter = getLetterForNumber(picked);
        var finalColorCls = getBallColorClass(finalLetter);
        ballEl.classList.remove('is-spinning', 'ball-red', 'ball-green', 'ball-gold');
        if (finalColorCls) ballEl.classList.add(finalColorCls);
        ballEl.classList.add('is-letter-only');
        ballEl.innerHTML =
          '<span class="ball-letter is-letter-reveal">' + finalLetter + '</span>' +
          '<span class="ball-waiting">•••</span>';

        if (drawBtn) drawBtn.textContent = '✨ Letra ' + finalLetter + '...';
        if (window.JogosNatal.Audio) {
          if (window.JogosNatal.Audio.playSelect) window.JogosNatal.Audio.playSelect();
          window.JogosNatal.Audio.speak('Letra ' + finalLetter);
        }

        spinTimerId = setTimeout(function () {
          if (!rootEl || !isDrawing) {
            clearSpinTimer();
            return;
          }
          ballEl.classList.remove('is-letter-only');
          clearSpinTimer();
          state.drawn.push(picked);
          saveState();
          if (window.JogosNatal.Audio) {
            window.JogosNatal.Audio.playDraw();
            window.JogosNatal.Audio.speak('número ' + picked);
          }
          render(true);
        }, 1780);
        return;
      }

      var avoidPicked = step >= delays.length - 3 && remaining.length > 2;
      var candidates = remaining.filter(function (num) {
        if (num === lastPreview && remaining.length > 1) return false;
        if (avoidPicked && num === picked) return false;
        return true;
      });
      if (!candidates.length) candidates = remaining;
      var preview = candidates[Math.floor(Math.random() * candidates.length)];
      lastPreview = preview;

      var previewLetter = getLetterForNumber(preview);
      ballEl.classList.remove('ball-red', 'ball-green', 'ball-gold');
      var colorCls = getBallColorClass(previewLetter);
      if (colorCls) ballEl.classList.add(colorCls);
      ballEl.innerHTML =
        '<span class="ball-letter">' + previewLetter + '</span>' +
        '<span class="ball-number">' + preview + '</span>';

      if (window.JogosNatal.Audio && window.JogosNatal.Audio.playTick) {
        window.JogosNatal.Audio.playTick(step / delays.length);
      }

      var wait = delays[step];
      step += 1;
      spinTimerId = setTimeout(runTick, wait);
    }

    runTick();
    return picked;
  }

  function undoLast() {
    if (isDrawing || !state.drawn.length) return;
    state.drawn.pop();
    lastCelebratedKey = '';
    saveState();
    render(false);
  }

  function resetGame() {
    clearSpinTimer();
    state.drawn = [];
    lastCelebratedKey = '';
    activeModal = null;
    saveState();
    if (window.JogosNatal.Audio) window.JogosNatal.Audio.stopSpeech();
    render(false);
  }

  function setWinMode(mode) {
    if (!WIN_MODES[mode]) return;
    state.winMode = mode;
    lastCelebratedKey = '';
    saveState();
    render(false);
  }

  function isModalOpen() {
    return activeModal !== null;
  }

  function closeModal() {
    activeModal = null;
    render(false);
  }

  // =========================================================
  // Rendering
  // =========================================================
  function renderBoardHtml(drawnSet, lastNum) {
    var html = '<div class="bingo-board">';
    for (var rowIdx = 0; rowIdx < 5; rowIdx++) {
      var letter = LETTERS[rowIdx];
      var min = RANGES[rowIdx][0];
      var max = RANGES[rowIdx][1];
      var letterCls = rowIdx === 0 || rowIdx === 4 ? 'bl-red' : rowIdx === 2 ? 'bl-gold' : 'bl-green';
      html += '<div class="bingo-board-row">';
      html += '<div class="bingo-board-letter ' + letterCls + '">' + letter + '</div>';
      html += '<div class="bingo-board-nums">';
      for (var n = min; n <= max; n++) {
        var isDrawn = drawnSet.has(n);
        var isLast = n === lastNum;
        var cls = 'bingo-num';
        if (isLast) cls += ' is-last';
        else if (isDrawn) cls += ' is-drawn';
        html += '<div class="' + cls + '" data-num="' + n + '">' + n + '</div>';
      }
      html += '</div></div>';
    }
    html += '</div>';
    return html;
  }

  function renderCardsModalHtml() {
    var count = state.cardCount;
    var rowsHtml = '';
    for (var i = 1; i <= count; i++) {
      var pName = getPlayerNameForCard(i);
      rowsHtml += '<div class="card-item">';
      rowsHtml += '  <div class="card-item-info">';
      rowsHtml += '    <span class="card-num-badge">#' + pad2(i) + '</span>';
      rowsHtml += '    <span class="card-item-name">Cartela #' + pad2(i) + ' • Lote ' + escapeHtml(state.batchCode) + '</span>';
      rowsHtml += '  </div>';
      rowsHtml += '  <div class="card-item-actions">';
      rowsHtml += '    <button type="button" class="btn btn-sm btn-outline" data-action="dl-png" data-num="' + i + '">📷 Baixar PNG</button>';
      rowsHtml += '    <button type="button" class="btn btn-sm btn-green" data-action="dl-html" data-num="' + i + '">📱 Interativa (.html)</button>';
      rowsHtml += '  </div>';
      rowsHtml += '</div>';
    }

    return [
      '<div class="modal-backdrop" data-modal-backdrop="1">',
      '  <div class="modal-panel modal-lg" role="dialog" aria-modal="true" aria-labelledby="cardsModalTitle">',
      '    <div class="modal-header">',
      '      <div>',
      '        <h2 id="cardsModalTitle">Cartelas de Bingo</h2>',
      '        <p class="modal-subtitle">Gere cartelas únicas e numeradas. Imprima em A4 para a sala ou baixe para enviar pelo WhatsApp.</p>',
      '      </div>',
      '      <button type="button" class="modal-close" data-action="close-modal" aria-label="Fechar">✕</button>',
      '    </div>',
      '    <div class="modal-body">',
      '      <div class="cards-config-grid">',
      '        <label class="field">',
      '          <span>Código do Lote</span>',
      '          <input type="text" id="bingoBatchInput" class="input" maxlength="16" value="' + escapeHtml(state.batchCode) + '" placeholder="NATAL26">',
      '          <small>Todas as cartelas desse lote serão conferidas exatamente iguais na TV.</small>',
      '        </label>',
      '        <label class="field">',
      '          <span>Quantidade de cartelas (1 a 40)</span>',
      '          <input type="number" id="bingoCountInput" class="input" min="1" max="40" value="' + count + '">',
      '        </label>',
      '      </div>',
      '      <div class="cards-bulk-bar">',
      '        <button type="button" class="btn btn-primary" data-action="print-cards">🖨️ Imprimir Cartelas (PDF / A4)</button>',
      '        <span class="cards-bulk-hint">4 cartelas por página A4 (2×2) • Pronto para imprimir ou salvar como PDF</span>',
      '      </div>',
      '      <div class="cards-list">',
      rowsHtml,
      '      </div>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join('\n');
  }

  function renderVerifyModalHtml() {
    var batch = normalizeBatchCode(verifyBatchOverride || state.batchCode);
    var num = Math.max(1, Math.min(999, parseInt(verifyCardNumber, 10) || 1));
    var card = generateCard(batch, num);
    var drawnSet = new Set(state.drawn);
    var check = checkCardWin(card, drawnSet, state.winMode);
    var pName = '';

    var celebrateKey = batch + '|' + num + '|' + state.winMode + '|' + state.drawn.length;
    if (check.isWin && lastCelebratedKey !== celebrateKey) {
      lastCelebratedKey = celebrateKey;
      setTimeout(function () {
        if (window.JogosNatal.Audio) window.JogosNatal.Audio.playFanfare();
        if (window.JogosNatal.Confetti) window.JogosNatal.Confetti.launch(3800);
      }, 60);
    }

    var statusHtml = '';
    if (check.isWin) {
      statusHtml =
        '<div class="verify-banner is-win">' +
        '  🎉 <strong>BINGO VÁLIDO!</strong> — ' + escapeHtml(check.matchedLabel) +
        '  <div class="verify-banner-sub">Cartela #' + pad2(num) + (pName ? ' (' + escapeHtml(pName) + ')' : '') + ' venceu no modo ' + escapeHtml(WIN_MODES[state.winMode].label) + '!</div>' +
        '</div>';
    } else {
      var extraMsg = '';
      if (check.otherPatterns.length > 0) {
        extraMsg = '<div class="verify-banner-sub">Atenção: esta cartela já completou <strong>' + escapeHtml(check.otherPatterns.join(', ')) + '</strong>, mas ainda falta para <strong>' + escapeHtml(WIN_MODES[state.winMode].label) + '</strong>.</div>';
      } else {
        extraMsg = '<div class="verify-banner-sub">Ainda faltam números para completar ' + escapeHtml(WIN_MODES[state.winMode].label) + '.</div>';
      }
      statusHtml = '<div class="verify-banner is-not-win">Ainda não completou o objetivo da rodada.' + extraMsg + '</div>';
    }

    var tableHtml = '<table class="verify-table"><thead><tr>';
    for (var h = 0; h < 5; h++) {
      var hCls = h === 0 || h === 4 ? 'vt-red' : h === 2 ? 'vt-gold' : 'vt-green';
      tableHtml += '<th class="' + hCls + '">' + LETTERS[h] + '</th>';
    }
    tableHtml += '</tr></thead><tbody>';
    for (var r = 0; r < 5; r++) {
      tableHtml += '<tr>';
      for (var c = 0; c < 5; c++) {
        var val = card.rows[r][c];
        var key = r + '-' + c;
        if (val === 'FREE') {
          tableHtml += '<td class="vt-cell is-free' + (check.winningCells[key] ? ' is-win-cell' : '') + '" style="font-size:2rem;">🎄</td>';
        } else {
          var hit = drawnSet.has(val);
          var cCls = 'vt-cell ' + (hit ? 'is-hit' : 'is-miss') + (check.winningCells[key] ? ' is-win-cell' : '');
          tableHtml += '<td class="' + cCls + '">' + val + '</td>';
        }
      }
      tableHtml += '</tr>';
    }
    tableHtml += '</tbody></table>';

    return [
      '<div class="modal-backdrop" data-modal-backdrop="1">',
      '  <div class="modal-panel modal-md" role="dialog" aria-modal="true" aria-labelledby="verifyModalTitle">',
      '    <div class="modal-header">',
      '      <div>',
      '        <h2 id="verifyModalTitle">Conferir Cartela na TV</h2>',
      '        <p class="modal-subtitle">Objetivo atual: <strong>' + escapeHtml(WIN_MODES[state.winMode].label) + '</strong></p>',
      '      </div>',
      '      <button type="button" class="modal-close" data-action="close-modal" aria-label="Fechar">✕</button>',
      '    </div>',
      '    <div class="modal-body">',
      '      <div class="verify-controls">',
      '        <label class="field">',
      '          <span>Nº da Cartela</span>',
      '          <input type="number" id="verifyNumInput" class="input input-lg" min="1" max="999" value="' + num + '">',
      '        </label>',
      '        <label class="field">',
      '          <span>Lote</span>',
      '          <input type="text" id="verifyBatchInput" class="input input-lg" maxlength="16" value="' + escapeHtml(batch) + '">',
      '        </label>',
      '        <button type="button" class="btn btn-primary btn-lg" data-action="run-verify">Conferir</button>',
      '      </div>',
      statusHtml,
      pName ? '<div class="verify-player-name">Participante: <strong>' + escapeHtml(pName) + '</strong></div>' : '',
      tableHtml,
      '      <div class="verify-legend">',
      '        <span><i class="lg-dot lg-hit"></i> Sorteado</span>',
      '        <span><i class="lg-dot lg-free"></i> Livre</span>',
      '        <span><i class="lg-dot lg-miss"></i> Falta sair</span>',
      '      </div>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join('\n');
  }

  function renderConfirmResetModalHtml() {
    return [
      '<div class="modal-backdrop" data-modal-backdrop="1">',
      '  <div class="modal-panel modal-sm" role="dialog" aria-modal="true" aria-labelledby="resetModalTitle">',
      '    <div class="modal-header">',
      '      <h2 id="resetModalTitle">Iniciar Nova Partida?</h2>',
      '      <button type="button" class="modal-close" data-action="close-modal" aria-label="Fechar">✕</button>',
      '    </div>',
      '    <div class="modal-body">',
      '      <p class="modal-text">Todos os <strong>' + state.drawn.length + ' números sorteados</strong> serão limpos para começar uma nova rodada do Bingo. As cartelas do lote <strong>' + escapeHtml(state.batchCode) + '</strong> continuam valendo!</p>',
      '      <div class="modal-actions">',
      '        <button type="button" class="btn btn-outline" data-action="close-modal">Cancelar</button>',
      '        <button type="button" class="btn btn-danger" data-action="confirm-reset">Sim, Nova Partida</button>',
      '      </div>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join('\n');
  }

  function render(animateBall) {
    if (!rootEl) return;

    var drawnSet = new Set(state.drawn);
    var total = state.drawn.length;
    var lastNum = total > 0 ? state.drawn[total - 1] : null;
    var lastLetter = lastNum !== null ? getLetterForNumber(lastNum) : '';
    var recent = state.drawn.slice(Math.max(0, total - 6), Math.max(0, total - 1)).reverse();
    var ballCls = 'bingo-ball' + (lastNum !== null ? ' has-value' : '') + (animateBall ? ' animate-reveal' : '');
    var letterColorCls = getBallColorClass(lastLetter);

    var recentHtml = '';
    if (recent.length === 0) {
      recentHtml = '<div class="recent-empty">Os últimos números sorteados aparecerão aqui.</div>';
    } else {
      recentHtml = recent
        .map(function (n) {
          var l = getLetterForNumber(n);
          return '<div class="recent-pill"><span class="rp-letter">' + l + '</span><span class="rp-num">' + n + '</span></div>';
        })
        .join('');
    }

    var winModeButtons = ['linha', 'cheia', 'cantos']
      .map(function (modeId) {
        var active = state.winMode === modeId ? ' is-active' : '';
        return '<button type="button" class="mode-pill' + active + '" data-action="set-mode" data-mode="' + modeId + '">' + escapeHtml(WIN_MODES[modeId].shortLabel) + '</button>';
      })
      .join('');

    var modalHtml = '';
    if (activeModal === 'cards') modalHtml = renderCardsModalHtml();
    else if (activeModal === 'verify') modalHtml = renderVerifyModalHtml();
    else if (activeModal === 'confirmReset') modalHtml = renderConfirmResetModalHtml();

    rootEl.innerHTML = [
      '<div class="bingo-layout">',
      '  <section class="bingo-stage">',
      '    <div class="bingo-mode-bar">',
      '      <span class="bingo-mode-label">Objetivo:</span>',
      '      <div class="mode-pills">' + winModeButtons + '</div>',
      '    </div>',
      '    <div class="bingo-ball-area">',
      '      <div class="' + ballCls + ' ' + letterColorCls + '">',
      lastNum !== null
        ? '        <span class="ball-letter">' + lastLetter + '</span><span class="ball-number">' + lastNum + '</span>'
        : '        <span class="ball-placeholder">BINGO</span><span class="ball-sub">Pronto para sortear</span>',
      '      </div>',
      '    </div>',
      '    <button type="button" class="btn btn-draw" data-action="draw"' + (total >= 75 ? ' disabled' : '') + '>',
      total >= 75 ? 'Todos os 75 números sorteados!' : '🎲 Sortear Número',
      '    </button>',
      '    <div class="bingo-progress-row">',
      '      <span class="bingo-counter">Sorteados: <strong>' + total + ' / 75</strong></span>',
      '      <span class="bingo-batch-tag">Lote: <strong>' + escapeHtml(state.batchCode) + '</strong></span>',
      '    </div>',
      '    <div class="bingo-recent">',
      '      <div class="recent-label">Anteriores:</div>',
      '      <div class="recent-list">' + recentHtml + '</div>',
      '    </div>',
      '    <div class="bingo-actions-bar">',
      '      <button type="button" class="btn btn-outline" data-action="open-cards">🖨️ Cartelas</button>',
      '      <button type="button" class="btn btn-green" data-action="open-verify">✅ Conferir Cartela</button>',
      '      <button type="button" class="btn btn-outline" data-action="undo"' + (total === 0 ? ' disabled' : '') + '>↩ Desfazer</button>',
      '      <button type="button" class="btn btn-outline-danger" data-action="open-reset"' + (total === 0 ? ' disabled' : '') + '>🔄 Nova Partida</button>',
      '    </div>',
      '  </section>',
      '  <section class="bingo-board-panel">',
      '    <div class="bingo-board-header">',
      '      <h2>Painel de Números (1 a 75)</h2>',
      '      <span class="hint-shortcut">Atalho: tecla Espaço para sortear</span>',
      '    </div>',
      renderBoardHtml(drawnSet, lastNum),
      '  </section>',
      '</div>',
      modalHtml
    ].join('\n');

    bindEvents();
  }

  function bindEvents() {
    if (!rootEl) return;

    var actionButtons = rootEl.querySelectorAll('[data-action]');
    for (var i = 0; i < actionButtons.length; i++) {
      actionButtons[i].addEventListener('click', handleAction);
    }

    var backdrop = rootEl.querySelector('[data-modal-backdrop]');
    if (backdrop) {
      backdrop.addEventListener('click', function (ev) {
        if (ev.target === backdrop) {
          closeModal();
        }
      });
    }

    // Inputs inside Cartelas modal
    var batchInput = document.getElementById('bingoBatchInput');
    if (batchInput) {
      batchInput.addEventListener('change', function () {
        state.batchCode = normalizeBatchCode(batchInput.value);
        batchInput.value = state.batchCode;
        saveState();
        render(false);
      });
    }

    var countInput = document.getElementById('bingoCountInput');
    if (countInput) {
      countInput.addEventListener('change', function () {
        var val = Math.max(1, Math.min(40, parseInt(countInput.value, 10) || 12));
        state.cardCount = val;
        saveState();
        render(false);
      });
    }

    var namesInput = document.getElementById('bingoNamesInput');
    if (namesInput) {
      namesInput.addEventListener('input', function () {
        state.playerNamesText = namesInput.value;
        saveState();
        // Update visible card labels without losing textarea focus
        var nameEls = rootEl.querySelectorAll('.card-item');
        for (var j = 0; j < nameEls.length; j++) {
          var numEl = nameEls[j].querySelector('.card-item-name');
          if (numEl) {
            var nm = getPlayerNameForCard(j + 1);
            numEl.textContent = nm ? nm : 'Cartela livre';
          }
        }
      });
    }

    var verifyNumInput = document.getElementById('verifyNumInput');
    if (verifyNumInput) {
      verifyNumInput.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          applyVerifyInputsAndRender();
        }
      });
    }

    var verifyBatchInput = document.getElementById('verifyBatchInput');
    if (verifyBatchInput) {
      verifyBatchInput.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          applyVerifyInputsAndRender();
        }
      });
    }
  }

  function applyVerifyInputsAndRender() {
    var numEl = document.getElementById('verifyNumInput');
    var batchEl = document.getElementById('verifyBatchInput');
    if (numEl) verifyCardNumber = Math.max(1, Math.min(999, parseInt(numEl.value, 10) || 1));
    if (batchEl) verifyBatchOverride = normalizeBatchCode(batchEl.value);
    render(false);
  }

  function handleAction(ev) {
    var btn = ev.currentTarget;
    var action = btn.getAttribute('data-action');
    if (!action) return;

    switch (action) {
      case 'draw':
        drawNumber();
        break;
      case 'undo':
        undoLast();
        break;
      case 'set-mode':
        setWinMode(btn.getAttribute('data-mode'));
        break;
      case 'open-cards':
        activeModal = 'cards';
        render(false);
        break;
      case 'sync-roster':
        break;
      case 'open-verify':
        verifyBatchOverride = state.batchCode;
        activeModal = 'verify';
        render(false);
        break;
      case 'run-verify':
        applyVerifyInputsAndRender();
        break;
      case 'open-reset':
        if (isDrawing || state.drawn.length === 0) return;
        activeModal = 'confirmReset';
        render(false);
        break;
      case 'confirm-reset':
        resetGame();
        break;
      case 'close-modal':
        closeModal();
        break;
      case 'print-cards':
        printCards();
        break;
      case 'dl-png':
        downloadCardPng(parseInt(btn.getAttribute('data-num'), 10));
        break;
      case 'dl-html':
        downloadInteractiveCard(parseInt(btn.getAttribute('data-num'), 10));
        break;
    }
  }

  function mount(container, backCallback) {
    rootEl = container;
    onBackToMenu = backCallback || null;
    activeModal = null;
    render(false);
  }

  function unmount() {
    clearSpinTimer();
    if (window.JogosNatal.Audio) window.JogosNatal.Audio.stopSpeech();
    rootEl = null;
    activeModal = null;
  }

  function handleKeyDown(ev) {
    if (ev.key === 'Escape' && activeModal) {
      ev.preventDefault();
      closeModal();
      return true;
    }
    if (!activeModal && !isDrawing && (ev.code === 'Space' || ev.key === ' ')) {
      ev.preventDefault();
      drawNumber();
      return true;
    }
    return false;
  }

  window.JogosNatal.Bingo = {
    mount: mount,
    unmount: unmount,
    handleKeyDown: handleKeyDown,
    hasSavedProgress: hasSavedProgress,
    generateCard: generateCard,
    checkCardWin: checkCardWin,
    buildInteractiveCardHtml: buildInteractiveCardHtml,
    getLetterForNumber: getLetterForNumber,
    WIN_MODES: WIN_MODES,
    LETTERS: LETTERS,
    RANGES: RANGES
  };
})();
