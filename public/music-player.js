export function isMp3(file) {
  return /\.mp3$/i.test(file.name) && (file.type === '' || ['audio/mpeg', 'audio/mp3', 'audio/x-mpeg', 'audio/x-mp3'].includes(file.type));
}

if (typeof document !== 'undefined' && document.getElementById('backgroundAudio')) {
  const audio = document.getElementById('backgroundAudio');
  const upload = document.getElementById('musicUpload');
  const choose = document.getElementById('chooseMusic');
  const toggle = document.getElementById('musicBtn');
  const track = document.getElementById('musicTrack');
  const status = document.getElementById('musicStatus');
  const volume = document.getElementById('musicVolume');
  let source;
  audio.volume = Number(volume.value);
  choose.addEventListener('click', () => upload.click());
  const sync = () => {
    toggle.textContent = audio.paused ? '▶' : 'Ⅱ';
    toggle.setAttribute('aria-label', audio.paused ? 'Play background music' : 'Pause background music');
    toggle.title = audio.paused ? 'Play background music' : 'Pause background music';
  };
  const play = async () => {
    try {
      await audio.play();
      status.textContent = 'Playing · This visit only';
    } catch {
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
      status.textContent = 'Paused · This visit only';
    }
  });
  audio.addEventListener('play', sync);
  audio.addEventListener('pause', sync);
  audio.addEventListener('error', () => {
    status.textContent = 'This file cannot be played. Please choose another MP3.';
    sync();
  });
  volume.addEventListener('input', () => { audio.volume = Number(volume.value); });
  window.addEventListener('pagehide', () => { if (source) URL.revokeObjectURL(source); });
}