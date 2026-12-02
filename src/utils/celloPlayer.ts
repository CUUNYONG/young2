export const CELLO_DURATION_SECONDS = 30;

interface CelloNote {
  freq: number;
  start: number;
  duration: number;
  gain: number;
  vibrato?: boolean;
}

// 30초 분량의 조용하고 따뜻한 첼로 독주 악보 (C Major / A Minor Adagio)
const MELODY_NOTES: CelloNote[] = [
  // Phrase 1 (0.0s ~ 7.5s): C Major
  { freq: 196.0, start: 0.15, duration: 1.45, gain: 0.34, vibrato: true }, // G3
  { freq: 329.63, start: 1.65, duration: 1.75, gain: 0.36, vibrato: true }, // E4
  { freq: 293.66, start: 3.45, duration: 0.95, gain: 0.32, vibrato: true }, // D4
  { freq: 261.63, start: 4.45, duration: 1.15, gain: 0.33, vibrato: true }, // C4
  { freq: 246.94, start: 5.65, duration: 0.85, gain: 0.28 }, // B3
  { freq: 220.0, start: 6.55, duration: 0.95, gain: 0.3, vibrato: true }, // A3

  // Phrase 2 (7.5s ~ 15.0s): F Major -> C Major
  { freq: 174.61, start: 7.55, duration: 1.35, gain: 0.32, vibrato: true }, // F3
  { freq: 220.0, start: 8.95, duration: 1.15, gain: 0.34, vibrato: true }, // A3
  { freq: 261.63, start: 10.15, duration: 1.45, gain: 0.36, vibrato: true }, // C4
  { freq: 293.66, start: 11.65, duration: 1.05, gain: 0.33, vibrato: true }, // D4
  { freq: 261.63, start: 12.75, duration: 1.05, gain: 0.3, vibrato: true }, // C4
  { freq: 196.0, start: 13.85, duration: 1.15, gain: 0.29, vibrato: true }, // G3

  // Phrase 3 (15.0s ~ 22.5s): A Minor -> F Major
  { freq: 220.0, start: 15.05, duration: 1.5, gain: 0.33, vibrato: true }, // A3
  { freq: 246.94, start: 16.6, duration: 0.85, gain: 0.3 }, // B3
  { freq: 261.63, start: 17.5, duration: 1.35, gain: 0.35, vibrato: true }, // C4
  { freq: 329.63, start: 18.9, duration: 1.45, gain: 0.34, vibrato: true }, // E4
  { freq: 293.66, start: 20.4, duration: 0.95, gain: 0.31, vibrato: true }, // D4
  { freq: 220.0, start: 21.4, duration: 1.1, gain: 0.29, vibrato: true }, // A3

  // Phrase 4 (22.5s ~ 30.0s): G -> C Major Resolution
  { freq: 196.0, start: 22.55, duration: 1.35, gain: 0.31, vibrato: true }, // G3
  { freq: 220.0, start: 23.95, duration: 1.05, gain: 0.3 }, // A3
  { freq: 196.0, start: 25.05, duration: 1.15, gain: 0.29, vibrato: true }, // G3
  { freq: 164.81, start: 26.25, duration: 1.05, gain: 0.28, vibrato: true }, // E3
  { freq: 146.83, start: 27.35, duration: 0.85, gain: 0.25 }, // D3
  { freq: 130.81, start: 28.25, duration: 1.65, gain: 0.3, vibrato: true }, // C3
];

// 저음 현(C2, F2, A2, G2)으로 깔리는 잔잔한 화음 드론
const BASS_DRONES: CelloNote[] = [
  { freq: 65.41, start: 0.1, duration: 7.3, gain: 0.24 }, // C2
  { freq: 87.31, start: 7.5, duration: 3.8, gain: 0.22 }, // F2
  { freq: 65.41, start: 11.4, duration: 3.5, gain: 0.22 }, // C2
  { freq: 110.0, start: 15.0, duration: 3.8, gain: 0.21 }, // A2
  { freq: 87.31, start: 18.9, duration: 3.5, gain: 0.21 }, // F2
  { freq: 98.0, start: 22.5, duration: 3.6, gain: 0.21 }, // G2
  { freq: 65.41, start: 26.2, duration: 3.7, gain: 0.23 }, // C2
];

function createWarmRoomImpulse(ctx: AudioContext, seconds = 1.9): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * seconds);
  const impulse = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch += 1) {
    const channelData = impulse.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i += 1) {
      const t = i / sampleRate;
      const decay = Math.exp(-t * 2.4);
      const white = Math.random() * 2 - 1;
      // 따뜻한 목재 공간감을 위한 1차 로우패스 스무딩
      lp = lp * 0.82 + white * 0.18;
      channelData[i] = lp * decay * 0.65;
    }
  }

  return impulse;
}

