// Gentle synthesized magical chimes via Web Audio API (no external audio assets required)

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playChime(type: 'page' | 'sorting' | 'spell' | 'save' | 'alert', enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const playTone = (freq: number, startOffset: number, duration: number, gainPeak: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    if (type === 'page') {
      playTone(440, 0, 0.14, 0.04);
    } else if (type === 'save') {
      playTone(523.25, 0, 0.18, 0.05);
      playTone(659.25, 0.08, 0.24, 0.05);
    } else if (type === 'spell') {
      playTone(587.33, 0, 0.2, 0.05);
      playTone(880, 0.07, 0.28, 0.05);
      playTone(1174.66, 0.14, 0.35, 0.04);
    } else if (type === 'sorting') {
      playTone(392.0, 0, 0.35, 0.06);
      playTone(493.88, 0.18, 0.35, 0.06);
      playTone(587.33, 0.36, 0.45, 0.06);
      playTone(783.99, 0.54, 0.7, 0.07);
    } else if (type === 'alert') {
      playTone(329.63, 0, 0.22, 0.05);
      playTone(293.66, 0.12, 0.25, 0.05);
    }
  } catch {
    // Ignore audio errors gracefully
  }
}
