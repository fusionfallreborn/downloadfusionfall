(function () {
  const KNOWN_HASHES = {
    "5bb059f84da3b01c5565d5debc6a6424ad0b42521b9dd0e8405a8089bafd60c9": "MATCH VERIFIED: Official Open-Source FusionFall Reborn December v1.7.1 Windows 64-Bit Archive (FusionFallReborn.com / GitHub)"
  };
  const zone = document.getElementById('sha256-dropzone');
  const input = document.getElementById('sha256-file-input');
  const out = document.getElementById('sha256-result');
  const expectedInput = document.getElementById('sha256-expected');

  async function hashFile(file) {
    if (!file || !out) return;
    out.innerHTML = '<p style="color:#ffe08a;font-weight:700;">Computing Web Crypto SHA-256 digest locally in your browser (0 bytes uploaded) for <code>' +
      file.name.replace(/[<>&]/g, '') + '</code> (' + (file.size / (1024 * 1024)).toFixed(2) + ' MB)...</p>';
    try {
      const buf = await file.arrayBuffer();
      const digest = await crypto.subtle.digest('SHA-256', buf);
      const hex = Array.from(new Uint8Array(digest)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
      const exp = ((expectedInput && expectedInput.value) || '').trim().toLowerCase();
      let verdict = '';
      if (KNOWN_HASHES[hex]) {
        verdict = '<div class="safe-panel"><h3>' + KNOWN_HASHES[hex] + '</h3><p style="margin:0;">Computed SHA-256: <code>' + hex + '</code></p></div>';
      } else if (exp && exp === hex) {
        verdict = '<div class="safe-panel"><h3>EXACT CHECKSUM MATCH</h3><p style="margin:0;">File matches your expected SHA-256 digest: <code>' + hex + '</code></p></div>';
      } else if (exp && exp !== hex) {
        verdict = '<div class="danger-panel"><h3>CHECKSUM MISMATCH — DO NOT RUN</h3><p style="margin:0;">Computed: <code>' + hex + '</code><br>Expected: <code>' + exp.replace(/[<>&]/g, '') + '</code></p></div>';
      } else {
        verdict = '<div class="safe-panel"><h3>Local SHA-256 Digest Computed</h3><p style="margin:0;"><code>' + hex + '</code><br><small>Compare this 64-character hex string against the official GitHub Release or publisher page before executing.</small></p></div>';
      }
      out.innerHTML = verdict;
    } catch (err) {
      out.innerHTML = '<p style="color:#fda4af;">Browser could not hash large file in single buffer: run <code>Get-FileHash -Algorithm SHA256 "' + file.name.replace(/[<>&"]/g, '') + '"</code> in Windows PowerShell.</p>';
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
