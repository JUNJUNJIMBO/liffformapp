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
  leftBrow: THREE.Mesh;
  rightBrow: THREE.Mesh;
  mouthSmile: THREE.Mesh;
  mouthSoft: THREE.Mesh;
  mouthSleep: THREE.Mesh;
  cheekL: THREE.Mesh;
  cheekR: THREE.Mesh;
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
    shoe: THREE.MeshStandardMaterial;
    shoeSole: THREE.MeshStandardMaterial;
  };
  outfitLayers: {
    hoodie: THREE.Group;
    tee: THREE.Group;
    formal: THREE.Group;
    pj: THREE.Group;
    sport: THREE.Group;
    star: THREE.Group;
    midnight: THREE.Group;
    /** Sleeve meshes parented to arms — toggled as a set. */
    sleeveParts: THREE.Object3D[];
  };
  accessoryCap: THREE.Mesh;
  accessoryGlasses: THREE.Group;
  accessoryHeadphones: THREE.Group;
  accessoryScarf: THREE.Mesh;
  accessoryWatch: THREE.Group;
  accessoryBadge: THREE.Mesh;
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

function softCapsule(radius: number, length: number, material: THREE.Material) {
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

function setOutfitVisible(layers: ToyRig['outfitLayers'], outfitId: string | null | undefined) {
  const id = outfitId ?? 'outfit-hoodie';
  layers.hoodie.visible = id === 'outfit-hoodie';
  layers.tee.visible = id === 'outfit-tee';
  layers.formal.visible = id === 'outfit-formal';
  layers.pj.visible = id === 'outfit-pj';
  layers.sport.visible = id === 'outfit-sport';
  layers.star.visible = id === 'outfit-star';
  layers.midnight.visible = id === 'outfit-midnight';
  // Long sleeves for hoodie / formal / midnight / star / pj; short for tee / sport.
  const longSleeve =
    id === 'outfit-hoodie' ||
    id === 'outfit-formal' ||
    id === 'outfit-midnight' ||
    id === 'outfit-star' ||
    id === 'outfit-pj';
  for (const part of layers.sleeveParts) part.visible = longSleeve;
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
    shoe: mat('#3A3D42', { roughness: 0.55 }),
    shoeSole: mat('#2A2C2A', { roughness: 0.8 }),
  };

  const root = new THREE.Group();
  const pivot = new THREE.Group();
  root.add(pivot);

  const torso = new THREE.Group();
  torso.position.y = 0.55;
  pivot.add(torso);

  // Soft rounded body (creature-toy torso).
  const bodyMesh = softSphere(0.3, materials.cloth, 24, 18);
  bodyMesh.scale.set(1.12, 1.22, 0.95);
  torso.add(bodyMesh);

  const belly = softSphere(0.14, materials.cloth, 14, 12);
  belly.position.set(0, -0.06, 0.16);
  belly.scale.set(1.1, 0.85, 0.7);
  torso.add(belly);

  // —— Outfit detail layers (toggled by outfitId) ——
  const hoodie = new THREE.Group();
  const hood = softSphere(0.22, materials.clothDeep, 16, 12);
  hood.position.set(0, 0.26, -0.14);
  hood.scale.set(1.2, 0.78, 0.95);
  const pocket = softSphere(0.125, materials.clothDeep, 12, 10);
  pocket.position.set(0, -0.1, 0.26);
  pocket.scale.set(1.7, 0.78, 0.55);
  const pocketSeam = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.01, 0.02),
    materials.clothDeep,
  );
  pocketSeam.position.set(0, -0.04, 0.3);
  const hoodDrawL = softSphere(0.022, materials.clothDeep, 8, 6);
  hoodDrawL.position.set(-0.07, 0.2, 0.2);
  const hoodDrawR = softSphere(0.022, materials.clothDeep, 8, 6);
  hoodDrawR.position.set(0.07, 0.2, 0.2);
  hoodie.add(hood, pocket, pocketSeam, hoodDrawL, hoodDrawR);
  hoodie.visible = false;
  torso.add(hoodie);

  const tee = new THREE.Group();
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.09, 0.018, 8, 20),
    materials.clothDeep,
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.26, 0.04);
  const hem = softSphere(0.12, materials.clothDeep, 12, 8);
  hem.position.set(0, -0.22, 0.02);
  hem.scale.set(1.6, 0.25, 1.1);
  // Short sleeve caps (parented later onto arms via tee group marker + clone positions).
  const shortL = softSphere(0.09, materials.cloth, 12, 10);
  shortL.position.set(-0.28, 0.02, 0);
  shortL.scale.set(0.85, 0.55, 0.9);
  const shortR = softSphere(0.09, materials.cloth, 12, 10);
  shortR.position.set(0.28, 0.02, 0);
  shortR.scale.set(0.85, 0.55, 0.9);
  tee.add(collar, hem, shortL, shortR);
  tee.visible = false;
  torso.add(tee);

  const formal = new THREE.Group();
  const lapelL = softSphere(0.1, materials.clothDeep, 12, 10);
  lapelL.position.set(-0.1, 0.1, 0.2);
  lapelL.scale.set(0.55, 1.2, 0.35);
  const lapelR = softSphere(0.1, materials.clothDeep, 12, 10);
  lapelR.position.set(0.1, 0.1, 0.2);
  lapelR.scale.set(0.55, 1.2, 0.35);
  const formalCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.08, 0.014, 8, 16),
    materials.clothDeep,
  );
  formalCollar.rotation.x = Math.PI / 2;
  formalCollar.position.set(0, 0.28, 0.05);
  formal.add(lapelL, lapelR, formalCollar);
  formal.visible = false;
  torso.add(formal);

  const pj = new THREE.Group();
  const pjPiping = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.012, 8, 24),
    materials.clothDeep,
  );
  pjPiping.rotation.x = Math.PI / 2;
  pjPiping.position.y = 0.02;
  const pjPocket = softSphere(0.07, materials.clothDeep, 10, 8);
  pjPocket.position.set(0.1, -0.05, 0.22);
  pjPocket.scale.set(0.9, 0.7, 0.4);
  pj.add(pjPiping, pjPocket);
  pj.visible = false;
  torso.add(pj);

  const sport = new THREE.Group();
  const stripeL = softSphere(0.06, materials.clothDeep, 10, 8);
  stripeL.position.set(-0.22, 0.02, 0.05);
  stripeL.scale.set(0.35, 1.8, 0.5);
  const stripeR = softSphere(0.06, materials.clothDeep, 10, 8);
  stripeR.position.set(0.22, 0.02, 0.05);
  stripeR.scale.set(0.35, 1.8, 0.5);
  sport.add(stripeL, stripeR);
  sport.visible = false;
  torso.add(sport);

  const star = new THREE.Group();
  const jacketShell = softSphere(0.32, materials.clothDeep, 18, 14);
  jacketShell.scale.set(1.15, 1.15, 0.92);
  jacketShell.position.y = 0.02;
  const starGlow = mat(colors.glow ?? '#C5D0BE', { roughness: 0.55 });
  const starBadge = softSphere(0.04, starGlow, 8, 6);
  starBadge.position.set(0.14, 0.08, 0.28);
  star.add(jacketShell, starBadge);
  star.visible = false;
  torso.add(star);

  const midnight = new THREE.Group();
  const midShell = softSphere(0.31, materials.clothDeep, 18, 14);
  midShell.scale.set(1.12, 1.18, 0.9);
  const midHem = softSphere(0.14, materials.ink, 12, 8);
  midHem.position.set(0, -0.24, 0.02);
  midHem.scale.set(1.5, 0.28, 1.05);
  midnight.add(midShell, midHem);
  midnight.visible = false;
  torso.add(midnight);

  // Arms — pivots at shoulders (hands / lower arms stay skin; sleeves parented for walk swing).
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.3, 0.08, 0);
  const leftArmMesh = softCapsule(0.065, 0.4, materials.skin);
  leftArmMesh.position.y = -0.18;
  leftArm.add(leftArmMesh);
  torso.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.3, 0.08, 0);
  const rightArmMesh = softCapsule(0.065, 0.4, materials.skin);
  rightArmMesh.position.y = -0.18;
  rightArm.add(rightArmMesh);
  torso.add(rightArm);

  // Long sleeves ride on arm pivots so they swing with the walk cycle.
  const sleeveL = softCapsule(0.075, 0.34, materials.cloth);
  sleeveL.position.y = -0.12;
  sleeveL.visible = false;
  const cuffL = softSphere(0.078, materials.clothDeep, 10, 8);
  cuffL.position.y = -0.26;
  cuffL.scale.set(1.05, 0.55, 1.05);
  cuffL.visible = false;
  const sleeveR = softCapsule(0.075, 0.34, materials.cloth);
  sleeveR.position.y = -0.12;
  sleeveR.visible = false;
  const cuffR = softSphere(0.078, materials.clothDeep, 10, 8);
  cuffR.position.y = -0.26;
  cuffR.scale.set(1.05, 0.55, 1.05);
  cuffR.visible = false;
  leftArm.add(sleeveL, cuffL);
  rightArm.add(sleeveR, cuffR);
  const sleeveParts: THREE.Object3D[] = [sleeveL, cuffL, sleeveR, cuffR];

  const outfitLayers = { hoodie, tee, formal, pj, sport, star, midnight, sleeveParts };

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

  // Eyes with soft white + iris + tiny highlight (sized for Home room readability).
  const leftEyeWhite = softSphere(0.055, materials.eyeWhite, 12, 10);
  leftEyeWhite.position.set(-0.075, 0.025, 0.185);
  leftEyeWhite.scale.set(1, 1.2, 0.75);
  head.add(leftEyeWhite);
  const rightEyeWhite = softSphere(0.055, materials.eyeWhite, 12, 10);
  rightEyeWhite.position.set(0.075, 0.025, 0.185);
  rightEyeWhite.scale.set(1, 1.2, 0.75);
  head.add(rightEyeWhite);

  const leftIris = softSphere(0.03, materials.ink, 10, 8);
  leftIris.position.set(-0.075, 0.025, 0.225);
  head.add(leftIris);
  const rightIris = softSphere(0.03, materials.ink, 10, 8);
  rightIris.position.set(0.075, 0.025, 0.225);
  head.add(rightIris);

  const highlightMat = mat('#FFFCF8', { roughness: 0.2, metalness: 0.05 });
  const hlL = softSphere(0.01, highlightMat, 6, 5);
  hlL.position.set(-0.065, 0.038, 0.25);
  head.add(hlL);
  const hlR = softSphere(0.01, highlightMat, 6, 5);
  hlR.position.set(0.085, 0.038, 0.25);
  head.add(hlR);

  // Soft brows (ink tone for contrast against hair at Home scale).
  const leftBrow = softSphere(0.036, materials.ink, 10, 8);
  leftBrow.position.set(-0.075, 0.1, 0.2);
  leftBrow.scale.set(1.55, 0.32, 0.5);
  head.add(leftBrow);
  const rightBrow = softSphere(0.036, materials.ink, 10, 8);
  rightBrow.position.set(0.075, 0.1, 0.2);
  rightBrow.scale.set(1.55, 0.32, 0.5);
  head.add(rightBrow);

  // Mouth shapes — only one visible at a time via expression.
  const mouthMat = mat(colors.blush, { roughness: 0.55, transparent: true, opacity: 0.9 });
  const mouthSmile = new THREE.Mesh(
    new THREE.TorusGeometry(0.058, 0.01, 8, 18, Math.PI * 0.95),
    mouthMat,
  );
  mouthSmile.position.set(0, -0.09, 0.2);
  mouthSmile.rotation.x = Math.PI;
  mouthSmile.rotation.z = Math.PI;
  head.add(mouthSmile);

  const mouthSoft = new THREE.Mesh(
    new THREE.TorusGeometry(0.045, 0.008, 8, 16, Math.PI * 0.75),
    mouthMat,
  );
  mouthSoft.position.set(0, -0.088, 0.2);
  mouthSoft.rotation.x = Math.PI;
  mouthSoft.rotation.z = Math.PI;
  mouthSoft.visible = false;
  head.add(mouthSoft);

  const mouthSleep = new THREE.Mesh(
    new THREE.BoxGeometry(0.07, 0.01, 0.014),
    mouthMat,
  );
  mouthSleep.position.set(0, -0.09, 0.205);
  mouthSleep.visible = false;
  head.add(mouthSleep);

  // Legs — pivots at hips.
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.1, 0.28, 0);
  const leftThigh = softCapsule(0.08, 0.36, materials.clothDeep);
  leftThigh.position.y = -0.14;
  leftLeg.add(leftThigh);
  const leftShoe = softSphere(0.078, materials.shoe, 12, 10);
  leftShoe.position.set(0, -0.34, 0.03);
  leftShoe.scale.set(1.2, 0.55, 1.4);
  leftLeg.add(leftShoe);
  const leftSole = softSphere(0.07, materials.shoeSole, 10, 8);
  leftSole.position.set(0, -0.365, 0.03);
  leftSole.scale.set(1.15, 0.28, 1.35);
  leftLeg.add(leftSole);
  pivot.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.1, 0.28, 0);
  const rightThigh = softCapsule(0.08, 0.36, materials.clothDeep);
  rightThigh.position.y = -0.14;
  rightLeg.add(rightThigh);
  const rightShoe = softSphere(0.078, materials.shoe, 12, 10);
  rightShoe.position.set(0, -0.34, 0.03);
  rightShoe.scale.set(1.2, 0.55, 1.4);
  rightLeg.add(rightShoe);
  const rightSole = softSphere(0.07, materials.shoeSole, 10, 8);
  rightSole.position.set(0, -0.365, 0.03);
  rightSole.scale.set(1.15, 0.28, 1.35);
  rightLeg.add(rightSole);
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
    new THREE.TorusGeometry(0.22, 0.022, 8, 24, Math.PI),
    materials.accessoryAccent,
  );
  band.rotation.z = Math.PI / 2;
  band.rotation.y = Math.PI / 2;
  band.position.y = 0.08;
  const cupL = softSphere(0.085, materials.accessory, 12, 10);
  cupL.position.set(-0.24, 0.0, 0.02);
  cupL.scale.set(0.75, 1.15, 1.05);
  const cupR = softSphere(0.085, materials.accessory, 12, 10);
  cupR.position.set(0.24, 0.0, 0.02);
  cupR.scale.set(0.75, 1.15, 1.05);
  // Soft ear-pad pads for more headphone read.
  const padL = softSphere(0.055, materials.accessoryAccent, 10, 8);
  padL.position.set(-0.22, 0, 0.04);
  padL.scale.set(0.55, 0.95, 0.75);
  const padR = softSphere(0.055, materials.accessoryAccent, 10, 8);
  padR.position.set(0.22, 0, 0.04);
  padR.scale.set(0.55, 0.95, 0.75);
  accessoryHeadphones.add(band, cupL, cupR, padL, padR);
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

  const accessoryWatch = new THREE.Group();
  const watchBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.055, 0.012, 8, 16),
    materials.accessoryAccent,
  );
  watchBand.rotation.x = Math.PI / 2;
  const watchFace = softSphere(0.028, materials.accessory, 10, 8);
  watchFace.position.set(0, 0, 0.04);
  watchFace.scale.set(1, 1, 0.45);
  accessoryWatch.add(watchBand, watchFace);
  accessoryWatch.position.set(0, -0.28, 0.02);
  accessoryWatch.visible = false;
  leftArm.add(accessoryWatch);

  const accessoryBadge = softSphere(0.045, materials.accessory, 10, 8);
  accessoryBadge.position.set(0.14, 0.05, 0.28);
  accessoryBadge.scale.set(1, 1.1, 0.4);
  accessoryBadge.visible = false;
  torso.add(accessoryBadge);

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

  const rig: ToyRig = {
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
    leftBrow,
    rightBrow,
    mouthSmile,
    mouthSoft,
    mouthSleep,
    cheekL,
    cheekR,
    materials,
    outfitLayers,
    accessoryCap,
    accessoryGlasses,
    accessoryHeadphones,
    accessoryScarf,
    accessoryWatch,
    accessoryBadge,
  };

  applyToyColors(rig, colors);
  return rig;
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

  // Shoes tint slightly with outfit depth (sport lighter, midnight darker).
  const outfitId = colors.outfitId ?? 'outfit-hoodie';
  if (outfitId === 'outfit-sport') {
    rig.materials.shoe.color.set('#E8E4DC');
    rig.materials.shoeSole.color.set(colors.clothDeep);
  } else if (outfitId === 'outfit-midnight') {
    rig.materials.shoe.color.set('#1E2024');
    rig.materials.shoeSole.color.set('#0E1012');
  } else if (outfitId === 'outfit-pj') {
    rig.materials.shoe.color.set('#D8CCD8');
    rig.materials.shoeSole.color.set(colors.clothDeep);
  } else {
    rig.materials.shoe.color.set('#3A3D42');
    rig.materials.shoeSole.color.set('#2A2C2A');
  }

  setOutfitVisible(rig.outfitLayers, outfitId);

  const id = colors.accessoryId ?? null;
  rig.accessoryCap.visible = id === 'acc-cap';
  rig.accessoryGlasses.visible = id === 'acc-glasses';
  rig.accessoryHeadphones.visible = id === 'acc-headphones';
  rig.accessoryScarf.visible = id === 'acc-scarf';
  rig.accessoryWatch.visible = id === 'acc-watch';
  rig.accessoryBadge.visible = id === 'acc-badge';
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
