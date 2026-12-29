import type { Pose } from '../motion.ts';
import { PIVOT_X, PIVOT_Y, type Point } from '../types.ts';

/** 2頭身の人型プロポーション（px）。頭の高さ : 首から足先 ≒ 1 : 1 */
export type BipedProportions = {
  legLength: number;
  torsoLength: number;
  headRadiusY: number;
  shoulderSpread: number;
  hipSpread: number;
  upperArm: number;
  foreArm: number;
};

export const CHIBI: BipedProportions = {
  legLength: 13,
  torsoLength: 13,
  headRadiusY: 14,
  shoulderSpread: 5,
  hipSpread: 3,
  upperArm: 6,
  foreArm: 6,
};

export type Limb = { root: Point; mid: Point; end: Point };

export type BipedJoints = {
  /** 接地基準（全身移動を反映） */
  root: Point;
  pelvis: Point;
  chest: Point;
  head: Point;
  armN: Limb;
  armF: Limb;
  legN: Limb;
  legF: Limb;
};

const RAD = Math.PI / 180;

function arm(shoulder: Point, a: number, b: number, p: BipedProportions): Limb {
  const mid = {
    x: shoulder.x + Math.sin(a * RAD) * p.upperArm,
    y: shoulder.y + Math.cos(a * RAD) * p.upperArm,
  };
  const end = {
    x: mid.x + Math.sin((a + b) * RAD) * p.foreArm,
    y: mid.y + Math.cos((a + b) * RAD) * p.foreArm,
  };
  return { root: shoulder, mid, end };
}

/** 2ボーンIK。膝は必ず前（+x）へ曲げる。 */
function leg(hip: Point, foot: Point, length: number): Limb {
  const half = length / 2 + 0.6;
  const dx = foot.x - hip.x, dy = foot.y - hip.y;
  const dist = Math.max(0.01, Math.hypot(dx, dy));
  const bend = Math.sqrt(Math.max(0, half * half - (dist / 2) ** 2));
  return {
    root: hip,
    mid: { x: hip.x + dx / 2 + (dy / dist) * bend, y: hip.y + dy / 2 - (dx / dist) * bend },
    end: foot,
  };
}

export function solveBiped(pose: Pose, p: BipedProportions = CHIBI): BipedJoints {
  const root = { x: PIVOT_X + Math.round(pose.x), y: PIVOT_Y + Math.round(pose.y) };
  const pelvis = { x: root.x + Math.round(pose.lean * 0.1), y: root.y - p.legLength + Math.round(pose.crouch) };
  const chest = { x: root.x + Math.round(pose.lean * 0.55), y: pelvis.y - p.torsoLength + Math.round(pose.crouch * 0.25) };
  const head = {
    x: root.x + Math.round(pose.lean + pose.headX),
    y: chest.y - p.headRadiusY - 1 + Math.round(pose.headY),
  };
  return {
    root, pelvis, chest, head,
    armN: arm({ x: chest.x - p.shoulderSpread + 1, y: chest.y + 4 }, pose.aN, pose.bN, p),
    armF: arm({ x: chest.x + p.shoulderSpread, y: chest.y + 4 }, pose.aF, pose.bF, p),
    legN: leg(
      { x: pelvis.x - p.hipSpread, y: pelvis.y },
      { x: root.x - p.hipSpread + Math.round(pose.fNx), y: root.y - 3 - Math.round(pose.fNy) }, p.legLength),
    legF: leg(
      { x: pelvis.x + p.hipSpread, y: pelvis.y },
      { x: root.x + p.hipSpread + Math.round(pose.fFx), y: root.y - 3 - Math.round(pose.fFy) }, p.legLength),
  };
}

/** 人型共通: 足の持ち上げ量が0なら接地とみなす。 */
export function bipedContacts(pose: Pose) {
  if (Math.round(pose.y) !== 0) return [];
  const j = solveBiped(pose);
  const out: { part: string; x: number; y: number }[] = [];
  if (Math.round(pose.fNy) <= 0) out.push({ part: 'near', x: j.legN.end.x, y: j.legN.end.y + 3 });
  if (Math.round(pose.fFy) <= 0) out.push({ part: 'far', x: j.legF.end.x, y: j.legF.end.y + 3 });
  return out;
}
