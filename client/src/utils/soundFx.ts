let audioCtx: AudioContext | null = null;
let sharedNoiseBuffer: AudioBuffer | null = null;
let muted = false;

function getCtx(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Buffer reutilizável de ruído branco para transientes físicos (madeira, marfim, feltro e pólvora)
 * sem alocar memória a cada frame.
 */
function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (sharedNoiseBuffer && sharedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return sharedNoiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 1.6);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  sharedNoiseBuffer = buffer;
  return buffer;
}

function connectWithPan(
  ctx: AudioContext,
  sourceNode: AudioNode,
  pan = 0
): void {
  if (typeof ctx.createStereoPanner === 'function') {
    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-0.85, Math.min(0.85, pan));
    sourceNode.connect(panner);
    panner.connect(ctx.destination);
  } else {
    sourceNode.connect(ctx.destination);
  }
}

export function setSoundMuted(value: boolean) {
  muted = value;
}

export function isSoundMuted(): boolean {
  return muted;
}

export function playCardSound() {
  const ctx = getCtx();
  if (!ctx) return;
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1150, ctx.currentTime);
  filter.Q.value = 1.4;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.065, ctx.currentTime + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.055);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  const offset = Math.random() * 1.2;
  noise.start(ctx.currentTime, offset, 0.065);
}

export function playShotSound() {
  const ctx = getCtx();
  if (!ctx) return;
  const bufferSize = Math.floor(ctx.sampleRate * 0.2);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.038));
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1550, ctx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(170, ctx.currentTime + 0.17);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.28, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.19);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start();
}

export function playHealSound() {
  const ctx = getCtx();
  if (!ctx) return;
  const notes = [440, 554.37, 659.25];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const start = ctx.currentTime + idx * 0.06;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.085, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.2);
  });
}

export function playEliminationSound() {
  const ctx = getCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(180, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(55, ctx.currentTime + 0.45);
  gain.gain.setValueAtTime(0.15, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.46);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.46);
}

export function playVictorySound() {
  const ctx = getCtx();
  if (!ctx) return;
  const chord = [293.66, 369.99, 440, 587.33];
  chord.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const start = ctx.currentTime + idx * 0.07;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.1, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.55);
  });
}

/**
 * Camada 1: Baque acolchoado do dado pesado batendo no feltro de lã sobre tábua de carvalho.
 */
function triggerFeltOakThud(
  ctx: AudioContext,
  when: number,
  energy: number,
  pan: number
) {
  // Transiente abafado do feltro
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(250 + energy * 240 + Math.random() * 65, when);
  lp.Q.value = 1.35;

  const noiseGain = ctx.createGain();
  const peak = Math.min(0.24, 0.14 * energy);
  noiseGain.gain.setValueAtTime(0.0008, when);
  noiseGain.gain.linearRampToValueAtTime(peak, when + 0.003);
  noiseGain.gain.exponentialRampToValueAtTime(0.0008, when + 0.048);

  noise.connect(lp);
  lp.connect(noiseGain);
  connectWithPan(ctx, noiseGain, pan);

  const offset = Math.random() * 1.1;
  noise.start(when, offset, 0.055);

  // Ressonância grave curta do tampo de madeira da mesa
  const woodOsc = ctx.createOscillator();
  const woodGain = ctx.createGain();
  woodOsc.type = 'sine';
  const baseHz = 122 + Math.random() * 24;
  woodOsc.frequency.setValueAtTime(baseHz, when);
  woodOsc.frequency.exponentialRampToValueAtTime(52, when + 0.042);

  woodGain.gain.setValueAtTime(0.0008, when);
  woodGain.gain.linearRampToValueAtTime(0.075 * energy, when + 0.0025);
  woodGain.gain.exponentialRampToValueAtTime(0.0008, when + 0.044);

  woodOsc.connect(woodGain);
  connectWithPan(ctx, woodGain, pan);
  woodOsc.start(when);
  woodOsc.stop(when + 0.046);
}

