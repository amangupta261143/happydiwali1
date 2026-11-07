import { afterEach, describe, expect, it, vi } from 'vitest';

async function player() {
  vi.resetModules();
  document.body.innerHTML = '<audio id="backgroundAudio"></audio><input id="musicUpload" type="file"><button id="chooseMusic"></button><button id="musicBtn"></button><span id="musicTrack"></span><span id="musicStatus"></span><input id="musicVolume" value="0.5">';
  const track = vi.fn();
  window.__lovableEvents = { track };
  const audio = document.querySelector('audio');
  if (!audio) throw new Error('Missing audio');
  vi.spyOn(audio, 'paused', 'get').mockReturnValue(false);
  vi.spyOn(audio, 'pause').mockImplementation(() => { audio.dispatchEvent(new Event('pause')); });
  vi.spyOn(audio, 'play').mockResolvedValue();
  // @ts-expect-error Standalone browser module is plain JavaScript.
  await import('../../public/music-player.js');
  return { audio, track };
}

afterEach(() => { vi.restoreAllMocks(); delete window.__lovableEvents; document.body.innerHTML = ''; });

describe('Music analytics', () => {
  it('counts actual starts and resumes, not requests or buffering recovery', async () => {
    const { audio, track } = await player();
    audio.dispatchEvent(new Event('play'));
    expect(track).not.toHaveBeenCalled();
    audio.dispatchEvent(new Event('playing'));
    audio.dispatchEvent(new Event('playing'));
    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenLastCalledWith('project.song_started', { start_type: 'initial' });
    audio.pause();
    audio.dispatchEvent(new Event('play'));
    audio.dispatchEvent(new Event('playing'));
    expect(track).toHaveBeenLastCalledWith('project.song_started', { start_type: 'resume' });
  });
  it('counts a visitor pause but not automatic audio pauses', async () => {
    const { audio, track } = await player();
    audio.pause();
    expect(track).not.toHaveBeenCalled();
    document.getElementById('musicBtn')?.click();
    expect(track).toHaveBeenCalledExactlyOnceWith('project.song_paused', {});
  });
  it('counts media errors without duplicate notifications', async () => {
    const { audio, track } = await player();
    audio.dispatchEvent(new Event('error'));
    audio.dispatchEvent(new Event('error'));
    expect(track).toHaveBeenCalledExactlyOnceWith('project.song_playback_error', { reason: 'media_error' });
  });
  it('counts browser-blocked play attempts as errors, not starts', async () => {
    const { audio, track } = await player();
    vi.spyOn(audio, 'paused', 'get').mockReturnValue(true);
    vi.mocked(audio.play).mockRejectedValue(new DOMException('Blocked', 'NotAllowedError'));
    document.getElementById('musicBtn')?.click();
    await vi.waitFor(() => expect(track).toHaveBeenCalledExactlyOnceWith('project.song_playback_error', { reason: 'blocked' }));
  });
});