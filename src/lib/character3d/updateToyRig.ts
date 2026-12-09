import type { ToyRig } from '@/lib/character3d/buildToyRig';
import type { Character3DBehavior, Character3DExpression } from '@/lib/character3d/types';

export type ToyAnimInput = {
  /** Seconds since mount. */
  time: number;
  behavior: Character3DBehavior;
  /** World X along patrol path. */
  x: number;
  /** Facing: 1 = +X (right of screen when camera looks -Z), -1 = left. */
  facing: 1 | -1;
  reduceMotion: boolean;
  /** 0..1 tap bounce amount. */
  tapPulse: number;
  /** Calm facial mood from vitality / behavior. */
  expression?: Character3DExpression;
};

/** Drive skeletal-style limb motion for walk / idle / look / react / calm. */
export function updateToyRig(rig: ToyRig, input: ToyAnimInput) {
  const { time, behavior, x, facing, reduceMotion, tapPulse } = input;
  const expression = input.expression ?? 'idle';

  rig.root.position.x = x;
  // Mostly face the 3/4 camera, with a soft lean into the walk direction.
  rig.pivot.rotation.y = facing > 0 ? 0.55 : -0.55;

  const breath = Math.sin(time * 1.4) * 0.018;
  const blinkPhase = time % 3.4;
  const blinking = blinkPhase > 3.15 && blinkPhase < 3.28;
  const blink = blinking ? 0.12 : 1;

  applyFace(rig, {
    expression,
    blink,
    reduceMotion: reduceMotion || behavior === 'calm',
    time,
    tapPulse,
  });

  if (reduceMotion || behavior === 'calm') {
    rig.torso.scale.set(1 + breath * 0.35, 1 + breath, 1 + breath * 0.35);
    rig.torso.position.y = 0.55 + breath * 0.4;
    rig.head.rotation.set(0, 0, 0);
    rig.leftArm.rotation.set(0.15, 0, 0.12);
    rig.rightArm.rotation.set(0.15, 0, -0.12);
    rig.leftLeg.rotation.set(0.04, 0, 0);
    rig.rightLeg.rotation.set(-0.04, 0, 0);
    rig.pivot.position.y = 0;
    return;
  }

  if (behavior === 'patrol') {
    const cycle = time * 7.2;
    const swing = Math.sin(cycle) * 0.62;
    const bob = Math.abs(Math.sin(cycle)) * 0.05;
    rig.leftLeg.rotation.x = swing;
    rig.rightLeg.rotation.x = -swing;
    rig.leftArm.rotation.x = -swing * 0.75;
    rig.rightArm.rotation.x = swing * 0.75;
    rig.leftArm.rotation.z = 0.18;
    rig.rightArm.rotation.z = -0.18;
    rig.torso.rotation.z = Math.sin(cycle) * 0.04;
    rig.torso.scale.set(1, 1 + breath * 0.5, 1);
    rig.torso.position.y = 0.55;
    rig.pivot.position.y = bob;
    rig.head.rotation.x = -0.05 + breath * 0.4;
    rig.head.rotation.y = Math.sin(time * 0.7) * 0.08;
    return;
  }

  if (behavior === 'look') {
    const look = Math.sin(time * 1.1) * 0.45;
    rig.head.rotation.y = look;
    rig.head.rotation.x = 0.05;
    softIdleLimbs(rig, breath);
    rig.pivot.position.y = breath * 0.3;
    return;
  }

  if (behavior === 'react') {
    const hop = Math.max(0, Math.sin(tapPulse * Math.PI)) * 0.12;
    rig.pivot.position.y = hop;
    softIdleLimbs(rig, breath);
    rig.leftArm.rotation.x = -0.9 * tapPulse;
    rig.rightArm.rotation.x = -0.55 * tapPulse;
    rig.head.rotation.z = Math.sin(tapPulse * Math.PI * 2) * 0.08;
    return;
  }

  // idle
  softIdleLimbs(rig, breath);
  rig.head.rotation.y = Math.sin(time * 0.55) * 0.12;
  // Sleepy: soft head droop instead of lively nod.
  if (expression === 'sleepy') {
    rig.head.rotation.x = 0.12 + Math.sin(time * 0.35) * 0.04;
  } else {
    rig.head.rotation.x = Math.sin(time * 0.4) * 0.05;
  }
  rig.pivot.position.y = breath * 0.35;
}

