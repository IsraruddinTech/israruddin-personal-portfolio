/**
 * Autonomous Patrol Police Siren Audio Engine (Web Audio API)
 *
 * - Default-enabled for Section 02 Autonomous Patrol (no manual Sound ON/OFF button).
 * - Respects browser autoplay policies honestly: never attempts workarounds or infinite retries.
 * - Automatically detects blocked autoplay (`awaiting_activation`) and unlocks cleanly on the
 *   first trusted user interaction (`pointerdown`, `touchstart`, `keydown`) anywhere on the page.
 * - Strictly clamps gain at or below 10% (target 8%) with smooth attack/release ramps and
 *   soft low-pass filtering for a restrained, non-harsh alternating two-tone police siren.
 * - Guarantees strictly one AudioContext instance per controller and full disposal on unmount.
 */

export type PatrolSirenStatus =
  | 'inactive'
  | 'awaiting_activation'
  | 'active'
  | 'paused'
  | 'unavailable';

export const SIREN_TARGET_GAIN = 0.08;
export const SIREN_MAX_GAIN = 0.1;

const SIREN_TONE_LOW_HZ = 620;
const SIREN_TONE_HIGH_HZ = 815;
const SIREN_CADENCE_MS = 620;
const SIREN_PITCH_GLIDE_SEC = 0.11;
const SIREN_ATTACK_SEC = 0.28;
const SIREN_RELEASE_SEC = 0.2;
const SIREN_LPF_CUTOFF_HZ = 1320;
const SIREN_LPF_Q = 0.72;

export interface SirenAudioParamLike {
  value: number;
  cancelScheduledValues?: (startTime: number) => void;
  setValueAtTime?: (value: number, startTime: number) => void;
  linearRampToValueAtTime?: (value: number, endTime: number) => void;
  exponentialRampToValueAtTime?: (value: number, endTime: number) => void;
}

export interface SirenOscillatorLike {
  type: OscillatorType;
  frequency: SirenAudioParamLike;
  connect: (destination: unknown) => unknown;
  disconnect: () => void;
  start: (when?: number) => void;
  stop: (when?: number) => void;
}

export interface SirenGainLike {
  gain: SirenAudioParamLike;
  connect: (destination: unknown) => unknown;
  disconnect: () => void;
}

export interface SirenFilterLike {
  type: BiquadFilterType;
  frequency: SirenAudioParamLike;
  Q: SirenAudioParamLike;
  connect: (destination: unknown) => unknown;
  disconnect: () => void;
}

export interface SirenAudioContextLike {
  readonly state: AudioContextState;
  readonly currentTime: number;
  readonly destination: unknown;
  createOscillator: () => SirenOscillatorLike;
  createGain: () => SirenGainLike;
  createBiquadFilter: () => SirenFilterLike;
  resume: () => Promise<void>;
  suspend: () => Promise<void>;
  close: () => Promise<void>;
}

export interface PatrolSirenOptions {
  targetGain?: number;
  onStatusChange?: (status: PatrolSirenStatus) => void;
  createAudioContext?: () => SirenAudioContextLike | null;
}

export interface PatrolSirenController {
  readonly desiredEnabled: boolean;
  getStatus: () => PatrolSirenStatus;
  getTargetGain: () => number;
  hasActiveContext: () => boolean;
  getContextCount: () => number;
  setShouldPlay: (shouldPlay: boolean) => Promise<PatrolSirenStatus>;
  handleUserActivation: () => Promise<PatrolSirenStatus>;
  pause: () => Promise<PatrolSirenStatus>;
  dispose: () => void;
}

/**
 * Clamps siren master gain strictly within [0, SIREN_MAX_GAIN] (<= 10%).
 */
export function clampSirenGain(gain: number): number {
  if (!Number.isFinite(gain)) return SIREN_TARGET_GAIN;
  return Math.max(0, Math.min(SIREN_MAX_GAIN, gain));
}

/**
 * Formats the subtle, truthful telemetry status label for Section 02.
 */
