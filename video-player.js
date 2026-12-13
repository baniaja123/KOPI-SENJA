(() => {
  const canvas = document.getElementById("senjaVideoCanvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const playBtn = document.getElementById("videoPlayBtn");
  const muteBtn = document.getElementById("videoMuteBtn");
  const restartBtn = document.getElementById("videoRestartBtn");
  const downloadBtn = document.getElementById("videoDownloadBtn");
  const progressBar = document.getElementById("videoProgressBar");
  const timeLabel = document.getElementById("videoTimeLabel");
  const chapterBtns = document.querySelectorAll("[data-video-scene]");
  const statusNote = document.getElementById("videoStatusNote");

  const W = 1280;
  const H = 720;
  const SCENE_DURATION = 4.2; // detik per adegan
  const FADE_DURATION = 0.65; // detik transisi antar adegan

  const SCENES = [
    {
      label: "01 · Iklan Brand",
      src: "assets/images/hero-bg.jpg",
      eyebrow: "KOPI SENJA · SURAKARTA",
      title: "MENIKMATI SENJA, MERAYAKAN CERITA",
      subtitle: "Kedai kopi hangat tempat setiap cangkir menyatukan rasa dan suasana.",
      zoomStart: 1.0,
      zoomEnd: 1.1,
      panXStart: -0.06,
      panXEnd: 0.06,
    },
    {
      label: "02 · Proses Espresso",
      src: "assets/images/menu-espresso-aesthetic.jpg",
      eyebrow: "01 · PROSES PEMBUATAN",
      title: "EKSTRAKSI ESPRESSO BER-CREMA KEEMASAN",
      subtitle: "Biji pilihan digiling segar dan diekstraksi presisi oleh barista kami.",
      zoomStart: 1.08,
      zoomEnd: 1.0,
      panXStart: 0.05,
      panXEnd: -0.04,
    },
    {
      label: "03 · Seduh V60",
      src: "assets/images/cat-coffee.jpg",
      eyebrow: "02 · MANUAL BREW V60",
      title: "SEDUHAN TANGAN PENUH KETELITIAN",
      subtitle: "Menuangkan air hangat perlahan untuk menjaga aroma dan rasa asli kopi.",
      zoomStart: 1.0,
      zoomEnd: 1.12,
      panXStart: -0.03,
      panXEnd: 0.03,
    },
    {
      label: "04 · Kopi & Non-Kopi",
      src: "assets/images/user-cappuccino.jpg",
      eyebrow: "03 · KOPI & NON-KOPI",
      title: "HANGAT MAUPUN DINGIN SESUAI SELERA",
      subtitle: "Cappuccino, Kopi Susu Senja, Matcha Oat Latte, hingga Belgian Chocolate.",
      zoomStart: 1.09,
      zoomEnd: 1.01,
      panXStart: 0.04,
      panXEnd: -0.04,
    },
    {
      label: "05 · Momen Menikmati",
      src: "assets/images/story-interior-1.jpg",
      eyebrow: "04 · MOMEN MENIKMATI",
      title: "DATANG UNTUK KOPI, KEMBALI KARENA SUASANA",
      subtitle: "Ruang nyaman untuk bekerja, berbincang santai, atau menikmati senja.",
      zoomStart: 1.0,
      zoomEnd: 1.1,
      panXStart: -0.08,
      panXEnd: 0.08,
    },
    {
      label: "06 · Kunjungi Kami",
      src: "assets/images/story-interior-2.jpg",
      eyebrow: "BUKA SETIAP HARI · 07.00 – 23.00 WIB",
      title: "KUNJUNGI KOPI SENJA SURAKARTA",
      subtitle: "Pesan langsung dari website atau mampir bersama sahabat sore ini.",
      zoomStart: 1.08,
      zoomEnd: 1.0,
      panXStart: 0.05,
      panXEnd: -0.03,
    },
  ];

  const TOTAL_DURATION = SCENES.length * SCENE_DURATION;
  const loadedImages = new Array(SCENES.length).fill(null);

  let currentTime = 0;
  let lastFrameTs = null;
  let isPlaying = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let isMuted = true;
  let rafId = null;

  // Web Audio Ambient Acoustic Pad (tanpa file eksternal)
  let audioCtx = null;
  let masterGain = null;
  let chordInterval = null;
  let audioDestNode = null;

  const CHORDS = [
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [164.81, 196.0, 246.94, 293.66], // Em7
    [146.83, 174.61, 220.0, 261.63], // Dm7
    [130.81, 196.0, 246.94, 329.63], // Cmaj7
  ];
  let chordStep = 0;

  function ensureAudio() {
    if (audioCtx) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    audioCtx = new AudioContextClass();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = isMuted ? 0 : 0.16;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 950;

    masterGain.connect(filter);
    filter.connect(audioCtx.destination);

    if (audioCtx.createMediaStreamDestination) {
      audioDestNode = audioCtx.createMediaStreamDestination();
      filter.connect(audioDestNode);
    }

    const playChord = () => {
      if (!audioCtx || audioCtx.state !== "running") return;
      const notes = CHORDS[chordStep % CHORDS.length];
      chordStep += 1;
      const now = audioCtx.currentTime;

      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const noteGain = audioCtx.createGain();
        osc.type = idx === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, now);

        noteGain.gain.setValueAtTime(0.0001, now);
        noteGain.gain.linearRampToValueAtTime(0.18 / notes.length, now + 0.45);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.9);

        osc.connect(noteGain);
        noteGain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 4.0);
      });
    };

    playChord();
    chordInterval = setInterval(playChord, 3800);
  }

  function updateAudioState() {
    if (!audioCtx || !masterGain) return;
    if (isPlaying && !isMuted) {
      if (audioCtx.state === "suspended") audioCtx.resume();
      masterGain.gain.setTargetAtTime(0.16, audioCtx.currentTime, 0.2);
    } else {
      masterGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.15);
    }
  }

  function drawCoverImage(img, scene, progress, opacity) {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    const ease = progress * progress * (3 - 2 * progress);
    const zoom = scene.zoomStart + (scene.zoomEnd - scene.zoomStart) * ease;
    const panX = scene.panXStart + (scene.panXEnd - scene.panXStart) * ease;

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const targetRatio = W / H;

    let drawW, drawH;
    if (imgRatio > targetRatio) {
      drawH = H * zoom * 1.06;
      drawW = drawH * imgRatio;
    } else {
      drawW = W * zoom * 1.06;
      drawH = drawW / imgRatio;
    }

    const extraX = Math.max(0, drawW - W);
    const extraY = Math.max(0, drawH - H);
    const dx = -extraX * (0.5 + panX);
    const dy = -extraY * 0.46;

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.drawImage(img, dx, dy, drawW, drawH);
    ctx.restore();
  }

  function wrapLines(text, maxWidth, font) {
    ctx.font = font;
    const words = text.split(" ");
    const lines = [];
    let current = "";
    words.forEach((word) => {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    });
    if (current) lines.push(current);
    return lines;
  }

  function renderFrame() {
    ctx.fillStyle = "#16110c";
    ctx.fillRect(0, 0, W, H);

    const clamped = Math.max(0, Math.min(TOTAL_DURATION - 0.001, currentTime));
    const sIdx = Math.floor(clamped / SCENE_DURATION);
    const localTime = clamped - sIdx * SCENE_DURATION;
    const progress = localTime / SCENE_DURATION;
    const scene = SCENES[sIdx];

    drawCoverImage(loadedImages[sIdx], scene, progress, 1);

    // Transisi silang halus ke adegan berikutnya
    if (sIdx < SCENES.length - 1 && localTime >= SCENE_DURATION - FADE_DURATION) {
      const fadeAlpha =
        (localTime - (SCENE_DURATION - FADE_DURATION)) / FADE_DURATION;
      drawCoverImage(loadedImages[sIdx + 1], SCENES[sIdx + 1], 0, fadeAlpha);
    }

    // Lapisan gradasi gelap sinematik di bagian bawah
    const grad = ctx.createLinearGradient(0, H * 0.42, 0, H);
    grad.addColorStop(0, "rgba(14, 10, 7, 0.05)");
    grad.addColorStop(0.55, "rgba(14, 10, 7, 0.55)");
    grad.addColorStop(1, "rgba(14, 10, 7, 0.90)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Badge merek di pojok kiri atas
    ctx.fillStyle = "rgba(22, 17, 12, 0.72)";
    ctx.fillRect(48, 36, 206, 40);
    ctx.strokeStyle = "rgba(199, 161, 122, 0.55)";
    ctx.lineWidth = 1;
    ctx.strokeRect(48, 36, 206, 40);

    ctx.fillStyle = "#c7a17a";
    ctx.font = '600 15px "Oswald", sans-serif';
    ctx.textBaseline = "middle";
    ctx.fillText("KOPI SENJA · SURAKARTA", 64, 56);

    // Animasi masuk/keluar teks adegan
    let textAlpha = 1;
    if (localTime < 0.45) textAlpha = localTime / 0.45;
    else if (localTime > SCENE_DURATION - 0.45) {
      textAlpha = (SCENE_DURATION - localTime) / 0.45;
    }
    textAlpha = Math.max(0, Math.min(1, textAlpha));
    const slideOffset = (1 - Math.min(1, localTime / 0.55)) * 16;

    ctx.save();
    ctx.globalAlpha = textAlpha;
    ctx.textBaseline = "alphabetic";

    ctx.fillStyle = "#c7a17a";
    ctx.font = '600 17px "Open Sans", sans-serif';
    ctx.fillText(scene.eyebrow, 52, H - 178 + slideOffset);

    ctx.fillStyle = "#ffffff";
    const titleFont = '500 44px "Oswald", sans-serif';
    const titleLines = wrapLines(scene.title, W - 104, titleFont);
    ctx.font = titleFont;
    titleLines.forEach((line, idx) => {
      ctx.fillText(line, 52, H - 122 + idx * 48 + slideOffset);
    });

    const subY = H - 122 + (titleLines.length - 1) * 48 + 42 + slideOffset;
    ctx.fillStyle = "rgba(245, 241, 234, 0.92)";
    ctx.font = '400 20px "Open Sans", sans-serif';
    ctx.fillText(scene.subtitle, 52, subY);
    ctx.restore();

    // Update UI kontrol
    const pct = (clamped / TOTAL_DURATION) * 100;
    if (progressBar) progressBar.style.width = `${pct.toFixed(2)}%`;
    if (timeLabel) {
      const curSec = String(Math.floor(clamped)).padStart(2, "0");
      const totSec = String(Math.round(TOTAL_DURATION)).padStart(2, "0");
      timeLabel.textContent = `00:${curSec} / 00:${totSec}`;
    }

    chapterBtns.forEach((btn) => {
      const idx = Number(btn.getAttribute("data-video-scene"));
      btn.classList.toggle("is-active", idx === sIdx);
    });
  }

  function tick(ts) {
    if (lastFrameTs === null) lastFrameTs = ts;
    const dt = Math.min(0.1, (ts - lastFrameTs) / 1000);
    lastFrameTs = ts;

    if (isPlaying) {
      currentTime += dt;
      if (currentTime >= TOTAL_DURATION) {
        currentTime = 0;
      }
    }

    renderFrame();
    rafId = requestAnimationFrame(tick);
  }

  function syncPlayLabel() {
    if (!playBtn) return;
    playBtn.textContent = isPlaying ? "JEDA VIDEO" : "PUTAR VIDEO";
    playBtn.setAttribute("aria-pressed", String(isPlaying));
  }

  function syncMuteLabel() {
    if (!muteBtn) return;
    muteBtn.textContent = isMuted ? "MUSIK: MATI" : "MUSIK: NYALA";
    muteBtn.setAttribute("aria-pressed", String(!isMuted));
  }

  if (playBtn) {
    playBtn.addEventListener("click", () => {
      isPlaying = !isPlaying;
      lastFrameTs = null;
      syncPlayLabel();
      updateAudioState();
    });
  }

  if (muteBtn) {
    muteBtn.addEventListener("click", () => {
      isMuted = !isMuted;
      ensureAudio();
      if (!isPlaying && !isMuted) {
        isPlaying = true;
        syncPlayLabel();
      }
      syncMuteLabel();
      updateAudioState();
    });
  }

  if (restartBtn) {
    restartBtn.addEventListener("click", () => {
      currentTime = 0;
      isPlaying = true;
      lastFrameTs = null;
      syncPlayLabel();
      updateAudioState();
      renderFrame();
    });
  }

  chapterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-video-scene"));
      if (Number.isNaN(idx)) return;
      currentTime = idx * SCENE_DURATION + 0.02;
      isPlaying = true;
      lastFrameTs = null;
      syncPlayLabel();
      updateAudioState();
      renderFrame();
    });
  });

  // Ekspor video langsung ke file .webm lewat MediaRecorder browser
  if (downloadBtn) {
    downloadBtn.addEventListener("click", () => {
      if (typeof MediaRecorder === "undefined" || !canvas.captureStream) {
        if (statusNote) {
          statusNote.hidden = false;
          statusNote.textContent =
            "Browser Anda belum mendukung perekaman video otomatis. Gunakan Chrome atau Edge versi terbaru.";
        }
        return;
      }

      downloadBtn.disabled = true;
      downloadBtn.textContent = "MEREKAM VIDEO (25 DETIK)...";
      if (statusNote) {
        statusNote.hidden = false;
        statusNote.textContent =
          "Sedang merender 1 siklus penuh video Kopi Senja ke format .webm, mohon tunggu sebentar...";
      }

      currentTime = 0;
      isPlaying = true;
      lastFrameTs = null;
      syncPlayLabel();

      const stream = canvas.captureStream(30);
      if (audioDestNode && !isMuted) {
        audioDestNode.stream.getAudioTracks().forEach((track) => {
          stream.addTrack(track);
        });
      }

      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : "video/webm";

      const recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 4000000,
      });
      const chunks = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "kopi-senja-promo.webm";
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);

        downloadBtn.disabled = false;
        downloadBtn.textContent = "UNDUH VIDEO (.WEBM)";
        if (statusNote) {
          statusNote.textContent =
            "Video kopi-senja-promo.webm berhasil diunduh!";
        }
      };

      recorder.start();
      setTimeout(() => {
        if (recorder.state === "recording") recorder.stop();
      }, Math.ceil(TOTAL_DURATION * 1000) + 150);
    });
  }

  // Muat seluruh gambar adegan lalu jalankan loop animasi
  Promise.all(
    SCENES.map(
      (scene, idx) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = () => {
            loadedImages[idx] = img;
            resolve();
          };
          img.onerror = () => resolve();
          img.src = scene.src;
        })
    )
  ).then(() => {
    syncPlayLabel();
    syncMuteLabel();
    renderFrame();
    if (!rafId) rafId = requestAnimationFrame(tick);
  });
})();
