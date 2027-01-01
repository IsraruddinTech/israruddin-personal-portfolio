import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampSirenGain,
  createPatrolSirenController,
  formatSirenStatusLabel,
  SIREN_MAX_GAIN,
  SIREN_TARGET_GAIN,
  type PatrolSirenStatus,
  type SirenAudioContextLike,
} from './patrolSiren';

function createFakeAudioContext(options: {
  initialState?: AudioContextState;
  allowAutoplayResume?: boolean;
}) {
  let state: AudioContextState = options.initialState ?? 'suspended';
  let allowResume = options.allowAutoplayResume ?? false;
  let resumeCalls = 0;
  let suspendCalls = 0;
  let closeCalls = 0;
  let oscStarts = 0;
  let oscStops = 0;
  let lastMasterGainValue = 0;

  const makeParam = (onSet?: (v: number) => void) => {
    let val = 0;
    return {
      get value() {
        return val;
      },
      set value(v: number) {
        val = v;
        onSet?.(v);
      },
      cancelScheduledValues: () => {},
      setValueAtTime: (v: number) => {
        val = v;
        onSet?.(v);
      },
      linearRampToValueAtTime: (v: number) => {
        val = v;
        onSet?.(v);
      },
      exponentialRampToValueAtTime: (v: number) => {
        val = v;
        onSet?.(v);
      },
    };
  };

  let gainIndex = 0;
  const ctx: SirenAudioContextLike = {
    get state() {
      return state;
    },
    currentTime: 0,
    destination: {},
    createOscillator: () => ({
      type: 'sine',
      frequency: makeParam(),
      connect: () => {},
      disconnect: () => {},
      start: () => {
        oscStarts += 1;
      },
      stop: () => {
        oscStops += 1;
      },
    }),
    createGain: () => {
      const idx = gainIndex++;
      return {
        gain: makeParam((v) => {
          // Second gain node created in graph is masterGain
          if (idx === 1) lastMasterGainValue = v;
        }),
        connect: () => {},
        disconnect: () => {},
      };
    },
    createBiquadFilter: () => ({
      type: 'lowpass',
      frequency: makeParam(),
      Q: makeParam(),
      connect: () => {},
      disconnect: () => {},
    }),
    resume: async () => {
      resumeCalls += 1;
      if (allowResume && state !== 'closed') {
        state = 'running';
      }
    },
    suspend: async () => {
      suspendCalls += 1;
      if (state === 'running') {
        state = 'suspended';
      }
    },
    close: async () => {
      closeCalls += 1;
      state = 'closed';
    },
  };

  return {
    ctx,
    unlockAutoplay: () => {
      allowResume = true;
    },
    stats: () => ({
      state,
      resumeCalls,
      suspendCalls,
      closeCalls,
      oscStarts,
      oscStops,
      lastMasterGainValue,
    }),
  };
}

test('clampSirenGain strictly limits volume to <= 10% and defaults to 8%', () => {
  assert.equal(SIREN_TARGET_GAIN, 0.08);
  assert.equal(SIREN_MAX_GAIN, 0.1);
  assert.equal(clampSirenGain(0.08), 0.08);
  assert.equal(clampSirenGain(0.45), 0.1);
  assert.equal(clampSirenGain(-0.2), 0);
  assert.equal(clampSirenGain(Number.NaN), 0.08);
});

test('siren auto-starts when browser permits autoplay and cleans up completely on dispose', async () => {
  const fake = createFakeAudioContext({
    initialState: 'running',
    allowAutoplayResume: true,
  });
  const history: PatrolSirenStatus[] = [];

  const controller = createPatrolSirenController({
    targetGain: 0.25, // intentionally over limit -> must clamp to 0.10
    createAudioContext: () => fake.ctx,
    onStatusChange: (s) => history.push(s),
  });

  assert.equal(controller.desiredEnabled, true);
  assert.equal(controller.getTargetGain(), 0.1);

  const startedStatus = await controller.setShouldPlay(true);
  assert.equal(startedStatus, 'active');
  assert.equal(formatSirenStatusLabel(startedStatus), 'SIREN // ACTIVE');
  assert.equal(controller.getContextCount(), 1);
  assert.ok(fake.stats().lastMasterGainValue <= SIREN_MAX_GAIN);
  assert.equal(fake.stats().oscStarts, 2);

  // Pause when section leaves viewport or tab hides
  const pausedStatus = await controller.setShouldPlay(false);
  assert.equal(pausedStatus, 'paused');

  // Resume reuses the exact same single AudioContext instance
  const resumedStatus = await controller.setShouldPlay(true);
  assert.equal(resumedStatus, 'active');
  assert.equal(controller.getContextCount(), 1);

  // Full cleanup on unmount
  controller.dispose();
  assert.equal(controller.hasActiveContext(), false);
  assert.equal(fake.stats().oscStops, 2);
  assert.equal(fake.stats().closeCalls, 1);
  assert.ok(history.includes('active'));
});

test('siren honestly reports awaiting_activation when autoplay is blocked and unlocks on first trusted interaction', async () => {
  const fake = createFakeAudioContext({
    initialState: 'suspended',
    allowAutoplayResume: false,
  });

  const controller = createPatrolSirenController({
    targetGain: SIREN_TARGET_GAIN,
    createAudioContext: () => fake.ctx,
  });

  // Autoplay blocked -> must NOT report active!
  const initial = await controller.setShouldPlay(true);
  assert.equal(initial, 'awaiting_activation');
  assert.equal(
    formatSirenStatusLabel(initial),
    'SIREN // AWAITING BROWSER ACTIVATION'
  );
  assert.equal(controller.getContextCount(), 1);

  // Trusted user interaction unlocks browser audio policy -> transitions smoothly to active
  fake.unlockAutoplay();
  const afterGesture = await controller.handleUserActivation();
  assert.equal(afterGesture, 'active');
  assert.equal(formatSirenStatusLabel(afterGesture), 'SIREN // ACTIVE');
  assert.equal(controller.getContextCount(), 1);
  assert.ok(fake.stats().lastMasterGainValue <= SIREN_MAX_GAIN);

  controller.dispose();
  assert.equal(fake.stats().closeCalls, 1);
});

test('siren never hangs if browser keeps resume() pending under autoplay policy', async () => {
  const fake = createFakeAudioContext({
    initialState: 'suspended',
    allowAutoplayResume: false,
  });
  // Override resume to simulate Chrome leaving resume() unsettled without a user gesture
  fake.ctx.resume = () => new Promise<void>(() => {});

  const controller = createPatrolSirenController({
    targetGain: SIREN_TARGET_GAIN,
    createAudioContext: () => fake.ctx,
  });

  const result = await controller.setShouldPlay(true);
  assert.equal(result, 'awaiting_activation');
  controller.dispose();
});
