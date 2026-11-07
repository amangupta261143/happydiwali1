export function isMp3(file) {
  return /\.mp3$/i.test(file.name) && (file.type === '' || ['audio/mpeg', 'audio/mp3', 'audio/x-mpeg', 'audio/x-mp3'].includes(file.type));
}

if (typeof document !== 'undefined' && document.getElementById('backgroundAudio')) {
  // The greeting lives in a same-origin iframe; use the host's injected pipeline.
  if (window.parent !== window && !window.__lovableEvents) {
    try {
      if (window.parent.location.origin === window.location.origin) {
        Object.defineProperty(window, '__lovableEvents', {
          configurable: true,
          get: () => window.parent.__lovableEvents,
        });
      }
    } catch { /* Cross-origin embedding has no access to the host pipeline. */ }
  }
  const audio = document.getElementById('backgroundAudio');
  const upload = document.getElementById('musicUpload');
  const choose = document.getElementById('chooseMusic');
  const toggle = document.getElementById('musicBtn');
  const track = document.getElementById('musicTrack');
  const status = document.getElementById('musicStatus');
  const volume = document.getElementById('musicVolume');
  let source;
  let hasStarted = false;
  let pendingStart = false;
  let errorRecorded = false;
  audio.volume = Number(volume.value);
  choose.addEventListener('click', () => upload.click());
  const sync = () => {
    toggle.textContent = audio.paused ? '▶' : 'Ⅱ';
    toggle.setAttribute('aria-label', audio.paused ? 'Play background music' : 'Pause background music');
    toggle.title = audio.paused ? 'Play background music' : 'Pause background music';
  };
  const play = async () => {
    errorRecorded = false;
    try {
      await audio.play();
      status.textContent = 'Playing · This visit only';
    } catch (error) {
      pendingStart = false;
      // File replacement or pausing can cancel a pending play without a failure.
      if (error?.name !== 'AbortError' && !errorRecorded) {
        errorRecorded = true;
        window.__lovableEvents?.track?.('project.song_playback_error', {
          reason: error?.name === 'NotAllowedError' ? 'blocked' : 'play_failed',
        });
      }
      status.textContent = 'Tap play to start; if playback fails, choose another MP3.';
    }
    sync();
  };
  upload.addEventListener('change', async () => {
    const file = upload.files?.[0];
    if (!file) return;
    upload.value = '';
    if (!isMp3(file)) {
      status.textContent = 'Please choose an MP3 audio file.';
      return;
    }
    audio.pause();
    hasStarted = false;
    pendingStart = false;
    if (source) URL.revokeObjectURL(source);
    source = URL.createObjectURL(file);
    audio.src = source;
    track.textContent = file.name.replace(/\.mp3$/i, '');
    track.title = track.textContent;
    toggle.disabled = false;
    choose.textContent = '↑ Replace MP3';
    await play();
  });
  toggle.addEventListener('click', () => {
    if (audio.paused) void play();
    else {
      audio.pause();
      window.__lovableEvents?.track?.('project.song_paused', {});
      status.textContent = 'Paused · This visit only';
    }
  });
  audio.addEventListener('play', () => {
    pendingStart = true;
    sync();
  });
  audio.addEventListener('playing', () => {
    if (!pendingStart || audio.paused) return;
    pendingStart = false;
    window.__lovableEvents?.track?.('project.song_started', {
      start_type: hasStarted ? 'resume' : 'initial',
    });
    hasStarted = true;
  });
  audio.addEventListener('pause', () => {
    pendingStart = false;
    sync();
  });
  audio.addEventListener('error', () => {
    pendingStart = false;
    if (!errorRecorded) {
      errorRecorded = true;
      window.__lovableEvents?.track?.('project.song_playback_error', { reason: 'media_error' });
    }
    status.textContent = 'This file cannot be played. Please choose another MP3.';
    sync();
  });
  volume.addEventListener('input', () => { audio.volume = Number(volume.value); });
  window.addEventListener('pagehide', () => { if (source) URL.revokeObjectURL(source); });
}