(() => {
  const media = document.querySelector('#intro-video');
  const avatar = media.parentElement;
  let finished = false;

  function onPageInteraction(event) {
    if (!event.isTrusted || event.button !== 0) return;
    if (event.type === 'pointerup' && (event.pointerType === 'mouse' || !event.isPrimary)) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    play('page interaction');
  }

  function waitForInteraction() {
    document.addEventListener('click', onPageInteraction, true);
    // Handle taps on non-interactive elements even when no click is dispatched.
    document.addEventListener('pointerup', onPageInteraction, true);
  }

  function stopWaitingForInteraction() {
    document.removeEventListener('click', onPageInteraction, true);
    document.removeEventListener('pointerup', onPageInteraction, true);
  }

  function play(trigger) {
    if (finished || media.ended || media.error) return;
    stopWaitingForInteraction();
    media.play().catch((error) => {
      const details = {
        trigger,
        source: media.currentSrc || media.src,
        name: error.name,
        message: error.message,
        networkState: media.networkState,
        readyState: media.readyState,
      };
      if (error.name === 'NotAllowedError') {
        console.warn('[AI Avatar] Audible playback blocked by browser policy.', details);
        waitForInteraction();
      } else {
        console.error('[AI Avatar] Playback request failed.', details);
      }
    });
  }

  function stopGlow() {
    avatar.classList.remove('is-speaking');
  }

  function showGlow() {
    stopWaitingForInteraction();
    avatar.classList.add('is-speaking');
  }

  function reportMediaError() {
    stopGlow();
    stopWaitingForInteraction();
    console.error('[AI Avatar] Media failed to load or decode.', {
      source: media.currentSrc || media.src,
      code: media.error?.code,
      message: media.error?.message,
      networkState: media.networkState,
      readyState: media.readyState,
    });
  }

  media.addEventListener('playing', showGlow);
  media.addEventListener('waiting', stopGlow);
  media.addEventListener('pause', () => {
    stopGlow();
    if (!finished && media.paused && !media.ended && media.currentTime > 0 && !media.error) {
      waitForInteraction();
    }
  });
  media.addEventListener('error', reportMediaError);
  media.addEventListener('ended', () => {
    finished = true;
    stopGlow();
    stopWaitingForInteraction();
  });

  if (media.error) {
    reportMediaError();
  } else {
    if (!media.paused && !media.ended && media.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) showGlow();
    play('page load');
  }
})();
