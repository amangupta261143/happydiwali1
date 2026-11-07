import { describe, expect, it } from 'vitest';
// @ts-expect-error The standalone HTML page uses a browser JavaScript module.
import { isMp3 } from '../../public/music-player.js';

describe('MP3 selection', () => {
  it('accepts an MP3 audio file', () => {
    expect(isMp3({ name: 'Kore Kore Sapne Mere Barso.mp3', type: 'audio/mpeg' })).toBe(true);
  });
  it('accepts MP3 files when the device does not provide a MIME type', () => {
    expect(isMp3({ name: 'song.MP3', type: '' })).toBe(true);
  });
  it('rejects non-MP3 files', () => {
    expect(isMp3({ name: 'song.wav', type: 'audio/wav' })).toBe(false);
    expect(isMp3({ name: 'song.mp3', type: 'text/plain' })).toBe(false);
  });
});