export function formatSirenStatusLabel(status: PatrolSirenStatus): string | null {
  switch (status) {
    case 'active':
      return 'SIREN // ACTIVE';
    case 'awaiting_activation':
      return 'SIREN // AWAITING BROWSER ACTIVATION';
    default:
      return null;
  }
}

let globalUserActivated = false;

export function markGlobalUserActivated(): void {
  globalUserActivated = true;
}

export function hasGlobalUserActivation(): boolean {
  if (globalUserActivated) return true;
  if (typeof navigator !== 'undefined') {
    const ua = (navigator as Navigator & { userActivation?: { hasBeenActive?: boolean } })
      .userActivation;
    if (ua?.hasBeenActive) {
      globalUserActivated = true;
      return true;
    }
  }
  return false;
}

function defaultCreateAudioContext(): SirenAudioContextLike | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  const Ctor = win.AudioContext ?? win.webkitAudioContext;
  if (!Ctor) return null;
  try {
    return new Ctor() as unknown as SirenAudioContextLike;
  } catch {
    return null;
  }
}

export function createPatrolSirenController(
  options: PatrolSirenOptions = {}
): PatrolSirenController {
  const targetGain = clampSirenGain(options.targetGain ?? SIREN_TARGET_GAIN);
  const createCtx = options.createAudioContext ?? defaultCreateAudioContext;
  const onStatusChange = options.onStatusChange;

  let status: PatrolSirenStatus = 'inactive';
  let desiredEnabled = true;
  let shouldPlay = false;
  let disposed = false;
  let contextCreationCount = 0;

  let ctx: SirenAudioContextLike | null = null;
  let primaryOsc: SirenOscillatorLike | null = null;
  let harmonicOsc: SirenOscillatorLike | null = null;
  let harmonicGain: SirenGainLike | null = null;
  let filterNode: SirenFilterLike | null = null;
  let masterGain: SirenGainLike | null = null;
  let nodesStarted = false;

  let cadenceTimer: ReturnType<typeof setInterval> | null = null;
  let suspendTimer: ReturnType<typeof setTimeout> | null = null;
  let toneHigh = false;
  let startInFlight: Promise<PatrolSirenStatus> | null = null;

  const setStatus = (next: PatrolSirenStatus): PatrolSirenStatus => {
    if (status !== next) {
      status = next;
      onStatusChange?.(next);
    }
    return status;
  };

  const clearTimers = () => {
    if (cadenceTimer !== null) {
      clearInterval(cadenceTimer);
      cadenceTimer = null;
    }
    if (suspendTimer !== null) {
      clearTimeout(suspendTimer);
      suspendTimer = null;
    }
  };

  const ensureAudioGraph = (): SirenAudioContextLike | null => {
    if (disposed) return null;
    if (!ctx) {
      ctx = createCtx();
      if (!ctx) {
        setStatus('unavailable');
        return null;
      }
      contextCreationCount += 1;
    }

    if (!nodesStarted) {
      const now = ctx.currentTime;
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const subGain = ctx.createGain();
      const lpf = ctx.createBiquadFilter();
      const outGain = ctx.createGain();

      // Primary smooth triangle wave + quiet sine sub-blend through a gentle low-pass filter
      oscA.type = 'triangle';
      oscA.frequency.setValueAtTime?.(SIREN_TONE_LOW_HZ, now);
      oscA.frequency.value = SIREN_TONE_LOW_HZ;

      oscB.type = 'sine';
      oscB.frequency.setValueAtTime?.(SIREN_TONE_LOW_HZ * 1.5, now);
      oscB.frequency.value = SIREN_TONE_LOW_HZ * 1.5;

      subGain.gain.setValueAtTime?.(0.18, now);
      subGain.gain.value = 0.18;

      lpf.type = 'lowpass';
      lpf.frequency.setValueAtTime?.(SIREN_LPF_CUTOFF_HZ, now);
      lpf.frequency.value = SIREN_LPF_CUTOFF_HZ;
      lpf.Q.setValueAtTime?.(SIREN_LPF_Q, now);
      lpf.Q.value = SIREN_LPF_Q;

      outGain.gain.setValueAtTime?.(0.0001, now);
      outGain.gain.value = 0.0001;

      oscA.connect(lpf);
      oscB.connect(subGain);
      subGain.connect(lpf);
      lpf.connect(outGain);
      outGain.connect(ctx.destination);

      oscA.start(now);
      oscB.start(now);

      primaryOsc = oscA;
      harmonicOsc = oscB;
      harmonicGain = subGain;
      filterNode = lpf;
      masterGain = outGain;
      nodesStarted = true;
    }

    return ctx;
  };

  const scheduleToneStep = () => {
    if (disposed || !ctx || !primaryOsc || !harmonicOsc || ctx.state !== 'running') {
      return;
    }
    toneHigh = !toneHigh;
    const nextFreq = toneHigh ? SIREN_TONE_HIGH_HZ : SIREN_TONE_LOW_HZ;
    const now = ctx.currentTime;

    primaryOsc.frequency.cancelScheduledValues?.(now);
    primaryOsc.frequency.setValueAtTime?.(
      Math.max(200, primaryOsc.frequency.value || SIREN_TONE_LOW_HZ),
      now
    );
    primaryOsc.frequency.exponentialRampToValueAtTime?.(
      nextFreq,
      now + SIREN_PITCH_GLIDE_SEC
    );
    primaryOsc.frequency.value = nextFreq;

    harmonicOsc.frequency.cancelScheduledValues?.(now);
    harmonicOsc.frequency.setValueAtTime?.(
      Math.max(300, harmonicOsc.frequency.value || SIREN_TONE_LOW_HZ * 1.5),
      now
    );
    harmonicOsc.frequency.exponentialRampToValueAtTime?.(
      nextFreq * 1.5,
      now + SIREN_PITCH_GLIDE_SEC
    );
    harmonicOsc.frequency.value = nextFreq * 1.5;
  };

  const startActiveOutput = (activeCtx: SirenAudioContextLike) => {
    if (disposed || !masterGain) return;
    if (suspendTimer !== null) {
      clearTimeout(suspendTimer);
      suspendTimer = null;
    }

    const now = activeCtx.currentTime;
    masterGain.gain.cancelScheduledValues?.(now);
    masterGain.gain.setValueAtTime?.(
      Math.max(0.0001, Math.min(SIREN_MAX_GAIN, masterGain.gain.value || 0.0001)),
      now
    );
    masterGain.gain.linearRampToValueAtTime?.(targetGain, now + SIREN_ATTACK_SEC);
    masterGain.gain.value = targetGain;

    if (cadenceTimer === null) {
      scheduleToneStep();
      cadenceTimer = setInterval(scheduleToneStep, SIREN_CADENCE_MS);
    }

    setStatus('active');
  };

  const safeResumeWithTimeout = async (
    activeCtx: SirenAudioContextLike,
    timeoutMs = 150
  ): Promise<void> => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    try {
      await Promise.race([
        activeCtx.resume(),
        new Promise<void>((resolve) => {
          timer = setTimeout(resolve, timeoutMs);
        }),
      ]);
    } catch {
      // Autoplay rejected cleanly by browser policy — never throw or retry in a loop.
    } finally {
      if (timer !== null) {
        clearTimeout(timer);
      }
    }
  };

  const attemptStart = async (fromUserGesture: boolean): Promise<PatrolSirenStatus> => {
    if (disposed) return status;
    if (!desiredEnabled || !shouldPlay) {
      return pauseInternal();
    }

    const activeCtx = ensureAudioGraph();
    if (!activeCtx) {
      return setStatus('unavailable');
    }

    if (activeCtx.state === 'running') {
      startActiveOutput(activeCtx);
      return status;
    }

    if (activeCtx.state === 'closed') {
      return setStatus('unavailable');
    }

    // Respect browser autoplay policy: if AudioContext starts suspended and no trusted
    // user gesture has occurred yet, mark awaiting_activation honestly right away instead
    // of blocking on a suspended resume() promise or triggering unpermitted autoplay warnings.
    if (!fromUserGesture && !hasGlobalUserActivation()) {
      return setStatus('awaiting_activation');
    }

    await safeResumeWithTimeout(activeCtx, 150);

    if (disposed) return status;
    if (!shouldPlay) {
      return pauseInternal();
    }

    if ((activeCtx.state as AudioContextState) === 'running') {
      startActiveOutput(activeCtx);
      return status;
    }

    // Browser kept AudioContext suspended: report honestly that activation is awaited.
    return setStatus('awaiting_activation');
  };

  const pauseInternal = async (): Promise<PatrolSirenStatus> => {
    if (disposed) return status;

    if (cadenceTimer !== null) {
      clearInterval(cadenceTimer);
      cadenceTimer = null;
    }

    if (!ctx) {
      return setStatus(status === 'unavailable' ? 'unavailable' : 'inactive');
    }

    if (masterGain && ctx.state === 'running') {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues?.(now);
      masterGain.gain.setValueAtTime?.(
        Math.max(0.0001, Math.min(SIREN_MAX_GAIN, masterGain.gain.value || targetGain)),
        now
      );
      masterGain.gain.linearRampToValueAtTime?.(0.0001, now + SIREN_RELEASE_SEC);
      masterGain.gain.value = 0.0001;

      const contextToSuspend = ctx;
      if (suspendTimer !== null) {
        clearTimeout(suspendTimer);
      }
      suspendTimer = setTimeout(() => {
        suspendTimer = null;
        if (!shouldPlay && !disposed && contextToSuspend.state === 'running') {
          contextToSuspend.suspend().catch(() => {});
        }
      }, Math.round(SIREN_RELEASE_SEC * 1000) + 30);

      return setStatus('paused');
    }

    if (status === 'active') {
      return setStatus('paused');
    }

    return status;
  };

  const setShouldPlay = async (nextShouldPlay: boolean): Promise<PatrolSirenStatus> => {
    if (disposed) return status;
    shouldPlay = nextShouldPlay;

    if (!shouldPlay) {
      return pauseInternal();
    }

    if (startInFlight) {
      return startInFlight;
    }

    startInFlight = attemptStart(false).finally(() => {
      startInFlight = null;
    });
    return startInFlight;
  };

  const handleUserActivation = async (): Promise<PatrolSirenStatus> => {
    markGlobalUserActivated();
    if (disposed || !desiredEnabled || !shouldPlay) {
      return status;
    }

    // Important: invoke resume synchronously on the user-gesture turn before awaiting
    const activeCtx = ensureAudioGraph();
    if (!activeCtx) return setStatus('unavailable');

    if (activeCtx.state === 'running') {
      startActiveOutput(activeCtx);
      return status;
    }

    await safeResumeWithTimeout(activeCtx, 150);

    if (disposed || !shouldPlay) {
      return pauseInternal();
    }

    if ((activeCtx.state as AudioContextState) === 'running') {
      startActiveOutput(activeCtx);
      return status;
    }

    return setStatus('awaiting_activation');
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    shouldPlay = false;
    desiredEnabled = false;
    clearTimers();

    try {
      primaryOsc?.stop();
    } catch {
      // Ignore if already stopped
    }
    try {
      harmonicOsc?.stop();
    } catch {
      // Ignore if already stopped
    }
    try {
      primaryOsc?.disconnect();
      harmonicOsc?.disconnect();
      harmonicGain?.disconnect();
      filterNode?.disconnect();
      masterGain?.disconnect();
    } catch {
      // Ignore disconnect errors
    }

    const contextToClose = ctx;
    primaryOsc = null;
    harmonicOsc = null;
    harmonicGain = null;
    filterNode = null;
    masterGain = null;
    nodesStarted = false;
    ctx = null;

    if (contextToClose && contextToClose.state !== 'closed') {
      contextToClose.close().catch(() => {});
    }

    setStatus('inactive');
  };

  return {
    get desiredEnabled() {
      return desiredEnabled;
    },
    getStatus: () => status,
    getTargetGain: () => targetGain,
    hasActiveContext: () => ctx !== null && ctx.state !== 'closed',
    getContextCount: () => contextCreationCount,
    setShouldPlay,
    handleUserActivation,
    pause: pauseInternal,
    dispose,
  };
}
