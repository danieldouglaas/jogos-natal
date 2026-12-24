(function () {
  'use strict';

  window.JogosNatal = window.JogosNatal || {};

  var rafId = null;
  var activeCanvas = null;

  var COLORS = [
    '#B91C1C', // Christmas red
    '#DC2626', // Bright red
    '#14532D', // Pine green
    '#15803D', // Emerald green
    '#D97706', // Warm gold
    '#F59E0B', // Bright gold
    '#FDE68A', // Champagne
    '#FFFFFF'  // Snow white
  ];

  function getCanvas() {
    var canvas = document.getElementById('confetti-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'confetti-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.position = 'fixed';
      canvas.style.top = '0';
      canvas.style.left = '0';
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.pointerEvents = 'none';
      canvas.style.zIndex = '9999';
      document.body.appendChild(canvas);
    }
    return canvas;
  }

  function clear() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (activeCanvas) {
      var ctx = activeCanvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, activeCanvas.width, activeCanvas.height);
      }
      activeCanvas.style.display = 'none';
    }
  }

  function launch(durationMs) {
    var duration = typeof durationMs === 'number' ? durationMs : 3500;
    clear();

    var canvas = getCanvas();
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    activeCanvas = canvas;
    canvas.style.display = 'block';

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var width = window.innerWidth;
    var height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var count = 130;
    var pieces = [];
    for (var i = 0; i < count; i++) {
      var fromLeft = i % 2 === 0;
      pieces.push({
        x: fromLeft ? width * (0.05 + Math.random() * 0.35) : width * (0.60 + Math.random() * 0.35),
        y: -20 - Math.random() * height * 0.45,
        vx: (Math.random() - 0.5) * 6.5,
        vy: 2.2 + Math.random() * 4.8,
        w: 8 + Math.random() * 9,
        h: 5 + Math.random() * 7,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.22,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        wobble: Math.random() * 10,
        wobbleSpeed: 0.04 + Math.random() * 0.05,
        shape: Math.random() < 0.25 ? 'circle' : 'rect'
      });
    }

    var startTime = performance.now();

    function frame(now) {
      var elapsed = now - startTime;
      var fadeStart = Math.max(0, duration - 900);
      var alpha = 1;
      if (elapsed > fadeStart) {
        alpha = Math.max(0, 1 - (elapsed - fadeStart) / (duration - fadeStart));
      }

      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = alpha;

      for (var i = 0; i < pieces.length; i++) {
        var p = pieces[i];
        p.wobble += p.wobbleSpeed;
        p.x += p.vx + Math.sin(p.wobble) * 1.1;
        p.y += p.vy;
        p.vy = Math.min(p.vy + 0.045, 7.5);
        p.vx *= 0.992;
        p.rotation += p.vRot;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.w * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }

      if (elapsed < duration) {
        rafId = requestAnimationFrame(frame);
      } else {
        ctx.globalAlpha = 1;
        clear();
      }
    }

    rafId = requestAnimationFrame(frame);
  }

  window.JogosNatal.Confetti = {
    launch: launch,
    clear: clear
  };
})();
