import * as THREE from 'three';

import type { Character3DColors } from '@/lib/character3d/types';

export type ToyRig = {
  root: THREE.Group;
  pivot: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftEyeWhite: THREE.Mesh;
  rightEyeWhite: THREE.Mesh;
  leftIris: THREE.Mesh;
  rightIris: THREE.Mesh;
  materials: {
    skin: THREE.MeshStandardMaterial;
    cloth: THREE.MeshStandardMaterial;
    clothDeep: THREE.MeshStandardMaterial;
    hair: THREE.MeshStandardMaterial;
    blush: THREE.MeshStandardMaterial;
    ink: THREE.MeshStandardMaterial;
    eyeWhite: THREE.MeshStandardMaterial;
    accessory: THREE.MeshStandardMaterial;
    accessoryAccent: THREE.MeshStandardMaterial;
  };
  accessoryCap: THREE.Mesh;
  accessoryGlasses: THREE.Group;
  accessoryHeadphones: THREE.Group;
  accessoryScarf: THREE.Mesh;
};

function mat(color: string, opts?: Partial<THREE.MeshStandardMaterialParameters>) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.72,
    metalness: 0.04,
    ...opts,
  });
}

function softSphere(
  radius: number,
  material: THREE.Material,
  widthSeg = 20,
  heightSeg = 16,
) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, widthSeg, heightSeg), material);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}

function softCapsule(
  radius: number,
  length: number,
  material: THREE.Material,
) {
  // Cylinder + hemisphere ends — designer-toy limb without CapsuleGeometry edge cases.
  const group = new THREE.Group();
  const cyl = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, Math.max(0.01, length - radius * 2), 14),
    material,
  );
  const top = softSphere(radius, material, 12, 10);
  const bottom = softSphere(radius, material, 12, 10);
  top.position.y = (length - radius * 2) / 2;
  bottom.position.y = -(length - radius * 2) / 2;
  group.add(cyl, top, bottom);
  return group;
}

