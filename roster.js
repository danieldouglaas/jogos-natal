(function () {
  'use strict';

  window.JogosNatal = window.JogosNatal || {};

  var STORAGE_KEY = 'jogos_natal_roster_v2';
  var LEGACY_KEY = 'jogos_natal_roster_v1';
  var listeners = [];

  var AVATAR_COLORS = [
    '#14532D', '#B91C1C', '#B45309', '#1D4ED8', '#7E22CE', '#0F766E', '#BE185D', '#C2410C'
  ];

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function loadRoster() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed
            .filter(function (p) { return p && typeof p.name === 'string' && p.name.trim(); })
            .map(function (p) {
              return {
                id: p.id || ('r_' + Date.now() + '_' + Math.floor(Math.random() * 10000)),
                name: p.name.trim().slice(0, 32),
                photo: typeof p.photo === 'string' && p.photo.indexOf('data:image/') === 0 ? p.photo : ''
              };
            });
        }
      }
    } catch (e) {
      // ignore storage errors
    }
    return [];
  }

  var roster = loadRoster();

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(roster));
    } catch (e) {
      alert('Espaço de armazenamento cheio no navegador. Tente remover alguma foto.');
    }
  }

  function notify() {
    for (var i = 0; i < listeners.length; i++) {
      try {
        listeners[i](getAll());
      } catch (e) {
        // ignore listener errors
      }
    }
  }

  function getAll() {
    return roster.map(function (p) {
      return { id: p.id, name: p.name, photo: p.photo || '' };
    });
  }

  function findPhoto(id, name) {
    var i;
    if (id) {
      for (i = 0; i < roster.length; i++) {
        if (roster[i].id === id && roster[i].photo) return roster[i].photo;
      }
    }
    if (name) {
      var target = String(name).trim().toLowerCase();
      for (i = 0; i < roster.length; i++) {
        if (roster[i].name.trim().toLowerCase() === target && roster[i].photo) return roster[i].photo;
      }
    }
    return '';
  }

  function getInitial(name) {
    var clean = String(name || '?').trim();
    return clean ? clean.charAt(0).toUpperCase() : '?';
  }

  function getColorForName(name) {
    var str = String(name || '');
    var hash = 0;
    for (var i = 0; i < str.length; i++) {
      hash = (hash * 31 + str.charCodeAt(i)) | 0;
    }
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
  }

  function renderAvatarHtml(id, name, sizeClass) {
    var cls = 'player-avatar' + (sizeClass ? ' ' + sizeClass : '');
    var photo = findPhoto(id, name);
    if (photo) {
      return '<img class="' + cls + '" src="' + photo + '" alt="' + escapeHtml(name) + '">';
    }
    var bg = getColorForName(name);
    return '<span class="' + cls + ' is-initial" style="background:' + bg + ';" aria-hidden="true">' + escapeHtml(getInitial(name)) + '</span>';
  }

  function resizeImageFile(file, callback) {
    if (!file || !file.type || file.type.indexOf('image/') !== 0) {
      callback('');
      return;
    }
    var reader = new FileReader();
    reader.onload = function (ev) {
      var img = new Image();
      img.onload = function () {
        var size = 160;
        var canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        var ctx = canvas.getContext('2d');
        if (!ctx) {
          callback('');
          return;
        }
        // Center-crop square
        var minSide = Math.min(img.width, img.height);
        var sx = (img.width - minSide) / 2;
        var sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        try {
          callback(canvas.toDataURL('image/jpeg', 0.8));
        } catch (e) {
          callback('');
        }
      };
      img.onerror = function () { callback(''); };
      img.src = ev.target.result;
    };
    reader.onerror = function () { callback(''); };
    reader.readAsDataURL(file);
  }

  function add(name, photo) {
    var clean = String(name || '').trim();
    if (!clean) return null;
    var item = {
      id: 'r_' + Date.now() + '_' + Math.floor(Math.random() * 100000),
      name: clean.slice(0, 32),
      photo: typeof photo === 'string' ? photo : ''
    };
    roster.push(item);
    save();
    notify();
    return item;
  }

  function setPhoto(id, photoDataUrl) {
    for (var i = 0; i < roster.length; i++) {
      if (roster[i].id === id) {
        roster[i].photo = typeof photoDataUrl === 'string' ? photoDataUrl : '';
        save();
        notify();
        return roster[i];
      }
    }
    return null;
  }

  function remove(id) {
    roster = roster.filter(function (p) { return p.id !== id; });
    save();
    notify();
  }

  function move(index, delta) {
    var target = index + delta;
    if (target < 0 || target >= roster.length) return;
    var tmp = roster[index];
    roster[index] = roster[target];
    roster[target] = tmp;
    save();
    notify();
  }

  function clear() {
    roster = [];
    save();
    notify();
  }

  function loadSamples() {
    var samples = ['Vovó Maria', 'Vovô João', 'Tio Carlos', 'Tia Ana', 'Pedro', 'Bia'];
    for (var i = 0; i < samples.length; i++) {
      roster.push({
        id: 'r_' + Date.now() + '_' + i + '_' + Math.floor(Math.random() * 10000),
        name: samples[i],
        photo: ''
      });
    }
    save();
    notify();
  }

  function onChange(cb) {
    if (typeof cb === 'function') listeners.push(cb);
  }

  window.JogosNatal.Roster = {
    getAll: getAll,
    findPhoto: findPhoto,
    renderAvatarHtml: renderAvatarHtml,
    resizeImageFile: resizeImageFile,
    add: add,
    setPhoto: setPhoto,
    remove: remove,
    move: move,
    clear: clear,
    loadSamples: loadSamples,
    onChange: onChange
  };
})();
