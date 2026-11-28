// Gobble Dash — all sound is synthesised with WebAudio, so the
// game ships no audio files and stays fully offline. A mute
// toggle (M key or the speaker button) silences everything.
export function makeAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    // Short hop blip when the turkey jumps.
    jump() {
      tone(320, 0.14, 'sine', 0.16, 0, 620);
    },
    // Quick two-note chirp when a corn cob is grabbed.
    pickup() {
      tone(880, 0.09, 'triangle', 0.14);
      tone(1318, 0.12, 'triangle', 0.12, 0.07);
    },
    // Low thud when the turkey stumbles into a hazard.
    thud() {
      tone(140, 0.22, 'sawtooth', 0.2, 0, 60);
      tone(90, 0.18, 'square', 0.1, 0.02, 50);
    },
    // The farmer's "gotcha" grunt when he closes in.
    grunt() {
      tone(180, 0.16, 'sawtooth', 0.14, 0, 110);
      tone(140, 0.2, 'sawtooth', 0.14, 0.14, 90);
    },
    // A gobble: four quick descending clucks.
    gobble() {
      [520, 430, 360, 300].forEach((f, i) => tone(f, 0.09, 'square', 0.1, i * 0.09, f * 0.7));
    },
    // A little fanfare for reaching the forest gate.
    fanfare() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.16, i * 0.11));
    },
    // Soft click for menu buttons.
    click() {
      tone(700, 0.05, 'sine', 0.1);
    },
  };
}
