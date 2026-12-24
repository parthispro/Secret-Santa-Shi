(() => {
  const cfg = window.SANTA_CONFIG;
  if (!cfg) return;

  const mainContent = document.getElementById('main-content');
  const giftOverlay = document.getElementById('gift-overlay');
  const unwrapBtn = document.getElementById('unwrap-btn');
  const unwrapSilentBtn = document.getElementById('unwrap-silent-btn');

  const heroAvatar = document.getElementById('hero-avatar');
  const heroAvatarCaption = document.getElementById('hero-avatar-caption');
  const heroMetaLine = document.getElementById('hero-meta-line');
  const heroHeading = document.getElementById('main-hero-heading');
  const heroName = document.getElementById('hero-name');
  const heroAka = document.getElementById('hero-aka');
  const giftToName = document.getElementById('gift-to-name');
  const giftToAka = document.getElementById('gift-to-aka');

  const audio = document.getElementById('bg-audio');
  const miniPlayer = document.getElementById('mini-player');
  const playerLive = document.getElementById('player-live');
  const playerStatus = document.getElementById('player-status');
  const playPauseBtn = document.getElementById('play-pause-btn');
  const iconPlay = document.getElementById('icon-play');
  const iconPause = document.getElementById('icon-pause');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const muteBtn = document.getElementById('mute-btn');
  const iconVol = document.getElementById('icon-vol');
  const iconMuted = document.getElementById('icon-muted');
  const seekBar = document.getElementById('seek-bar');
  const volumeBar = document.getElementById('volume-bar');
  const collapseBtn = document.getElementById('player-collapse-btn');
  const playerTitle = document.getElementById('player-title');
  const playerArtist = document.getElementById('player-artist');
  const timeCurrent = document.getElementById('time-current');
  const timeDuration = document.getElementById('time-duration');

  const galleryGrid = document.getElementById('gallery-grid');
  const playlistGrid = document.getElementById('playlist-grid');
  const loreLeadTitle = document.getElementById('lore-lead-title');
  const loreLeadSub = document.getElementById('lore-lead-sub');
  const loreLeadDesc = document.getElementById('lore-lead-desc');
  const talentsList = document.getElementById('talents-list');

  const jarNote = document.getElementById('jar-note');
  const jarNoteTag = document.getElementById('jar-note-tag');
  const jarNoteText = document.getElementById('jar-note-text');
  const jarDots = document.getElementById('jar-dots');
  const jarCounter = document.getElementById('jar-counter');
  const prevQuoteBtn = document.getElementById('prev-quote-btn');
  const nextQuoteBtn = document.getElementById('next-quote-btn');

  const letterGreeting = document.getElementById('letter-greeting');
  const letterBody = document.getElementById('letter-body');
  const letterSignoff = document.getElementById('letter-signoff');
  const letterSignature = document.getElementById('letter-signature');
  const hintLabel = document.getElementById('hint-label');
  const hintBox = document.getElementById('hint-box');
  const hintText = document.getElementById('hint-text');
  const toggleHintBtn = document.getElementById('toggle-hint-btn');

  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbSeries = document.getElementById('lb-series');
  const lbTitle = document.getElementById('lb-title');
  const lbQuote = document.getElementById('lb-quote');
  const lbClose = document.getElementById('lb-close');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');

  let currentTrackIdx = 0;
  let isSeeking = false;
  let trackLoadTimer = null;
  let currentQuoteIdx = 0;
  let currentLightboxIdx = 0;
  let lastTriggerEl = null;
  let touchStartX = 0;

  /* ----------------------------------------------------------------------
     SVG Icon Helper (Consistent Single-Stroke Icons, Zero Emoji Fallbacks)
     ---------------------------------------------------------------------- */
  const SVG_NS = 'http://www.w3.org/2000/svg';

  function createIconSvg(name, size = 18) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    const paths = {
      compass: [
        '<circle cx="12" cy="12" r="10"/>',
        '<polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>'
      ],
      music: [
        '<path d="M9 18V5l12-2v13"/>',
        '<circle cx="6" cy="18" r="3"/>',
        '<circle cx="18" cy="16" r="3"/>'
      ],
      pen: [
        '<path d="M12 19l7-7 3 3-7 7-3-3z"/>',
        '<path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/>',
        '<path d="M2 2l7.586 7.586"/>'
      ],
      mic: [
        '<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>',
        '<path d="M19 10v2a7 7 0 0 1-14 0v-2"/>',
        '<line x1="12" y1="19" x2="12" y2="23"/>'
      ],
      sparkles: [
        '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>'
      ],
      search: [
        '<circle cx="11" cy="11" r="8"/>',
        '<line x1="21" y1="21" x2="16.65" y2="16.65"/>'
      ]
    };

    svg.innerHTML = (paths[name] || paths.sparkles).join('');
    return svg;
  }

  /* ----------------------------------------------------------------------
     Modal Accessibility Helpers (Inert Background + Focus Trap + Scroll Lock)
     ---------------------------------------------------------------------- */
  function setBackgroundInert(isInert) {
    mainContent.inert = isInert;
    miniPlayer.inert = isInert;
    mainContent.setAttribute('aria-hidden', String(isInert));
    miniPlayer.setAttribute('aria-hidden', String(isInert));
    document.documentElement.style.overflow = isInert ? 'hidden' : '';
  }

  function getFocusable(container) {
    return Array.from(
      container.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter((el) => el.offsetParent !== null);
  }

  function handleDialogTab(container, event) {
    if (event.key !== 'Tab') return;
    const focusables = getFocusable(container);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ----------------------------------------------------------------------
     1. Populate Recipient, Gallery, Soundtrack, Lore, Quotes & Letter
     ---------------------------------------------------------------------- */
  function renderRecipient() {
    giftToName.textContent = cfg.recipient.name;
    giftToAka.textContent = cfg.recipient.aka;
    heroAvatar.src = cfg.recipient.avatar;
    heroAvatarCaption.textContent = cfg.recipient.avatarCaption;
    heroMetaLine.textContent = cfg.recipient.eyebrow;
    heroName.textContent = cfg.recipient.name;
    heroAka.textContent = cfg.recipient.aka;
  }

  function renderGallery() {
    galleryGrid.replaceChildren();
    cfg.gallery.forEach((art, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'art-card';
      card.setAttribute('aria-label', `Inspect drawing: ${art.character} from ${art.series}`);

      const tape = document.createElement('span');
      tape.className = 'art-tape';
      tape.setAttribute('aria-hidden', 'true');

      const media = document.createElement('div');
      media.className = 'art-media';

      const img = document.createElement('img');
      img.src = art.src;
      img.width = art.width;
      img.height = art.height;
      img.alt = `${art.character} hand-drawn anime sketch by Macaroni`;
      img.loading = 'lazy';
      media.appendChild(img);

      const info = document.createElement('div');
      info.className = 'art-info';

      const seriesRow = document.createElement('div');
      seriesRow.className = 'art-series-row';

      const series = document.createElement('span');
      series.className = 'art-series';
      series.textContent = art.series;

      const medium = document.createElement('span');
      medium.className = 'art-medium';
      medium.textContent = art.medium;

      seriesRow.append(series, medium);

      const title = document.createElement('h3');
      title.textContent = art.character;

      const quote = document.createElement('p');
      quote.className = 'art-quote';
      quote.textContent = art.quote;

      const inspectCue = document.createElement('span');
      inspectCue.className = 'art-inspect-cue';
      inspectCue.append(createIconSvg('search', 14), document.createTextNode('Tap to inspect full sketch'));

      info.append(seriesRow, title, quote, inspectCue);
      card.append(tape, media, info);
      card.addEventListener('click', () => openLightbox(idx, card));
      galleryGrid.appendChild(card);
    });
  }

  function renderPlaylist() {
    playlistGrid.replaceChildren();
    cfg.playlist.forEach((track, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'track-card';
      card.dataset.trackIndex = String(idx);
      card.setAttribute('aria-pressed', 'false');

      const head = document.createElement('div');
      head.className = 'track-head';

      const left = document.createElement('div');
      left.className = 'track-left';

      const indexBadge = document.createElement('span');
      indexBadge.className = 'track-index';
      indexBadge.textContent = String(idx + 1);

      const names = document.createElement('div');
      names.className = 'track-names';

      const title = document.createElement('span');
      title.className = 'track-title';
      title.textContent = track.title;

      const artist = document.createElement('span');
      artist.className = 'track-artist';
      artist.textContent = track.artist;

      names.append(title, artist);
      left.append(indexBadge, names);

      const right = document.createElement('div');
      right.className = 'track-right';

      const badge = document.createElement('span');
      badge.className = 'track-badge';
      badge.textContent = track.badge;

      const dur = document.createElement('span');
      dur.className = 'track-dur';
      dur.textContent = track.durationHint;

      right.append(badge, dur);
      head.append(left, right);

      const quote = document.createElement('p');
      quote.className = 'track-quote';
      quote.textContent = track.quote;

      card.append(head, quote);
      card.addEventListener('click', () => loadTrack(idx, true));
      playlistGrid.appendChild(card);
    });
  }

  function renderLore() {
    loreLeadTitle.textContent = cfg.loreLead.title;
    loreLeadSub.textContent = cfg.loreLead.subtitle;
    loreLeadDesc.textContent = cfg.loreLead.description;

    talentsList.replaceChildren();
    cfg.talents.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'talent-row';

      const iconWrap = document.createElement('span');
      iconWrap.className = 'talent-icon-wrap';
      iconWrap.appendChild(createIconSvg(item.icon, 18));

      const copy = document.createElement('div');
      copy.className = 'talent-copy';

      const h3 = document.createElement('h3');
      h3.textContent = item.title;

      const meta = document.createElement('span');
      meta.className = 'talent-meta';
      meta.textContent = item.meta;

      const desc = document.createElement('p');
      desc.textContent = item.description;

      copy.append(h3, meta, desc);
      li.append(iconWrap, copy);
      talentsList.appendChild(li);
    });
  }

  function renderLetter() {
    letterGreeting.textContent = cfg.letter.greeting;
    letterBody.replaceChildren();
    cfg.letter.paragraphs.forEach((para) => {
      const p = document.createElement('p');
      p.textContent = para;
      letterBody.appendChild(p);
    });
    letterSignoff.textContent = cfg.letter.signOff;
    letterSignature.textContent = cfg.letter.signature;
    hintLabel.textContent = cfg.letter.hintLabel;
    hintText.textContent = cfg.letter.hintText;
  }

  /* ----------------------------------------------------------------------
     2. Compliment Jar + Progressive Hint Reveal
     ---------------------------------------------------------------------- */
  function buildQuoteDots() {
    jarDots.replaceChildren();
    cfg.jarQuotes.forEach((q, idx) => {
      const dotBtn = document.createElement('button');
      dotBtn.type = 'button';
      dotBtn.className = 'jar-dot-btn';
      dotBtn.setAttribute('role', 'tab');
      dotBtn.setAttribute('aria-label', `Show note ${idx + 1}: ${q.label}`);
      dotBtn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
      dotBtn.appendChild(document.createElement('span'));
      dotBtn.addEventListener('click', () => {
        currentQuoteIdx = idx;
        showQuote(idx);
      });
      jarDots.appendChild(dotBtn);
    });
  }

  function showQuote(idx) {
    const total = cfg.jarQuotes.length;
    currentQuoteIdx = ((idx % total) + total) % total;
    const q = cfg.jarQuotes[currentQuoteIdx];
    if (!q) return;
    jarNoteTag.textContent = q.label;
    jarNoteText.textContent = `“${q.text}”`;
    jarCounter.textContent = `${currentQuoteIdx + 1} / ${total}`;

    Array.from(jarDots.children).forEach((btn, i) => {
      btn.setAttribute('aria-selected', String(i === currentQuoteIdx));
    });

    jarNote.classList.remove('is-popping');
    void jarNote.offsetWidth;
    jarNote.classList.add('is-popping');
  }

  prevQuoteBtn.addEventListener('click', () => showQuote(currentQuoteIdx - 1));
  nextQuoteBtn.addEventListener('click', () => showQuote(currentQuoteIdx + 1));

  toggleHintBtn.addEventListener('click', () => {
    const isRevealed = toggleHintBtn.getAttribute('aria-expanded') === 'true';
    const nextState = !isRevealed;
    toggleHintBtn.setAttribute('aria-expanded', String(nextState));
    hintText.classList.toggle('hidden', !nextState);
    hintBox.classList.toggle('is-sparkled', nextState);
    const labelSpan = toggleHintBtn.querySelector('span');
    if (labelSpan) {
      labelSpan.textContent = nextState ? 'Hide Final Hint' : 'Reveal Final Hint';
    }
  });

  /* ----------------------------------------------------------------------
     3. Audio Player Engine (iPhone Safari + Windows Desktop + Status Feedback)
     ---------------------------------------------------------------------- */
  function formatTime(secs) {
    if (!Number.isFinite(secs) || secs < 0) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function setStatus(message) {
    if (!message) {
      playerStatus.textContent = '';
      playerStatus.classList.add('hidden');
    } else {
      playerStatus.textContent = message;
      playerStatus.classList.remove('hidden');
    }
  }

  function updatePlayUI(isPlaying) {
    miniPlayer.classList.toggle('is-playing', isPlaying);
    iconPlay.classList.toggle('hidden', isPlaying);
    iconPause.classList.toggle('hidden', !isPlaying);
    playPauseBtn.setAttribute('aria-pressed', String(isPlaying));
    playPauseBtn.setAttribute('aria-label', isPlaying ? 'Pause music' : 'Play music');
  }

  function updateActiveTrackCards() {
    const cards = playlistGrid.querySelectorAll('.track-card');
    cards.forEach((card, idx) => {
      const active = idx === currentTrackIdx;
      card.classList.toggle('is-active', active);
      card.setAttribute('aria-pressed', String(active));
      if (active) {
        card.setAttribute('aria-current', 'true');
      } else {
        card.removeAttribute('aria-current');
      }
    });
  }

  function loadTrack(idx, autoPlay, immediate = false) {
    const total = cfg.playlist.length;
    currentTrackIdx = ((idx % total) + total) % total;
    const track = cfg.playlist[currentTrackIdx];

    playerTitle.textContent = track.title;
    playerArtist.textContent = track.artist;
    timeCurrent.textContent = '0:00';
    timeDuration.textContent = track.durationHint;
    seekBar.value = '0';
    updateActiveTrackCards();
    playerLive.textContent = `Selected track: ${track.title} by ${track.artist}`;
    setStatus(autoPlay ? 'Loading…' : '');

    clearTimeout(trackLoadTimer);
    const applySource = () => {
      audio.src = track.file;
      audio.load();
      if (autoPlay) {
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(() => {
              updatePlayUI(true);
              setStatus('');
            })
            .catch(() => {
              updatePlayUI(false);
              setStatus('Tap Play to start');
            });
        } else {
          updatePlayUI(true);
          setStatus('');
        }
      } else {
        updatePlayUI(false);
        setStatus('');
      }
    };

    if (immediate) {
      applySource();
    } else {
      trackLoadTimer = setTimeout(applySource, 90);
    }
  }

  function togglePlay() {
    if (!audio.src) {
      loadTrack(currentTrackIdx, true, true);
      return;
    }
    if (audio.paused) {
      setStatus('Loading…');
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          updatePlayUI(true);
          setStatus('');
        }).catch(() => {
          updatePlayUI(false);
          setStatus('Tap Play to retry');
        });
      }
    } else {
      audio.pause();
      updatePlayUI(false);
      setStatus('');
    }
  }

  audio.volume = Number(volumeBar.value || 0.75);

  audio.addEventListener('play', () => {
    updatePlayUI(true);
    setStatus('');
  });
  audio.addEventListener('playing', () => setStatus(''));
  audio.addEventListener('waiting', () => setStatus('Buffering…'));
  audio.addEventListener('stalled', () => setStatus('Buffering…'));
  audio.addEventListener('pause', () => updatePlayUI(false));
  audio.addEventListener('error', () => {
    updatePlayUI(false);
    setStatus('Audio unavailable — tap Play to retry');
  });
  audio.addEventListener('ended', () => loadTrack(currentTrackIdx + 1, true, true));

  audio.addEventListener('loadedmetadata', () => {
    if (Number.isFinite(audio.duration)) {
      timeDuration.textContent = formatTime(audio.duration);
    }
  });

  audio.addEventListener('timeupdate', () => {
    if (isSeeking || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const pct = (audio.currentTime / audio.duration) * 100;
    seekBar.value = String(pct);
    timeCurrent.textContent = formatTime(audio.currentTime);
  });

  seekBar.addEventListener('input', () => {
    isSeeking = true;
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      timeCurrent.textContent = formatTime((Number(seekBar.value) / 100) * audio.duration);
    }
  });

  seekBar.addEventListener('change', () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = (Number(seekBar.value) / 100) * audio.duration;
    }
    isSeeking = false;
  });

  playPauseBtn.addEventListener('click', togglePlay);
  prevBtn.addEventListener('click', () => loadTrack(currentTrackIdx - 1, true));
  nextBtn.addEventListener('click', () => loadTrack(currentTrackIdx + 1, true));

  muteBtn.addEventListener('click', () => {
    audio.muted = !audio.muted;
    iconVol.classList.toggle('hidden', audio.muted);
    iconMuted.classList.toggle('hidden', !audio.muted);
    muteBtn.setAttribute('aria-pressed', String(audio.muted));
    muteBtn.setAttribute('aria-label', audio.muted ? 'Unmute audio' : 'Mute audio');
  });

  volumeBar.addEventListener('input', () => {
    audio.volume = Number(volumeBar.value);
    if (audio.muted && audio.volume > 0) {
      audio.muted = false;
      iconVol.classList.remove('hidden');
      iconMuted.classList.add('hidden');
      muteBtn.setAttribute('aria-pressed', 'false');
    }
  });

  collapseBtn.addEventListener('click', () => {
    const collapsed = miniPlayer.classList.toggle('is-collapsed');
    collapseBtn.setAttribute('aria-expanded', String(!collapsed));
    collapseBtn.setAttribute('aria-label', collapsed ? 'Expand music player' : 'Minimize music player');
  });

  function openGift(playMusic) {
    giftOverlay.classList.add('is-opened');
    giftOverlay.setAttribute('aria-hidden', 'true');
    setBackgroundInert(false);
    setTimeout(() => {
      if (giftOverlay.classList.contains('is-opened')) {
        giftOverlay.classList.add('hidden');
      }
    }, 480);
    heroHeading.focus({ preventScroll: true });
    loadTrack(0, playMusic, true);
  }

  unwrapBtn.addEventListener('click', () => openGift(true));
  unwrapSilentBtn.addEventListener('click', () => openGift(false));

  giftOverlay.addEventListener('keydown', (e) => {
    if (!giftOverlay.classList.contains('is-opened')) {
      handleDialogTab(giftOverlay, e);
    }
  });

  /* ----------------------------------------------------------------------
     4. Art Gallery Lightbox (Focus Trap, Restore Focus & Touch Swipe)
     ---------------------------------------------------------------------- */
  function showLightboxSlide(idx) {
    const total = cfg.gallery.length;
    currentLightboxIdx = ((idx % total) + total) % total;
    const art = cfg.gallery[currentLightboxIdx];
    lbImg.src = art.src;
    lbImg.alt = `${art.character} — ${art.series}`;
    lbSeries.textContent = `${art.series} · ${art.medium}`;
    lbTitle.textContent = art.character;
    lbQuote.textContent = art.quote;
  }

  function openLightbox(idx, triggerEl) {
    lastTriggerEl = triggerEl || document.activeElement;
    showLightboxSlide(idx);
    lightbox.classList.remove('hidden');
    setBackgroundInert(true);
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.add('hidden');
    lbImg.removeAttribute('src');
    setBackgroundInert(false);
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus({ preventScroll: true });
    }
  }

  lbClose.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', () => showLightboxSlide(currentLightboxIdx - 1));
  lbNext.addEventListener('click', () => showLightboxSlide(currentLightboxIdx + 1));

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  lightbox.addEventListener('keydown', (e) => {
    handleDialogTab(lightbox, e);
  });

  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });

  lightbox.addEventListener('touchend', (e) => {
    const deltaX = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(deltaX) > 48) {
      showLightboxSlide(currentLightboxIdx + (deltaX < 0 ? 1 : -1));
    }
  }, { passive: true });

  document.addEventListener('keydown', (e) => {
    if (lightbox.classList.contains('hidden')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showLightboxSlide(currentLightboxIdx - 1);
    if (e.key === 'ArrowRight') showLightboxSlide(currentLightboxIdx + 1);
  });

  /* ----------------------------------------------------------------------
     5. Gentle Canvas Snowfall (Honors Reduced Motion)
     ---------------------------------------------------------------------- */
  function initSnow() {
    const canvas = document.getElementById('snow-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    let width = 0;
    let height = 0;
    let flakes = [];

    function createFlakes() {
      const count = width < 640 ? 28 : 56;
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.1 + Math.random() * 2.2,
        vy: 0.32 + Math.random() * 0.78,
        vx: -0.2 + Math.random() * 0.4,
        alpha: 0.22 + Math.random() * 0.45,
        tint: Math.random()
      }));
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createFlakes();
    }

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.y * 0.015) * 0.2;
        if (f.y > height + 6) {
          f.y = -6;
          f.x = Math.random() * width;
        }
        if (f.x > width + 6) f.x = -6;
        if (f.x < -6) f.x = width + 6;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = f.tint > 0.78
          ? `rgba(244, 190, 102, ${f.alpha})`
          : `rgba(247, 243, 235, ${f.alpha})`;
        ctx.fill();
      }
      requestAnimationFrame(drawFrame);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    drawFrame();
  }

  /* ----------------------------------------------------------------------
     Initialize
     ---------------------------------------------------------------------- */
  renderRecipient();
  renderGallery();
  renderPlaylist();
  renderLore();
  renderLetter();
  buildQuoteDots();
  showQuote(0);
  loadTrack(0, false, true);
  setBackgroundInert(true);
  unwrapBtn.focus({ preventScroll: true });
  initSnow();
})();