function scheduleCelloVoice(
  ctx: AudioContext,
  destination: AudioNode,
  baseTime: number,
  note: CelloNote,
  isBass = false,
) {
  const startTime = baseTime + note.start;
  const endTime = startTime + note.duration;

  // 2개의 미세하게 디튠된 발진기로 풍성한 현악기 울림 구현
  const oscMain = ctx.createOscillator();
  oscMain.type = 'sawtooth';
  oscMain.frequency.setValueAtTime(note.freq, startTime);

  const oscWarm = ctx.createOscillator();
  oscWarm.type = isBass ? 'triangle' : 'sawtooth';
  oscWarm.frequency.setValueAtTime(note.freq, startTime);
  oscWarm.detune.setValueAtTime(isBass ? -2.5 : 3.8, startTime);

  const mainMix = ctx.createGain();
  mainMix.gain.setValueAtTime(0.68, startTime);

  const warmMix = ctx.createGain();
  warmMix.gain.setValueAtTime(isBass ? 0.5 : 0.34, startTime);

  // 첼로 바디 공명 & 부드러운 고역 감쇠 필터
  const bodyFormant = ctx.createBiquadFilter();
  bodyFormant.type = 'peaking';
  bodyFormant.frequency.setValueAtTime(isBass ? 115 : 210, startTime);
  bodyFormant.Q.setValueAtTime(1.4, startTime);
  bodyFormant.gain.setValueAtTime(4.5, startTime);

  const toneFilter = ctx.createBiquadFilter();
  toneFilter.type = 'lowpass';
  toneFilter.frequency.setValueAtTime(isBass ? 360 : 780, startTime);
  toneFilter.Q.setValueAtTime(0.65, startTime);

  // 활(보우)의 부드러운 어택과 잔잔한 서스테인·릴리즈 엔벨로프
  const env = ctx.createGain();
  const attack = Math.min(isBass ? 0.45 : 0.24, note.duration * 0.3);
  const release = Math.min(isBass ? 0.65 : 0.42, note.duration * 0.38);
  const sustainLevel = note.gain;

  env.gain.setValueAtTime(0.0001, startTime);
  env.gain.linearRampToValueAtTime(sustainLevel, startTime + attack);
  env.gain.setValueAtTime(sustainLevel * 0.92, Math.max(startTime + attack, endTime - release));
  env.gain.exponentialRampToValueAtTime(0.0001, endTime + 0.08);

  // 표현력 있는 지연 비브라토
  let lfo: OscillatorNode | null = null;
  if (note.vibrato && note.duration >= 0.9) {
    lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(4.9, startTime);

    const lfoDepth = ctx.createGain();
    const vibStart = startTime + 0.28;
    const depthHz = note.freq * 0.0075;
    lfoDepth.gain.setValueAtTime(0, startTime);
    lfoDepth.gain.setValueAtTime(0, vibStart);
    lfoDepth.gain.linearRampToValueAtTime(depthHz, Math.min(vibStart + 0.35, endTime));

    lfo.connect(lfoDepth);
    lfoDepth.connect(oscMain.frequency);
    lfoDepth.connect(oscWarm.frequency);
  }

  oscMain.connect(mainMix);
  oscWarm.connect(warmMix);
  mainMix.connect(bodyFormant);
  warmMix.connect(bodyFormant);
  bodyFormant.connect(toneFilter);
  toneFilter.connect(env);
  env.connect(destination);

  oscMain.start(startTime);
  oscWarm.start(startTime);
  oscMain.stop(endTime + 0.12);
  oscWarm.stop(endTime + 0.12);

  if (lfo) {
    lfo.start(startTime);
    lfo.stop(endTime + 0.12);
  }
}

export class QuietCelloPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private stopTimer: number | null = null;
  private playing = false;

  public isPlaying(): boolean {
    return this.playing;
  }

  public start(onEnded?: () => void): void {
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

    const masterGain = ctx.createGain();
    this.masterGain = masterGain;

    const baseTime = ctx.currentTime + 0.06;
    const totalEnd = baseTime + CELLO_DURATION_SECONDS;

    // 조용하고 편안한 음량과 자연스러운 시작/마무리 페이드
    masterGain.gain.setValueAtTime(0.0001, baseTime);
    masterGain.gain.linearRampToValueAtTime(0.24, baseTime + 0.35);
    masterGain.gain.setValueAtTime(0.24, totalEnd - 1.6);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, totalEnd);

    const dryBus = ctx.createGain();
    dryBus.gain.setValueAtTime(0.72, baseTime);

    const wetBus = ctx.createGain();
    wetBus.gain.setValueAtTime(0.3, baseTime);

    const convolver = ctx.createConvolver();
    convolver.buffer = createWarmRoomImpulse(ctx);

    const musicBus = ctx.createGain();
    musicBus.connect(dryBus);
    musicBus.connect(convolver);
    convolver.connect(wetBus);

    dryBus.connect(masterGain);
    wetBus.connect(masterGain);
    masterGain.connect(ctx.destination);

    for (const note of BASS_DRONES) {
      scheduleCelloVoice(ctx, musicBus, baseTime, note, true);
    }

    for (const note of MELODY_NOTES) {
      scheduleCelloVoice(ctx, musicBus, baseTime, note, false);
    }

    this.playing = true;

    this.stopTimer = window.setTimeout(() => {
      this.stop();
      onEnded?.();
    }, CELLO_DURATION_SECONDS * 1000 + 150);
  }

  public stop(): void {
    if (this.stopTimer !== null) {
      window.clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }

    this.playing = false;

    const ctx = this.ctx;
    const masterGain = this.masterGain;
    this.ctx = null;
    this.masterGain = null;

    if (ctx) {
      if (masterGain && ctx.state === 'running') {
        try {
          const now = ctx.currentTime;
          masterGain.gain.cancelScheduledValues(now);
          masterGain.gain.setValueAtTime(masterGain.gain.value, now);
          masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
          window.setTimeout(() => {
            void ctx.close().catch(() => {});
          }, 180);
          return;
        } catch {
          // Fallback to immediate close below
        }
      }
      void ctx.close().catch(() => {});
    }
  }
}
