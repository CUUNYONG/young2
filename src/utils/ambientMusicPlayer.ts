// 다시 터치할 때까지 끊김 없이 반복 재생되는 부드럽고 편안한 앰비언트 음악 플레이어

interface AmbientEvent {
  freq: number;
  offset: number;
  duration: number;
  gain: number;
  kind: 'pad' | 'chime';
}

const LOOP_SECONDS = 16;

// Cmaj9 -> Am9 -> Fmaj9 -> G6sus4 순환 코드와 따뜻한 펠트 피아노 아르페지오
const AMBIENT_LOOP_EVENTS: AmbientEvent[] = [
  // Bar 1 (0s ~ 4s): Cmaj9
  { freq: 130.81, offset: 0.0, duration: 3.9, gain: 0.14, kind: 'pad' }, // C3
  { freq: 196.0, offset: 0.0, duration: 3.9, gain: 0.11, kind: 'pad' }, // G3
  { freq: 246.94, offset: 0.0, duration: 3.9, gain: 0.1, kind: 'pad' }, // B3
  { freq: 293.66, offset: 0.0, duration: 3.9, gain: 0.09, kind: 'pad' }, // D4
  { freq: 329.63, offset: 0.2, duration: 2.2, gain: 0.14, kind: 'chime' }, // E4
  { freq: 392.0, offset: 1.2, duration: 2.0, gain: 0.12, kind: 'chime' }, // G4
  { freq: 493.88, offset: 2.2, duration: 2.1, gain: 0.11, kind: 'chime' }, // B4
  { freq: 392.0, offset: 3.1, duration: 1.8, gain: 0.1, kind: 'chime' }, // G4

  // Bar 2 (4s ~ 8s): Am9
  { freq: 110.0, offset: 4.0, duration: 3.9, gain: 0.14, kind: 'pad' }, // A2
  { freq: 164.81, offset: 4.0, duration: 3.9, gain: 0.11, kind: 'pad' }, // E3
  { freq: 246.94, offset: 4.0, duration: 3.9, gain: 0.1, kind: 'pad' }, // B3
  { freq: 261.63, offset: 4.0, duration: 3.9, gain: 0.1, kind: 'pad' }, // C4
  { freq: 329.63, offset: 4.2, duration: 2.2, gain: 0.13, kind: 'chime' }, // E4
  { freq: 440.0, offset: 5.2, duration: 2.1, gain: 0.11, kind: 'chime' }, // A4
  { freq: 392.0, offset: 6.3, duration: 1.9, gain: 0.11, kind: 'chime' }, // G4
  { freq: 329.63, offset: 7.2, duration: 1.7, gain: 0.1, kind: 'chime' }, // E4

  // Bar 3 (8s ~ 12s): Fmaj9
  { freq: 87.31, offset: 8.0, duration: 3.9, gain: 0.14, kind: 'pad' }, // F2
  { freq: 174.61, offset: 8.0, duration: 3.9, gain: 0.11, kind: 'pad' }, // F3
  { freq: 220.0, offset: 8.0, duration: 3.9, gain: 0.1, kind: 'pad' }, // A3
  { freq: 261.63, offset: 8.0, duration: 3.9, gain: 0.1, kind: 'pad' }, // C4
  { freq: 329.63, offset: 8.2, duration: 2.3, gain: 0.13, kind: 'chime' }, // E4
  { freq: 392.0, offset: 9.2, duration: 2.0, gain: 0.12, kind: 'chime' }, // G4
  { freq: 440.0, offset: 10.3, duration: 2.0, gain: 0.11, kind: 'chime' }, // A4
  { freq: 329.63, offset: 11.2, duration: 1.8, gain: 0.1, kind: 'chime' }, // E4

  // Bar 4 (12s ~ 16s): G6sus4 -> G6
  { freq: 98.0, offset: 12.0, duration: 3.9, gain: 0.14, kind: 'pad' }, // G2
  { freq: 196.0, offset: 12.0, duration: 3.9, gain: 0.11, kind: 'pad' }, // G3
  { freq: 261.63, offset: 12.0, duration: 3.9, gain: 0.1, kind: 'pad' }, // C4
  { freq: 293.66, offset: 12.0, duration: 3.9, gain: 0.1, kind: 'pad' }, // D4
  { freq: 329.63, offset: 12.2, duration: 2.1, gain: 0.12, kind: 'chime' }, // E4
  { freq: 293.66, offset: 13.3, duration: 2.0, gain: 0.11, kind: 'chime' }, // D4
  { freq: 246.94, offset: 14.4, duration: 2.0, gain: 0.11, kind: 'chime' }, // B3
  { freq: 293.66, offset: 15.2, duration: 1.7, gain: 0.1, kind: 'chime' }, // D4
];