/**
 * Camada 2: Estalo seco de marfim/resina densa (modelagem modal com 2 ressonadores bandpass de alto Q,
 * sem osciladores eletrônicos artificiais).
 */
function triggerIvoryClack(
  ctx: AudioContext,
  when: number,
  energy: number,
  diceCollision: boolean,
  pan: number
) {
  const noiseBuf = getNoiseBuffer(ctx);
  const sumGain = ctx.createGain();
  const peak = Math.min(0.26, (diceCollision ? 0.19 : 0.13) * energy);
  const decay = diceCollision ? 0.017 : 0.022;

  sumGain.gain.setValueAtTime(0.0008, when);
  sumGain.gain.linearRampToValueAtTime(peak, when + 0.0011);
  sumGain.gain.exponentialRampToValueAtTime(0.0008, when + decay);

  // Modo ressonante 1 (corpo de osso/marfim ~1.4kHz - 1.9kHz)
  const src1 = ctx.createBufferSource();
  src1.buffer = noiseBuf;
  const bp1 = ctx.createBiquadFilter();
  bp1.type = 'bandpass';
  bp1.frequency.setValueAtTime(1420 + Math.random() * 480, when);
  bp1.Q.value = diceCollision ? 6.5 : 4.8;
  src1.connect(bp1);
  bp1.connect(sumGain);

  // Modo ressonante 2 (quina dura ~2.9kHz - 4.3kHz)
  const src2 = ctx.createBufferSource();
  src2.buffer = noiseBuf;
  const bp2 = ctx.createBiquadFilter();
  bp2.type = 'bandpass';
  bp2.frequency.setValueAtTime(
    (diceCollision ? 3250 : 2750) + Math.random() * 950,
    when
  );
  bp2.Q.value = diceCollision ? 7.8 : 5.6;
  src2.connect(bp2);
  bp2.connect(sumGain);

  connectWithPan(ctx, sumGain, pan);

  const off1 = Math.random() * 1.2;
  const off2 = Math.random() * 1.2;
  src1.start(when, off1, decay + 0.008);
  src2.start(when, off2, decay + 0.008);
}

/**
 * Som inicial dos dados chacoalhando ao sair da mão + deslize suave das quinas sobre o feltro verde.
 */
export function playDiceThrowRustle(diceCount = 5) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Entrechoque rápido na mão ao soltar (quando há 2 ou mais dados)
  if (diceCount >= 2) {
    const rattleClicks = Math.min(4, diceCount);
    for (let i = 0; i < rattleClicks; i++) {
      const t = now + 0.008 + i * (0.018 + Math.random() * 0.014);
      const pan = (Math.random() * 2 - 1) * 0.25;
      triggerIvoryClack(ctx, t, 0.36 + Math.random() * 0.2, true, pan);
    }
  }

  // Atrito suave de rolamento sobre o pano de feltro
  const swish = ctx.createBufferSource();
  swish.buffer = getNoiseBuffer(ctx);

  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(780, now + 0.22);
  bp.Q.value = 0.85;

  const gain = ctx.createGain();
  const swishVol = Math.min(0.042, 0.014 + diceCount * 0.005);
  gain.gain.setValueAtTime(0.0005, now + 0.22);
  gain.gain.linearRampToValueAtTime(swishVol, now + 0.36);
  gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.92);

  swish.connect(bp);
  bp.connect(gain);
  gain.connect(ctx.destination);
  swish.start(now + 0.22, Math.random() * 0.6, 0.75);
}

/**
 * Agenda os impactos acústicos reais de UM dado sincronizados no milissegundo exato com sua parábola 3D
 * (1º impacto em 42%, 2º quique em 74% e acomodação em 94% da duração).
 */
