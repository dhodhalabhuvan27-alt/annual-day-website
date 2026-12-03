import confetti from 'canvas-confetti';
import { sound } from './audio.js';

export function setupPassStudio() {
  const nameInput = document.getElementById('pass-name-input');
  const regInput = document.getElementById('pass-reg-input');
  const schoolSelect = document.getElementById('pass-school-select');
  const tierSelect = document.getElementById('pass-tier-select');
  const colorPicker = document.querySelectorAll('.pass-color-btn');

  const card = document.getElementById('pass-3d-card');
  const cardInner = document.getElementById('pass-3d-inner');
  const flipBtn = document.getElementById('pass-flip-btn');
  const downloadBtn = document.getElementById('pass-download-btn');

  // Badge elements
  const displayName = document.getElementById('badge-display-name');
  const displayReg = document.getElementById('badge-display-reg');
  const displaySchool = document.getElementById('badge-display-school');
  const displayTier = document.getElementById('badge-display-tier');
  const displaySerial = document.getElementById('badge-display-serial');
  const displayAvatar = document.getElementById('badge-avatar-initials');
  const qrCanvas = document.getElementById('badge-qr-canvas');

  let activeTheme = 'cyan';
  let isFlipped = false;

  // Generate procedural QR-like matrix
  function drawProceduralQR(canvas, text) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const size = canvas.width || 100;
    ctx.clearRect(0, 0, size, size);

    // Dark background
    ctx.fillStyle = '#070f1e';
    ctx.fillRect(0, 0, size, size);

    // Simple pseudo-random hash from string
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = ((hash << 5) - hash) + text.charCodeAt(i);
      hash |= 0;
    }

    const gridSize = 15;
    const cellSize = size / gridSize;

    // Fixed corner marker blocks
    function drawCorner(x, y) {
      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(x * cellSize, y * cellSize, 3 * cellSize, 3 * cellSize);
      ctx.fillStyle = '#070f1e';
      ctx.fillRect((x + 0.6) * cellSize, (y + 0.6) * cellSize, 1.8 * cellSize, 1.8 * cellSize);
      ctx.fillStyle = '#00f0ff';
      ctx.fillRect((x + 1) * cellSize, (y + 1) * cellSize, cellSize, cellSize);
    }

    drawCorner(1, 1);
    drawCorner(gridSize - 4, 1);
    drawCorner(1, gridSize - 4);

    // Draw pseudo-random data dots based on input
    ctx.fillStyle = '#ffffff';
    let seed = Math.abs(hash) || 4242;
    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        // Skip corner markers
        if ((r < 5 && c < 5) || (r < 5 && c >= gridSize - 5) || (r >= gridSize - 5 && c < 5)) {
          continue;
        }
        seed = (seed * 9301 + 49297) % 233280;
        const rnd = seed / 233280;
        if (rnd > 0.55) {
          ctx.fillRect(c * cellSize + 1, r * cellSize + 1, cellSize - 2, cellSize - 2);
        }
      }
    }
  }

  function updateBadge() {
    const name = nameInput.value.trim() || 'Alexandre Desmarais';
    const reg = regInput.value.trim().toUpperCase() || '23BCS0419';
    const school = schoolSelect.value || 'School of Computer Science & Eng.';
    const tier = tierSelect.value || 'VIP ALL-ACCESS PASS';

    displayName.textContent = name;
    displayReg.textContent = reg;
    displaySchool.textContent = school;
    displayTier.textContent = tier;

    const initials = name.split(' ').filter(Boolean).map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'VM';
    if (displayAvatar) displayAvatar.textContent = initials;

    // Generate serial number
    const hashStr = `${name}-${reg}-${tier}`;
    let num = 0;
    for (let i = 0; i < hashStr.length; i++) num = (num + hashStr.charCodeAt(i) * (i + 1)) % 999999;
    const serial = `VITM-26-${String(num).padStart(6, '0')}`;
    displaySerial.textContent = serial;

    drawProceduralQR(qrCanvas, `${name}|${reg}|${serial}`);
  }

  // 3D Card Tilt Physics
  if (card) {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -16;
      const rotateY = ((x - centerX) / centerX) * 16;

      const foilX = (x / rect.width) * 100;
      const foilY = (y / rect.height) * 100;

      card.style.setProperty('--foil-x', `${foilX}%`);
      card.style.setProperty('--foil-y', `${foilY}%`);

      if (!isFlipped) {
        cardInner.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      } else {
        cardInner.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY + 180}deg)`;
      }
    });

    card.addEventListener('mouseleave', () => {
      card.style.setProperty('--foil-x', '50%');
      card.style.setProperty('--foil-y', '50%');
      if (!isFlipped) {
        cardInner.style.transform = 'rotateX(0deg) rotateY(0deg)';
      } else {
        cardInner.style.transform = 'rotateX(0deg) rotateY(180deg)';
      }
    });
  }

  // Flip pass
  if (flipBtn) {
    flipBtn.addEventListener('click', () => {
      isFlipped = !isFlipped;
      sound.playChime(659.25);
      if (isFlipped) {
        cardInner.style.transform = 'rotateY(180deg)';
        flipBtn.innerHTML = '<span class="icon">🔄</span> Show Front Pass';
      } else {
        cardInner.style.transform = 'rotateY(0deg)';
        flipBtn.innerHTML = '<span class="icon">🔄</span> Flip Badge (Terms & QR)';
      }
    });
  }

  // Color picker
  colorPicker.forEach(btn => {
    btn.addEventListener('click', () => {
      colorPicker.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeTheme = btn.dataset.color || 'cyan';
      card.setAttribute('data-theme', activeTheme);
      sound.playChime(783.99);
    });
  });

  // Inputs event listener
  [nameInput, regInput, schoolSelect, tierSelect].forEach(input => {
    if (input) {
      input.addEventListener('input', () => {
        updateBadge();
      });
    }
  });

  // Download pass as image
  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      sound.playCelebrationChord();
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#00f0ff', '#ff7e5f', '#ffd166', '#a06cd5']
      });

      // Render badge to canvas for download
      renderBadgeToDownload();
    });
  }

  function renderBadgeToDownload() {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 920;
    const ctx = canvas.getContext('2d');

    // Background Gradient
    const grad = ctx.createLinearGradient(0, 0, 600, 920);
    if (activeTheme === 'gold') {
      grad.addColorStop(0, '#1c1505');
      grad.addColorStop(0.5, '#2e2107');
      grad.addColorStop(1, '#0b0902');
    } else if (activeTheme === 'magenta') {
      grad.addColorStop(0, '#1e0520');
      grad.addColorStop(0.5, '#350a36');
      grad.addColorStop(1, '#0e0210');
    } else {
      grad.addColorStop(0, '#041124');
      grad.addColorStop(0.5, '#091c38');
      grad.addColorStop(1, '#020610');
    }

    ctx.fillStyle = grad;
    ctx.roundRect(0, 0, 600, 920, 28);
    ctx.fill();

    // Border
    ctx.strokeStyle = activeTheme === 'gold' ? '#ffd166' : (activeTheme === 'magenta' ? '#ff3388' : '#00f0ff');
    ctx.lineWidth = 4;
    ctx.roundRect(4, 4, 592, 912, 26);
    ctx.stroke();

    // Header Lanyard Slot
    ctx.fillStyle = '#060d19';
    ctx.roundRect(240, 20, 120, 16, 8);
    ctx.fill();

    // Institution Branding
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('VIT MAURITIUS', 300, 95);

    ctx.fillStyle = activeTheme === 'gold' ? '#ffd166' : '#00f0ff';
    ctx.font = '600 15px sans-serif';
    ctx.fillText('ANNUAL DAY GALA 2026 • KALEIDOSCOPE', 300, 125);

    // Tier Ribbon
    ctx.fillStyle = activeTheme === 'gold' ? '#e6b800' : (activeTheme === 'magenta' ? '#e60067' : '#00b4d8');
    ctx.roundRect(80, 160, 440, 48, 12);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(displayTier.textContent, 300, 192);

    // Holographic Foil Strip
    const foilGrad = ctx.createLinearGradient(0, 230, 600, 245);
    foilGrad.addColorStop(0, 'rgba(255,0,128,0.7)');
    foilGrad.addColorStop(0.25, 'rgba(0,240,255,0.7)');
    foilGrad.addColorStop(0.5, 'rgba(255,230,0,0.7)');
    foilGrad.addColorStop(0.75, 'rgba(0,255,136,0.7)');
    foilGrad.addColorStop(1, 'rgba(180,0,255,0.7)');
    ctx.fillStyle = foilGrad;
    ctx.fillRect(40, 230, 520, 8);

    // Attendee Photo / Avatar Circle
    ctx.fillStyle = '#0c1a2e';
    ctx.beginPath();
    ctx.arc(300, 360, 80, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = activeTheme === 'gold' ? '#ffd166' : '#00f0ff';
    ctx.lineWidth = 5;
    ctx.stroke();

    // Avatar Icon or Initial
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 70px "Space Grotesk", sans-serif';
    const initials = displayName.textContent.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'VM';
    ctx.fillText(initials, 300, 385);

    // Attendee Name
    ctx.font = 'bold 32px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(displayName.textContent, 300, 490);

    // Reg No
    ctx.font = '600 20px monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(displayReg.textContent, 300, 525);

    // School
    ctx.font = '500 17px sans-serif';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(displaySchool.textContent, 300, 560);

    // QR Code
    if (qrCanvas) {
      ctx.drawImage(qrCanvas, 225, 610, 150, 150);
    }

    // Serial & Security
    ctx.font = 'bold 16px monospace';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(displaySerial.textContent, 300, 795);

    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#64748b';
    ctx.fillText('OFFICIAL DIGITAL CREDENTIAL • INDIAN OCEAN INTERNATIONAL CAMPUS', 300, 835);
    ctx.fillText('Present this pass with campus ID at the Grand Baie Entrance Gate', 300, 858);

    // Trigger download
    const link = document.createElement('a');
    link.download = `VIT-Mauritius-Pass-${displayReg.textContent}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  // Initial draw
  updateBadge();
}
