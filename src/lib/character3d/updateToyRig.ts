import type { ToyRig } from '@/lib/character3d/buildToyRig';
import type { Character3DBehavior } from '@/lib/character3d/types';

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
};

/** Drive skeletal-style limb motion for walk / idle / look / react / calm. */
export function updateToyRig(rig: ToyRig, input: ToyAnimInput) {
  const { time, behavior, x, facing, reduceMotion, tapPulse } = input;

  rig.root.position.x = x;
  // Mostly face the 3/4 camera, with a soft lean into the walk direction.
  rig.pivot.rotation.y = facing > 0 ? 0.55 : -0.55;

  const breath = Math.sin(time * 1.4) * 0.018;
  const blinkPhase = time % 3.4;
  const blink = blinkPhase > 3.15 && blinkPhase < 3.28 ? 0.12 : 1;

  rig.leftEyeWhite.scale.y = 1.15 * blink;
  rig.rightEyeWhite.scale.y = 1.15 * blink;
  rig.leftIris.scale.setScalar(blink < 0.5 ? 0.2 : 1);
  rig.rightIris.scale.setScalar(blink < 0.5 ? 0.2 : 1);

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
  rig.head.rotation.x = Math.sin(time * 0.4) * 0.05;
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