export function scheduleSingleDieBounceAudio(opts: {
  delayMs: number;
  durationMs: number;
  pan: number;
  multiDice: boolean;
}) {
  const ctx = getCtx();
  if (!ctx) return;

  const base = ctx.currentTime + opts.delayMs / 1000;
  const durSec = opts.durationMs / 1000;
  const weight = 0.78 + Math.random() * 0.24;

  // 1º Impacto principal no feltro/madeira (t = 0.42 da animação 3D)
  const t1 = base + durSec * 0.42;
  triggerFeltOakThud(ctx, t1, 0.92 * weight, opts.pan);
  triggerIvoryClack(ctx, t1 + 0.002, 0.68 * weight, false, opts.pan);

  // Entrechoque ocasional entre dados vizinhos logo após o 1º quique
  if (opts.multiDice && Math.random() < 0.62) {
    const tCollide = t1 + 0.035 + Math.random() * 0.075;
    triggerIvoryClack(ctx, tCollide, 0.62 * weight, true, opts.pan * 0.7);
  }

  // 2º Quique no feltro (t = 0.74 da animação 3D)
  const t2 = base + durSec * 0.74;
  triggerFeltOakThud(ctx, t2, 0.44 * weight, opts.pan);
  triggerIvoryClack(ctx, t2 + 0.001, 0.46 * weight, false, opts.pan);

  // Giro de quina intermediário antes de assentar
  if (Math.random() < 0.55) {
    const tRoll = base + durSec * 0.85;
    triggerIvoryClack(ctx, tRoll, 0.22 * weight, false, opts.pan);
  }

  // 3ª Acomodação final da face plana no pano (t = 0.94 da animação 3D)
  const t3 = base + durSec * 0.94;
  triggerFeltOakThud(ctx, t3, 0.18 * weight, opts.pan);
  triggerIvoryClack(ctx, t3, 0.24 * weight, false, opts.pan);
}

/**
 * Clique tátil de marfim ao travar ou destravar um dado sobre o feltro.
 */
export function playDieKeepSound(keeping: boolean) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  if (keeping) {
    triggerIvoryClack(ctx, now, 0.62, true, 0);
  } else {
    triggerFeltOakThud(ctx, now, 0.36, 0);
    triggerIvoryClack(ctx, now, 0.32, false, 0);
  }
}

/**
 * Fallback caso chamado isoladamente fora do DiceTray.
 */
export function playDiceSound(diceCount = 5) {
  playDiceThrowRustle(diceCount);
}

export function playTimerTickSound(urgent = false) {
  const ctx = getCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = urgent ? 'square' : 'sine';
  osc.frequency.setValueAtTime(urgent ? 880 : 620, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(urgent ? 520 : 420, ctx.currentTime + 0.045);
  gain.gain.setValueAtTime(urgent ? 0.065 : 0.04, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.05);
}

/**
 * Som físico de flecha indígena: silvo curto de penas cortando o ar + impacto seco na madeira.
 */
export function playArrowSound() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 1. Silvo rápido no ar (whoosh)
  const whoosh = ctx.createBufferSource();
  whoosh.buffer = getNoiseBuffer(ctx);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(900, now);
  bp.frequency.exponentialRampToValueAtTime(2400, now + 0.14);
  bp.Q.value = 2.2;

  const wGain = ctx.createGain();
  wGain.gain.setValueAtTime(0.001, now);
  wGain.gain.linearRampToValueAtTime(0.11, now + 0.07);
  wGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

  whoosh.connect(bp);
  bp.connect(wGain);
  wGain.connect(ctx.destination);
  whoosh.start(now, Math.random() * 0.8, 0.18);

  // 2. Impacto seco da ponta cravando na madeira + vibração da haste
  const tHit = now + 0.14;
  triggerFeltOakThud(ctx, tHit, 0.95, 0);
  const twang = ctx.createOscillator();
  const tGain = ctx.createGain();
  twang.type = 'triangle';
  twang.frequency.setValueAtTime(310, tHit);
  twang.frequency.exponentialRampToValueAtTime(118, tHit + 0.11);
  tGain.gain.setValueAtTime(0.14, tHit);
  tGain.gain.exponentialRampToValueAtTime(0.001, tHit + 0.12);
  twang.connect(tGain);
  tGain.connect(ctx.destination);
  twang.start(tHit);
  twang.stop(tHit + 0.125);
}
