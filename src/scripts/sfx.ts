/* Menu sounds, made on the fly (no audio files). Quiet by default; `mute` / `unmute` in the terminal. */
let ctx: AudioContext | null = null;
let muted = false;
try { muted = localStorage.getItem('lw-mute') === '1'; } catch {}

export const setMuted = (m: boolean) => { muted = m; try { localStorage.setItem('lw-mute', m ? '1' : '0'); } catch {} };
export const isMuted = () => muted;

function tone(f0: number, f1: number, dur: number, vol = 0.05, type: OscillatorType = 'sine') {
  if (muted) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime, out = ctx.createGain();
    out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(vol, t + 0.008); out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    out.connect(ctx.destination);
    for (const [det, v] of [[0, 1], [7, 0.4]] as const) {
      const o = ctx.createOscillator(), gv = ctx.createGain(); gv.gain.value = v;
      o.type = type; o.detune.value = det;
      o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.7);
      o.connect(gv).connect(out); o.start(t); o.stop(t + dur + 0.02);
    }
  } catch {}
}

export const sfx = {
  move: () => tone(1320, 1320, 0.06, 0.025),
  open: () => { tone(520, 1040, 0.16, 0.045); setTimeout(() => tone(1040, 1560, 0.18, 0.03), 70); },
  close: () => tone(900, 420, 0.14, 0.035),
  deny: () => tone(220, 160, 0.22, 0.05, 'triangle'),
};
