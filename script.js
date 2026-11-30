/* ==========================================================================
   ДИАНА & ДАНИЯР — ИНТЕРАКТИВДҮҮ ҮЙЛӨНҮҮ ЧАКЫРУУ СКРИПТИ
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const WHATSAPP_NUMBER = '996703334724';
  const WEDDING_TARGET_MS = new Date(2027, 3, 25, 18, 0, 0).getTime(); // 25.04.2027, 18:00

  // Элементтер
  const envelopeOverlay = document.getElementById('envelope-overlay');
  const weddingEnvelope = document.getElementById('wedding-envelope');
  const waxSealBtn = document.getElementById('wax-seal-btn');
  const openInvitationBtn = document.getElementById('open-invitation-btn');
  const invitationMain = document.getElementById('invitation-content');

  const musicWidget = document.getElementById('music-widget');
  const musicToggleBtn = document.getElementById('music-toggle-btn');
  const musicDisc = document.getElementById('music-disc');
  const musicBtnLabel = document.getElementById('music-btn-label');
  const bgMusic = document.getElementById('bg-music');

  // Музыканын үнүн жумшак коюу (өтө катуу болбошу үчүн)
  bgMusic.volume = 0.35;

  let isEnvelopeOpened = false;
  let isMusicPlaying = false;

  function updateMusicUI(playing) {
    isMusicPlaying = playing;
    musicToggleBtn.setAttribute('aria-pressed', String(playing));
    musicDisc.classList.toggle('is-spinning', playing);
    musicBtnLabel.textContent = playing ? 'Музыканы токтотуу' : 'Музыканы угуу';
  }

  async function playMusicSafe() {
    try {
      bgMusic.volume = 0.35;
      await bgMusic.play();
      updateMusicUI(true);
      return true;
    } catch (_err) {
      updateMusicUI(false);
      return false;
    }
  }

  function pauseMusic() {
    bgMusic.pause();
    updateMusicUI(false);
  }

  // Сайт ачылганда музыканы автоматтык баштоого аракет кылуу
  playMusicSafe();

  // Эгер автоойнотуу бөгөттөлсө, колдонуучунун биринчи тийүүсүндө иштетип көрүү
  const unlockAudioOnFirstGesture = () => {
    if (!isMusicPlaying) {
      playMusicSafe();
    }
    document.removeEventListener('pointerdown', unlockAudioOnFirstGesture);
    document.removeEventListener('keydown', unlockAudioOnFirstGesture);
  };
  document.addEventListener('pointerdown', unlockAudioOnFirstGesture, { passive: true });
  document.addEventListener('keydown', unlockAudioOnFirstGesture);

  // Музыка баскычы (токтотуу / кайра коюу / «Музыканы угуу»)
  musicToggleBtn.addEventListener('click', () => {
    if (isMusicPlaying) {
      pauseMusic();
    } else {
      playMusicSafe();
    }
  });

  bgMusic.addEventListener('error', () => {
    updateMusicUI(false);
  });

  // ========================================================================
  // 3-ВАРИАНТ: КОНВЕРТТИ АЧУУ АНИМАЦИЯСЫ
  // ========================================================================
  function openEnvelopeFlow() {
    if (isEnvelopeOpened) return;
    isEnvelopeOpened = true;

    if (!isMusicPlaying) {
      playMusicSafe();
    }

    weddingEnvelope.classList.add('is-opening');
    openInvitationBtn.disabled = true;

    window.setTimeout(() => {
      envelopeOverlay.classList.add('is-dismissed');
      invitationMain.classList.remove('is-locked');
      invitationMain.classList.add('is-revealed');
      musicWidget.classList.remove('is-hidden');
      initScrollReveal();
    }, 1150);
  }

  openInvitationBtn.addEventListener('click', openEnvelopeFlow);
  waxSealBtn.addEventListener('click', openEnvelopeFlow);

  // ========================================================================
  // ЖУМШАК SCROLL REVEAL (ТЕЛЕФОНДУ ЖАЙЛАТПАЙТ)
  // ========================================================================
  function initScrollReveal() {
    const items = document.querySelectorAll('.reveal-item');

    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.08,
      }
    );

    items.forEach((el) => observer.observe(el));
  }

  // ========================================================================
  // КҮН САНАГЫ (25.04.2027 · 18:00)
  // ========================================================================
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minutesEl = document.getElementById('cd-minutes');
  const secondsEl = document.getElementById('cd-seconds');
  const statusNoteEl = document.getElementById('countdown-status-note');

  function padTwo(num) {
    return String(Math.max(0, num)).padStart(2, '0');
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = WEDDING_TARGET_MS - now;

    if (diff <= 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minutesEl.textContent = '00';
      secondsEl.textContent = '00';
      statusNoteEl.textContent = 'Биздин эң бактылуу күнүбүз башталды! Сиздер менен бирге болгонубузга кубанычтабыз.';
      return;
    }

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    daysEl.textContent = String(days);
    hoursEl.textContent = padTwo(hours);
    minutesEl.textContent = padTwo(minutes);
    secondsEl.textContent = padTwo(seconds);
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  // ========================================================================
  // RSVP — ТОЙГО КАТЫШУУНУ ТАСТЫКТОО ЖАНА WHATSAPP
  // ========================================================================
  const guestNameInput = document.getElementById('guest-name');
  const choiceButtons = document.querySelectorAll('.choice-btn');
  const guestAttendanceInput = document.getElementById('guest-attendance');
  const guestCountGroup = document.getElementById('guest-count-group');
  const guestCountInput = document.getElementById('guest-count');
  const decreaseGuestsBtn = document.getElementById('decrease-guests');
  const increaseGuestsBtn = document.getElementById('increase-guests');
  const messagePreviewEl = document.getElementById('whatsapp-message-preview');
  const whatsappSubmitBtn = document.getElementById('whatsapp-submit-btn');
  const rsvpHelperText = document.getElementById('rsvp-helper-text');

  function getNormalizedGuestCount() {
    let count = parseInt(guestCountInput.value, 10);
    if (Number.isNaN(count) || count < 1) {
      count = 1;
    } else if (count > 20) {
      count = 20;
    }
    return count;
  }

  function buildWhatsappMessage() {
    const name = guestNameInput.value.trim();
    const attendance = guestAttendanceInput.value;
    const count = getNormalizedGuestCount();

    if (attendance === 'Келбейм') {
      return [
        'Саламатсыздарбы!',
        'Тойго катышуу боюнча жооп:',
        `Аты-жөнү: ${name}`,
        'Жооп: Келбейм',
      ].join('\n');
    }

    return [
      'Саламатсыздарбы!',
      'Тойго катышуу боюнча жооп:',
      `Аты-жөнү: ${name}`,
      'Жооп: Келем',
      `Келүүчүлөрдүн саны: ${count} киши.`,
    ].join('\n');
  }

  function syncRsvpState() {
    const name = guestNameInput.value.trim();
    const attendance = guestAttendanceInput.value;
    const isAttending = attendance === 'Келем';

    guestCountGroup.classList.toggle('is-hidden', attendance === 'Келбейм');

    const isValid = name.length > 0 && (attendance === 'Келем' || attendance === 'Келбейм');
    whatsappSubmitBtn.disabled = !isValid;
    whatsappSubmitBtn.setAttribute('aria-disabled', String(!isValid));

    if (!isValid) {
      messagePreviewEl.textContent = 'Маалыматтарды толтурсаңыз, даяр билдирүү ушул жерде көрүнөт.';
      rsvpHelperText.textContent = 'Баскыч активдүү болушу үчүн аты-жөнүңүздү жазып, «Келем» же «Келбейм» баскычын тандаңыз.';
      return;
    }

    if (isAttending) {
      const normalized = getNormalizedGuestCount();
      if (guestCountInput.value !== '' && String(normalized) !== guestCountInput.value) {
        guestCountInput.value = String(normalized);
      }
    }

    const formattedMessage = buildWhatsappMessage();
    messagePreviewEl.textContent = formattedMessage;
    rsvpHelperText.textContent = 'Билдирүү даяр. Баскычты басып WhatsApp аркылуу жөнөтүңүз.';
  }

  guestNameInput.addEventListener('input', syncRsvpState);

  choiceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selectedValue = btn.getAttribute('data-attendance') || '';
      guestAttendanceInput.value = selectedValue;

      choiceButtons.forEach((b) => {
        b.classList.toggle('is-selected', b === btn);
      });

      syncRsvpState();
    });
  });

  decreaseGuestsBtn.addEventListener('click', () => {
    const current = getNormalizedGuestCount();
    guestCountInput.value = String(Math.max(1, current - 1));
    syncRsvpState();
  });

  increaseGuestsBtn.addEventListener('click', () => {
    const current = getNormalizedGuestCount();
    guestCountInput.value = String(Math.min(20, current + 1));
    syncRsvpState();
  });

  guestCountInput.addEventListener('input', syncRsvpState);
  guestCountInput.addEventListener('blur', () => {
    guestCountInput.value = String(getNormalizedGuestCount());
    syncRsvpState();
  });

  whatsappSubmitBtn.addEventListener('click', () => {
    if (whatsappSubmitBtn.disabled) return;
    const text = buildWhatsappMessage();
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  });

  syncRsvpState();
});
          
