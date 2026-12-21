(function () {
  // 1. Mobile Navigation Drawer
  const btn = document.getElementById('vault-menu-btn');
  const nav = document.getElementById('vault-nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      const open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // 2. Local Browser File Hash Checker (on /verify-checksum/)
  const KNOWN_HASHES = {
    "5bb059f84da3b01c5565d5debc6a6424ad0b42521b9dd0e8405a8089bafd60c9": "VERIFIED OFFICIAL FILE: Open-Source FusionFall Reborn December v1.7.1 Windows 64-Bit Archive (FusionFallReborn.com)"
  };
  const zone = document.getElementById('sha256-dropzone');
  const input = document.getElementById('sha256-file-input');
  const out = document.getElementById('sha256-result');
  const expectedInput = document.getElementById('sha256-expected');

  async function hashFile(file) {
    if (!file || !out) return;
    out.innerHTML = '<p style="color:#ffe48f;font-weight:700;">Checking <code>' +
      file.name.replace(/[<>&]/g, '') + '</code> (' + (file.size / (1024 * 1024)).toFixed(2) + ' MB) locally inside your browser...</p>';
    try {
      const buf = await file.arrayBuffer();
      const digest = await crypto.subtle.digest('SHA-256', buf);
      const hex = Array.from(new Uint8Array(digest)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
      const exp = ((expectedInput && expectedInput.value) || '').trim().toLowerCase();
      if (KNOWN_HASHES[hex]) {
        out.innerHTML = '<div class="safe-panel"><h3>' + KNOWN_HASHES[hex] + '</h3><p style="margin:0;">SHA-256 Match: <code>' + hex + '</code></p></div>';
      } else if (exp && exp === hex) {
        out.innerHTML = '<div class="safe-panel"><h3>EXACT MATCH VERIFIED</h3><p style="margin:0;"><code>' + hex + '</code></p></div>';
      } else if (exp && exp !== hex) {
        out.innerHTML = '<div class="danger-panel"><h3>FILE HASH DOES NOT MATCH</h3><p style="margin:0;">Computed: <code>' + hex + '</code><br>Expected: <code>' + exp.replace(/[<>&]/g, '') + '</code></p></div>';
      } else {
        out.innerHTML = '<div class="safe-panel"><h3>File Fingerprint Calculated</h3><p style="margin:0;"><code>' + hex + '</code></p></div>';
      }
    } catch (err) {
      out.innerHTML = '<p style="color:#fecdd3;">For huge archives, you can also run <code>Get-FileHash -Algorithm SHA256 "' + file.name.replace(/[<>&"]/g, '') + '"</code> in PowerShell.</p>';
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
})();