/** Procedural gender-neutral designer-toy / creature-human hybrid (no GLTF). */
export function buildToyRig(colors: Character3DColors): ToyRig {
  const materials = {
    skin: mat(colors.skin),
    cloth: mat(colors.cloth),
    clothDeep: mat(colors.clothDeep),
    hair: mat(colors.hair),
    blush: mat(colors.blush, { transparent: true, opacity: 0.55, roughness: 0.85 }),
    ink: mat(colors.ink, { roughness: 0.45 }),
    eyeWhite: mat('#FFF8F2', { roughness: 0.35 }),
    accessory: mat(colors.accessory ?? '#3A3A3A'),
    accessoryAccent: mat(colors.accessoryAccent ?? '#2A2A2A'),
  };

  const root = new THREE.Group();
  const pivot = new THREE.Group();
  root.add(pivot);

  const torso = new THREE.Group();
  torso.position.y = 0.55;
  pivot.add(torso);

  // Soft rounded body (creature-toy torso / hoodie volume).
  const bodyMesh = softSphere(0.3, materials.cloth, 24, 18);
  bodyMesh.scale.set(1.12, 1.22, 0.95);
  torso.add(bodyMesh);

  const belly = softSphere(0.14, materials.cloth, 14, 12);
  belly.position.set(0, -0.06, 0.16);
  belly.scale.set(1.1, 0.85, 0.7);
  (belly.material as THREE.MeshStandardMaterial).color.offsetHSL(0, 0, 0.06);
  torso.add(belly);

  // Arms — pivots at shoulders.
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.3, 0.08, 0);
  const leftArmMesh = softCapsule(0.07, 0.42, materials.skin);
  leftArmMesh.position.y = -0.18;
  leftArm.add(leftArmMesh);
  torso.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.3, 0.08, 0);
  const rightArmMesh = softCapsule(0.07, 0.42, materials.skin);
  rightArmMesh.position.y = -0.18;
  rightArm.add(rightArmMesh);
  torso.add(rightArm);

  // Head group
  const head = new THREE.Group();
  head.position.y = 0.42;
  torso.add(head);

  const skull = softSphere(0.22, materials.skin, 24, 18);
  skull.scale.set(1.02, 1.08, 0.98);
  head.add(skull);

  const hairCap = softSphere(0.23, materials.hair, 20, 14);
  hairCap.position.y = 0.06;
  hairCap.scale.set(1.05, 0.72, 1.02);
  head.add(hairCap);

  // Soft creature ears (designer-toy, not human).
  const earL = softSphere(0.07, materials.skin, 12, 10);
  earL.position.set(-0.2, 0.04, 0);
  earL.scale.set(0.7, 1.1, 0.65);
  head.add(earL);
  const earR = softSphere(0.07, materials.skin, 12, 10);
  earR.position.set(0.2, 0.04, 0);
  earR.scale.set(0.7, 1.1, 0.65);
  head.add(earR);

  const cheekL = softSphere(0.045, materials.blush, 10, 8);
  cheekL.position.set(-0.12, -0.04, 0.16);
  head.add(cheekL);
  const cheekR = softSphere(0.045, materials.blush, 10, 8);
  cheekR.position.set(0.12, -0.04, 0.16);
  head.add(cheekR);

  const leftEyeWhite = softSphere(0.045, materials.eyeWhite, 12, 10);
  leftEyeWhite.position.set(-0.07, 0.02, 0.18);
  leftEyeWhite.scale.set(1, 1.15, 0.7);
  head.add(leftEyeWhite);
  const rightEyeWhite = softSphere(0.045, materials.eyeWhite, 12, 10);
  rightEyeWhite.position.set(0.07, 0.02, 0.18);
  rightEyeWhite.scale.set(1, 1.15, 0.7);
  head.add(rightEyeWhite);

  const leftIris = softSphere(0.024, materials.ink, 10, 8);
  leftIris.position.set(-0.07, 0.02, 0.21);
  head.add(leftIris);
  const rightIris = softSphere(0.024, materials.ink, 10, 8);
  rightIris.position.set(0.07, 0.02, 0.21);
  head.add(rightIris);

  // Soft smile (torus arc).
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.05, 0.008, 8, 16, Math.PI),
    materials.blush,
  );
  smile.position.set(0, -0.08, 0.19);
  smile.rotation.x = Math.PI;
  smile.rotation.z = Math.PI;
  head.add(smile);

  // Legs — pivots at hips.
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.1, 0.28, 0);
  const leftThigh = softCapsule(0.08, 0.36, materials.clothDeep);
  leftThigh.position.y = -0.14;
  leftLeg.add(leftThigh);
  const leftShoe = softSphere(0.075, materials.ink, 12, 10);
  leftShoe.position.set(0, -0.34, 0.02);
  leftShoe.scale.set(1.15, 0.55, 1.35);
  leftLeg.add(leftShoe);
  pivot.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.1, 0.28, 0);
  const rightThigh = softCapsule(0.08, 0.36, materials.clothDeep);
  rightThigh.position.y = -0.14;
  rightLeg.add(rightThigh);
  const rightShoe = softSphere(0.075, materials.ink, 12, 10);
  rightShoe.position.set(0, -0.34, 0.02);
  rightShoe.scale.set(1.15, 0.55, 1.35);
  rightLeg.add(rightShoe);
  pivot.add(rightLeg);

  // Accessories (toggled by applyColors).
  const accessoryCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.26, 0.1, 20),
    materials.accessory,
  );
  accessoryCap.position.set(0, 0.22, 0);
  accessoryCap.visible = false;
  head.add(accessoryCap);

  const accessoryGlasses = new THREE.Group();
  const lensGeo = new THREE.TorusGeometry(0.05, 0.008, 8, 20);
  const lensL = new THREE.Mesh(lensGeo, materials.accessoryAccent);
  lensL.position.set(-0.07, 0.02, 0.2);
  const lensR = new THREE.Mesh(lensGeo, materials.accessoryAccent);
  lensR.position.set(0.07, 0.02, 0.2);
  const bridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.01, 0.01),
    materials.accessoryAccent,
  );
  bridge.position.set(0, 0.02, 0.2);
  accessoryGlasses.add(lensL, lensR, bridge);
  accessoryGlasses.visible = false;
  head.add(accessoryGlasses);

  const accessoryHeadphones = new THREE.Group();
  const band = new THREE.Mesh(
    new THREE.TorusGeometry(0.2, 0.018, 8, 24, Math.PI),
    materials.accessoryAccent,
  );
  band.rotation.z = Math.PI / 2;
  band.rotation.y = Math.PI / 2;
  band.position.y = 0.05;
  const cupL = softSphere(0.07, materials.accessory, 12, 10);
  cupL.position.set(-0.22, 0.0, 0);
  cupL.scale.set(0.7, 1, 1);
  const cupR = softSphere(0.07, materials.accessory, 12, 10);
  cupR.position.set(0.22, 0.0, 0);
  cupR.scale.set(0.7, 1, 1);
  accessoryHeadphones.add(band, cupL, cupR);
  accessoryHeadphones.visible = false;
  head.add(accessoryHeadphones);

  const accessoryScarf = new THREE.Mesh(
    new THREE.TorusGeometry(0.16, 0.035, 10, 20),
    materials.accessory,
  );
  accessoryScarf.rotation.x = Math.PI / 2;
  accessoryScarf.position.y = 0.22;
  accessoryScarf.visible = false;
  torso.add(accessoryScarf);

  // Soft ground shadow disc (parented to root so it follows walk).
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.28, 24),
    new THREE.MeshBasicMaterial({
      color: '#292B29',
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.01;
  root.add(shadow);

  applyToyColors(
    {
      root,
      pivot,
      torso,
      head,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      leftEyeWhite,
      rightEyeWhite,
      leftIris,
      rightIris,
      materials,
      accessoryCap,
      accessoryGlasses,
      accessoryHeadphones,
      accessoryScarf,
    },
    colors,
  );

  return {
    root,
    pivot,
    torso,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    leftEyeWhite,
    rightEyeWhite,
    leftIris,
    rightIris,
    materials,
    accessoryCap,
    accessoryGlasses,
    accessoryHeadphones,
    accessoryScarf,
  };
}

export function applyToyColors(rig: ToyRig, colors: Character3DColors) {
  rig.materials.skin.color.set(colors.skin);
  rig.materials.cloth.color.set(colors.cloth);
  rig.materials.clothDeep.color.set(colors.clothDeep);
  rig.materials.hair.color.set(colors.hair);
  rig.materials.blush.color.set(colors.blush);
  rig.materials.ink.color.set(colors.ink);
  if (colors.accessory) rig.materials.accessory.color.set(colors.accessory);
  if (colors.accessoryAccent) rig.materials.accessoryAccent.color.set(colors.accessoryAccent);

  const id = colors.accessoryId ?? null;
  rig.accessoryCap.visible = id === 'acc-cap';
  rig.accessoryGlasses.visible = id === 'acc-glasses';
  rig.accessoryHeadphones.visible = id === 'acc-headphones';
  rig.accessoryScarf.visible = id === 'acc-scarf';
}

export function disposeToyRig(rig: ToyRig) {
  rig.root.traverse((obj: THREE.Object3D) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry?.dispose();
      const m = obj.material;
      if (Array.isArray(m)) m.forEach((x: THREE.Material) => x.dispose());
      else m?.dispose();
    }
  });
}