function createSoftReverbImpulse(ctx: AudioContext, seconds = 2.2): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * seconds);
  const impulse = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch += 1) {
    const data = impulse.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i += 1) {
      const t = i / sampleRate;
      const decay = Math.exp(-t * 1.9);
      const white = Math.random() * 2 - 1;
      lp = lp * 0.86 + white * 0.14;
      data[i] = lp * decay * 0.55;
    }
  }

  return impulse;
}

function scheduleAmbientNote(
  ctx: AudioContext,
  destination: AudioNode,
  cycleStart: number,
  event: AmbientEvent,
) {
  const start = cycleStart + event.offset;
  const end = start + event.duration;

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const env = ctx.createGain();

  if (event.kind === 'pad') {
    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(event.freq, start);
    osc2.frequency.setValueAtTime(event.freq, start);
    osc2.detune.setValueAtTime(4.5, start);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(460, start);
    filter.Q.setValueAtTime(0.5, start);

    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(event.gain, start + 0.9);
    env.gain.setValueAtTime(event.gain * 0.85, end - 1.1);
    env.gain.exponentialRampToValueAtTime(0.0001, end + 0.15);
  } else {
    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(event.freq, start);
    osc2.frequency.setValueAtTime(event.freq * 2, start);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.14, start);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1050, start);
    filter.Q.setValueAtTime(0.6, start);

    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(event.gain, start + 0.06);
    env.gain.exponentialRampToValueAtTime(0.0001, end);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(env);
    env.connect(destination);

    osc1.start(start);
    osc2.start(start);
    osc1.stop(end + 0.1);
    osc2.stop(end + 0.1);
    return;
  }

  const osc2Gain = ctx.createGain();
  osc2Gain.gain.setValueAtTime(0.35, start);

  osc1.connect(filter);
  osc2.connect(osc2Gain);
  osc2Gain.connect(filter);
  filter.connect(env);
  env.connect(destination);

  osc1.start(start);
  osc2.start(start);
  osc1.stop(end + 0.2);
  osc2.stop(end + 0.2);
}

export class AmbientMusicPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private schedulerTimer: number | null = null;
  private nextCycleStart = 0;
  private playing = false;

  public isPlaying(): boolean {
    return this.playing;
  }

  public start(): void {
    this.stop();

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (!AudioCtx) {
      return;
    }

    const ctx = new AudioCtx();
    this.ctx = ctx;

    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime + 0.05;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.linearRampToValueAtTime(0.24, now + 0.6);
    this.masterGain = masterGain;

    const dryBus = ctx.createGain();
    dryBus.gain.setValueAtTime(0.65, now);

    const wetBus = ctx.createGain();
    wetBus.gain.setValueAtTime(0.38, now);

    const convolver = ctx.createConvolver();
    convolver.buffer = createSoftReverbImpulse(ctx);

    const musicBus = ctx.createGain();
    this.musicBus = musicBus;

    musicBus.connect(dryBus);
    musicBus.connect(convolver);
    convolver.connect(wetBus);

    dryBus.connect(masterGain);
    wetBus.connect(masterGain);
    masterGain.connect(ctx.destination);

    this.playing = true;
    this.nextCycleStart = now;

    const scheduleUpcoming = () => {
      if (!this.playing || !this.ctx || !this.musicBus) return;
      const horizon = this.ctx.currentTime + LOOP_SECONDS * 0.75;
      while (this.nextCycleStart < horizon) {
        for (const event of AMBIENT_LOOP_EVENTS) {
          scheduleAmbientNote(this.ctx, this.musicBus, this.nextCycleStart, event);
        }
        this.nextCycleStart += LOOP_SECONDS;
      }
    };

    scheduleUpcoming();
    this.schedulerTimer = window.setInterval(scheduleUpcoming, 4000);
  }

  public stop(): void {
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }

    this.playing = false;

    const ctx = this.ctx;
    const masterGain = this.masterGain;
    this.ctx = null;
    this.masterGain = null;
    this.musicBus = null;

    if (ctx) {
      if (masterGain && ctx.state === 'running') {
        try {
          const now = ctx.currentTime;
          masterGain.gain.cancelScheduledValues(now);
          masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.0001), now);
          masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
          window.setTimeout(() => {
            void ctx.close().catch(() => {});
          }, 280);
          return;
        } catch {
          // Fallback to immediate close
        }
      }
      void ctx.close().catch(() => {});
    }
  }
}
