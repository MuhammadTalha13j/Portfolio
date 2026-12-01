(() => {
  const media = document.querySelector('#intro-video');
  const avatar = media.parentElement;
  let stage = 'greeting';

  function onPageInteraction(event) {
    if (!event.isTrusted || event.button !== 0) return;
    if (event.type === 'pointerup' && (event.pointerType === 'mouse' || !event.isPrimary)) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    play();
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

  function play() {
    if (stage !== 'greeting' && stage !== 'introduction') return;
    stopWaitingForInteraction();
    media.play().catch((error) => {
      if (error.name === 'NotAllowedError') waitForInteraction();
    });
  }

  function stopGlow() {
    avatar.classList.remove('is-speaking');
  }

  media.addEventListener('playing', () => {
    avatar.classList.add('is-speaking');
    if (stage === 'introduction') avatar.classList.add('has-video');
  });
  media.addEventListener('waiting', stopGlow);
  media.addEventListener('pause', () => {
    stopGlow();
    if (stage === 'introduction' && media.paused && !media.ended && media.currentTime > 0) {
      waitForInteraction();
    }
  });
  media.addEventListener('error', () => {
    stopGlow();
    stopWaitingForInteraction();
  });
  media.addEventListener('ended', () => {
    stopGlow();
    stopWaitingForInteraction();
    if (stage === 'greeting') {
      stage = 'gap';
      // WebKit grants playback permission per element. Reuse the same player.
      media.src = media.dataset.introduction;
      setTimeout(() => {
        stage = 'introduction';
        play();
      }, 500);
    } else if (stage === 'introduction') {
      stage = 'done';
    }
  });

  play();
})();
