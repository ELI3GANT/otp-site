export function createCosmicAudio() {
  let ctx = null;
  let masterGain = null;
  let osc1 = null;
  let osc2 = null;
  let enabled = false;

  function ensureContext() {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(ctx.destination);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.connect(masterGain);

    osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 65.41; // C2 warm sub pad
    osc1.connect(filter);
    osc1.start();

    osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 98.0; // G2 fifth harmonic
    osc2.connect(filter);
    osc2.start();
    return ctx;
  }

  function setEnabled(next) {
    enabled = Boolean(next);
    if (enabled) {
      const audioCtx = ensureContext();
      if (!audioCtx) return false;
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      masterGain.gain.setTargetAtTime(0.055, audioCtx.currentTime, 0.35);
    } else if (ctx && masterGain) {
      masterGain.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
    }
    return enabled;
  }

  function chime(chapterIndex = 0) {
    if (!enabled || !ctx || !masterGain) return;
    const notes = [130.81, 146.83, 164.81, 196.0, 261.63];
    const freq = notes[chapterIndex % notes.length];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.04, ctx.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.15);
  }

  function dispose() {
    if (ctx) {
      try { osc1?.stop(); osc2?.stop(); ctx.close(); } catch {}
      ctx = null;
      masterGain = null;
    }
    enabled = false;
  }

  return {
    isEnabled: () => enabled,
    setEnabled,
    chime,
    dispose
  };
}