function softIdleLimbs(rig: ToyRig, breath: number) {
  rig.torso.scale.set(1 + breath * 0.4, 1 + breath, 1 + breath * 0.3);
  rig.torso.position.y = 0.55;
  rig.torso.rotation.z = 0;
  rig.leftArm.rotation.set(0.2 + breath, 0, 0.2);
  rig.rightArm.rotation.set(0.15 + breath * 0.5, 0, -0.18);
  rig.leftLeg.rotation.set(0.06, 0, 0.02);
  rig.rightLeg.rotation.set(-0.04, 0, -0.02);
}

type FaceInput = {
  expression: Character3DExpression;
  blink: number;
  reduceMotion: boolean;
  time: number;
  tapPulse: number;
};

/** Soft brows / mouth / eye aperture — adult calm, not emoji. */
function applyFace(rig: ToyRig, input: FaceInput) {
  const { expression, blink, reduceMotion, time, tapPulse } = input;

  // Base eye aperture by mood (sleepy stays half-lidded even when not blinking).
  let eyeOpen = 1.15;
  if (expression === 'sleepy') eyeOpen = 0.55;
  else if (expression === 'happy' || expression === 'react') eyeOpen = 1.05;

  const lid = eyeOpen * blink;
  rig.leftEyeWhite.scale.set(1, lid, 0.7);
  rig.rightEyeWhite.scale.set(1, lid, 0.7);
  const irisScale = blink < 0.5 ? 0.15 : expression === 'sleepy' ? 0.72 : 1;
  rig.leftIris.scale.setScalar(irisScale);
  rig.rightIris.scale.setScalar(irisScale);

  // Mouth visibility
  const showSmile = expression === 'happy' || expression === 'react';
  const showSleep = expression === 'sleepy';
  rig.mouthSmile.visible = showSmile;
  rig.mouthSoft.visible = !showSmile && !showSleep;
  rig.mouthSleep.visible = showSleep;

  if (showSmile) {
    const boost = expression === 'react' ? 1 + tapPulse * 0.25 : 1.08;
    rig.mouthSmile.scale.set(boost, boost * 0.95, 1);
  }

  // Brows — quiet offsets; Reduce Motion freezes them at rest.
  const browY = 0.1;
  if (reduceMotion) {
    rig.leftBrow.position.y = browY;
    rig.rightBrow.position.y = browY;
    rig.leftBrow.rotation.z = 0.08;
    rig.rightBrow.rotation.z = -0.08;
  } else if (expression === 'sleepy') {
    rig.leftBrow.position.y = browY - 0.02;
    rig.rightBrow.position.y = browY - 0.02;
    rig.leftBrow.rotation.z = 0.18;
    rig.rightBrow.rotation.z = -0.18;
  } else if (expression === 'happy' || expression === 'react') {
    const lift = expression === 'react' ? 0.02 + tapPulse * 0.015 : 0.015;
    rig.leftBrow.position.y = browY + lift;
    rig.rightBrow.position.y = browY + lift;
    rig.leftBrow.rotation.z = -0.06;
    rig.rightBrow.rotation.z = 0.06;
  } else {
    const micro = Math.sin(time * 0.5) * 0.004;
    rig.leftBrow.position.y = browY + micro;
    rig.rightBrow.position.y = browY + micro;
    rig.leftBrow.rotation.z = 0.06;
    rig.rightBrow.rotation.z = -0.06;
  }

  // Cheek blush a bit stronger when happy / react.
  const blushOpacity =
    expression === 'react' ? 0.72 : expression === 'happy' ? 0.62 : expression === 'sleepy' ? 0.4 : 0.55;
  rig.materials.blush.opacity = blushOpacity;
  const cheekScale = expression === 'react' || expression === 'happy' ? 1.08 : 1;
  rig.cheekL.scale.setScalar(cheekScale);
  rig.cheekR.scale.setScalar(cheekScale);
}
