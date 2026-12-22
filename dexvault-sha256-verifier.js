(function () {
  const btn = document.getElementById('vault-menu-btn');
  const nav = document.getElementById('vault-nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      const open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* 1. Live FusionFall.org Telemetry Ping */
  const pingEl = document.getElementById('dex-live-ping');
  if (pingEl) {
    const t0 = performance.now();
    fetch('https://fusionfall.org/favicon.ico', { mode: 'no-cors', cache: 'no-store' })
      .then(function () {
        const ms = Math.max(9, Math.round(performance.now() - t0));
        pingEl.textContent = 'FUSIONFALL.ORG ONLINE 24/7 · ' + ms + ' MS';
      })
      .catch(function () {});
  }

  /* 2. Auto-Detect Visitor OS + Interactive 5-Platform Command Deck */
  const ua = navigator.userAgent || '';
  let detectedOs = 'win';
  let detectedLabel = 'Windows 10/11 Detected — Launcher & Browser Ready';
  if (/CrOS/i.test(ua)) {
    detectedOs = 'chromeos';
    detectedLabel = 'Chromebook Detected — Instant ChromeOS Play Ready';
  } else if (/iPhone|iPad|iPod|Android/i.test(ua)) {
    detectedOs = 'mobile';
    detectedLabel = 'Mobile/Tablet Detected — Touch Browser Play Ready';
  } else if (/Mac/i.test(ua)) {
    detectedOs = 'mac';
    detectedLabel = 'macOS Detected — 60 FPS Safari & Chrome Play Ready';
  } else if (/Linux|Steam/i.test(ua)) {
    detectedOs = 'linux';
    detectedLabel = 'Linux / Steam Deck Detected — Browser & Handheld Ready';
  }
  const osBadge = document.getElementById('detected-os-pill');
  if (osBadge) {
    osBadge.textContent = '✓ ' + detectedLabel;
  }

  const osTabs = Array.from(document.querySelectorAll('[data-os-tab]'));
  const osPanels = Array.from(document.querySelectorAll('[data-os-panel]'));
  function activateOs(key) {
    osTabs.forEach(function (t) {
      t.setAttribute('aria-selected', t.getAttribute('data-os-tab') === key ? 'true' : 'false');
    });
    osPanels.forEach(function (p) {
      p.hidden = (p.getAttribute('data-os-panel') !== key);
    });
  }
  if (osTabs.length && osPanels.length) {
    osTabs.forEach(function (t) {
      t.addEventListener('click', function () { activateOs(t.getAttribute('data-os-tab')); });
    });
    activateOs(detectedOs);
  }

  /* 3. Hero DexLabs 4-Screen Monitor Switcher */
  const monSlides = Array.from(document.querySelectorAll('[data-dex-slide]'));
  const monThumbs = Array.from(document.querySelectorAll('[data-dex-thumb]'));
  if (monSlides.length > 1) {
    let sIdx = 0;
    let sTimer = null;
    const showSlide = function (n) {
      sIdx = (n + monSlides.length) % monSlides.length;
      monSlides.forEach(function (s, i) { s.hidden = (i !== sIdx); });
      monThumbs.forEach(function (t, i) { t.setAttribute('aria-selected', i === sIdx ? 'true' : 'false'); });
    };
    monThumbs.forEach(function (t, i) {
      t.addEventListener('click', function () {
        showSlide(i);
        clearInterval(sTimer);
      });
    });
    sTimer = setInterval(function () { showSlide(sIdx + 1); }, 5800);
  }

  /* 4. Local Web Crypto SHA-256 Verifier */
  const KNOWN_HASHES = {
    "5bb059f84da3b01c5565d5debc6a6424ad0b42521b9dd0e8405a8089bafd60c9": "VERIFIED OFFICIAL ARCHIVE: Open-Source FusionFall Reborn December v1.7.1 Windows 64-Bit ZIP (FusionFallReborn.com)"
  };
  const zone = document.getElementById('sha256-dropzone');
  const input = document.getElementById('sha256-file-input');
  const out = document.getElementById('sha256-result');
  const expectedInput = document.getElementById('sha256-expected');

  async function hashFile(file) {
    if (!file || !out) return;
    out.innerHTML = '<p style="color:#b5ff7d;font-weight:700;">Checking <code>' +
      file.name.replace(/[<>&]/g, '') + '</code> locally in your browser...</p>';
    try {
      const buf = await file.arrayBuffer();
      const digest = await crypto.subtle.digest('SHA-256', buf);
      const hex = Array.from(new Uint8Array(digest)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
      const exp = ((expectedInput && expectedInput.value) || '').trim().toLowerCase();
      if (KNOWN_HASHES[hex]) {
        out.innerHTML = '<div class="safe-panel"><h3>' + KNOWN_HASHES[hex] + '</h3><p style="margin:0;">SHA-256: <code>' + hex + '</code></p></div>';
      } else if (exp && exp === hex) {
        out.innerHTML = '<div class="safe-panel"><h3>EXACT CHECKSUM MATCH</h3><p style="margin:0;"><code>' + hex + '</code></p></div>';
      } else if (exp && exp !== hex) {
        out.innerHTML = '<div class="danger-panel"><h3>HASH MISMATCH</h3><p style="margin:0;">Computed: <code>' + hex + '</code><br>Expected: <code>' + exp.replace(/[<>&]/g, '') + '</code></p></div>';
      } else {
        out.innerHTML = '<div class="safe-panel"><h3>Local SHA-256 Computed</h3><p style="margin:0;"><code>' + hex + '</code></p></div>';
      }
    } catch (err) {
      out.innerHTML = '<p style="color:#fecdd3;">Run <code>Get-FileHash -Algorithm SHA256 "' + file.name.replace(/[<>&"]/g, '') + '"</code> in PowerShell for huge files.</p>';
    }
  }

  if (zone && input) {
    zone.addEventListener('click', function () { input.click(); });
    input.addEventListener('change', function () { if (input.files && input.files[0]) hashFile(input.files[0]); });
    zone.addEventListener('dragover', function (e) { e.preventDefault(); zone.classList.add('drag'); });
    zone.addEventListener('dragleave', function () { zone.classList.remove('drag'); });
    zone.addEventListener('drop', function (e) {
      e.preventDefault();
      zone.classList.remove('drag');
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) hashFile(e.dataTransfer.files[0]);
    });
  }

  /* 5. Live Instant Guide Search */
  const dfInput = document.getElementById('vault-live-filter');
  const dfCount = document.getElementById('vault-filter-count');
  if (dfInput) {
    const vcards = Array.from(document.querySelectorAll('.vault-grid .vcard'));
    dfInput.addEventListener('input', function () {
      const q = (dfInput.value || '').trim().toLowerCase();
      let shown = 0;
      vcards.forEach(function (c) {
        const match = !q || c.textContent.toLowerCase().indexOf(q) !== -1;
        c.hidden = !match;
        if (match) shown++;
      });
      if (dfCount) dfCount.textContent = shown + ' guides shown';
    });
  }
})();
