// Rig and voice runtime adapted from the project’s PetOS character prototype.
// PetOS / webgl/performance.ts
import * as T from "../vendor.mjs?v=r13a";

// PetOS / webgl/acting.ts
var readings = {
  "atlas-here": { beats: [
    { at: 0.28, width: 0.19, pitch: 0.08, smile: 0.46 },
    { at: 1.71, width: 0.4, pitch: -0.052, tilt: -0.1, brow: 0.56, ears: 0.43 }
  ] },
  "atlas-fast": { beats: [
    { at: 0.87, width: 0.18, pitch: 0.086, brow: 0.36 },
    { at: 1.84, width: 0.25, pitch: -0.047, tilt: 0.055, ears: 0.36 },
    { at: 2.35, width: 0.29, pitch: 0.065, smile: 0.28 },
    { at: 3.38, width: 0.36, yaw: 0.19, tilt: -0.04, brow: 0.46 }
  ], hand: [2.43, "explain"] },
  "atlas-switch": { beats: [
    { at: 0.27, width: 0.18, pitch: 0.085, smile: 0.58, ears: 0.38 },
    { at: 1.39, width: 0.25, pitch: 0.077, tilt: 0.064 },
    { at: 2.22, width: 0.35, tilt: -0.11, yaw: -0.095, brow: 0.46 },
    { at: 3.52, width: 0.36, pitch: -0.065, tilt: -0.116, brow: 0.6, smile: 0.51 }
  ], hand: [2.78, "listen"] },
  "atlas-start": { beats: [
    { at: 0.23, width: 0.18, pitch: 0.115, smile: 0.42 },
    { at: 1.43, width: 0.39, yaw: 0.17, tilt: -0.04 },
    { at: 2.59, width: 0.33, pitch: -0.045, smile: 0.63, ears: 0.52 }
  ] },
  "atlas-free": { beats: [
    { at: 0.26, width: 0.17, pitch: 0.08, smile: 0.36 },
    { at: 1.28, width: 0.37, pitch: 0.036, yaw: 0.12 },
    { at: 3.29, width: 0.33, pitch: -0.04, tilt: 0.099, brow: 0.61, smile: 0.6 }
  ], hand: [2.57, "explain"] },
  "atlas-short": { beats: [
    { at: 0.71, width: 0.28, pitch: 0.069, brow: 0.48 },
    { at: 2.63, width: 0.32, yaw: 0.2 },
    { at: 3.31, width: 0.43, tilt: -0.082, eyes: 0.28 }
  ] },
  "atlas-river": { beats: [
    { at: 0.73, width: 0.42, yaw: 0.16, smile: 0.4 },
    { at: 1.8, width: 0.48, yaw: 0.29, brow: 0.33 },
    { at: 2.35, width: 0.46, pitch: 0.049, tilt: -0.09, eyes: 0.44 }
  ] },
  "nova-here": { beats: [
    { at: 0.66, width: 0.33, pitch: 0.067, eyes: 0.35 },
    { at: 2.55, width: 0.46, pitch: 0.041, tilt: 0.057 },
    { at: 3.51, width: 0.38, smile: 0.4, brow: 0.29 }
  ], hand: [2.08, "listen"] },
  "nova-car": { beats: [
    { at: 0.63, width: 0.49, tilt: -0.05 },
    { at: 1.55, width: 0.36, yaw: -0.075, eyes: 0.27 },
    { at: 3.35, width: 0.4, pitch: 0.063, brow: 0.41 }
  ], hand: [2.12, "explain"] },
  "nova-tease": { beats: [
    { at: 0.45, width: 0.48, yaw: 0.42, brow: 0.54 },
    { at: 1.43, width: 0.58, yaw: 0.33, tilt: 0.09, eyes: 0.47 },
    { at: 2.62, width: 0.54, yaw: 0.28, smile: 0.69, ears: 0.28 }
  ] },
  "nova-quiet": { beats: [
    { at: 0.39, width: 0.18, pitch: 0.081 },
    { at: 1.31, width: 0.45, pitch: 0.046, eyes: 0.62, tilt: 0.067 },
    { at: 3.41, width: 0.43, smile: 0.62, brow: 0.3 }
  ] },
  "muse-here": { beats: [
    { at: 0.43, width: 0.29, smile: 0.72 },
    { at: 1.65, width: 0.52, yaw: -0.16, tilt: 0.088 },
    { at: 3.31, width: 0.57, yaw: 0.12, tilt: -0.15, brow: 0.6, ears: 0.42 }
  ], hand: [2.44, "explain"] },
  "muse-mood": { beats: [
    { at: 0.65, width: 0.53, pitch: 0.06, eyes: 0.69 },
    { at: 2.25, width: 0.74, yaw: 0.135, tilt: -0.086, eyes: 0.48 },
    { at: 3.53, width: 0.4, smile: 0.67 }
  ] },
  "muse-tired": { beats: [
    { at: 0.74, width: 0.54, pitch: 0.062, tilt: 0.092, eyes: 0.49, ears: -0.28 },
    { at: 1.32, width: 0.53, eyes: 0.38 },
    { at: 2.22, width: 0.39, brow: 0.46, tilt: -0.068 },
    { at: 3.78, width: 0.62, tilt: -0.14, eyes: 0.42, smile: 0.58 }
  ], hand: [2.14, "listen"] },
  "muse-river": { beats: [
    { at: 0.31, width: 0.36, yaw: -0.41, brow: 0.62 },
    { at: 1.66, width: 0.51, pitch: -0.1, tilt: 0.07, ears: 0.57 },
    { at: 2.93, width: 0.73, yaw: 0.18, tilt: -0.093, smile: 0.52 },
    { at: 3.91, width: 0.44, yaw: 0.17, brow: 0.37 }
  ], hand: [1.65, "explain"] },
  "milo-here": { beats: [
    { at: 0.33, width: 0.26, pitch: -0.065, ears: 0.52, smile: 0.67 },
    { at: 1.66, width: 0.62, tilt: -0.108, yaw: 0.17 },
    { at: 2.57, width: 0.36, pitch: 0.064 },
    { at: 3.83, width: 0.43, tilt: 0.17, brow: 0.66 }
  ], hand: [2.51, "listenTogether"] },
  "milo-river": { beats: [
    { at: 0.33, width: 0.29, pitch: -0.105, brow: 0.74, ears: 0.48 },
    { at: 1.73, width: 0.66, yaw: -0.22, eyes: 0.31 },
    { at: 3.3, width: 0.53, yaw: -0.24, tilt: 0.09, pitch: -0.045 },
    { at: 3.97, width: 0.38, tilt: 0.15, brow: 0.83, smile: 0.48 }
  ], hand: [2.42, "explain"] },
  "milo-treat": { beats: [
    { at: 0.41, width: 0.46, yaw: -0.33, tilt: -0.1 },
    { at: 1.09, width: 0.33, eyes: 0.48, smile: 0.52 },
    { at: 2.31, width: 0.56, pitch: -0.11, brow: 0.68 },
    { at: 3.71, width: 0.49, pitch: 0.069, ears: 0.65, smile: 0.71 }
  ], hand: [2.66, "listenTogether"] },
  "milo-tired": { beats: [
    { at: 0.54, width: 0.49, pitch: 0.07, tilt: -0.061 },
    { at: 2.31, width: 0.47, yaw: 0.135, eyes: 0.31 },
    { at: 3.7, width: 0.52, pitch: 0.061, tilt: 0.125, smile: 0.59 }
  ] }
};
function delivery(line, time = 0) {
  const result = { yaw: 0, pitch: 0, tilt: 0, smile: 0, brow: 0, eyes: 0, ears: 0, hand: void 0 };
  if (!line || !readings[line]) return result;
  const { beats, hand } = readings[line];
  if (hand && time >= hand[0]) result.hand = hand[1];
  for (const b of beats) {
    const k = Math.exp(-(((time - b.at) / b.width) ** 2));
    for (const key of ["yaw", "pitch", "tilt", "smile", "brow", "eyes", "ears"]) result[key] += k * (b[key] || 0);
  }
  return result;
}

// PetOS / webgl/performance.ts
var clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
var bell = (n, width) => Math.exp(-((n / width) ** 2));
var lerp = (a, b, k, dt) => T.MathUtils.damp(a, b, k, dt);
var personalities = {
  atlas: { seed: 0.9, roll: -0.048, tempo: 1, lift: 1.1, glance: 0.83 },
  nova: { seed: 4.4, roll: 0.023, tempo: 0.81, lift: 0.59, glance: 0.58 },
  muse: { seed: 7.2, roll: 0.083, tempo: 1.24, lift: 1.05, glance: 0.97 },
  milo: { seed: 2.7, roll: -0.066, tempo: 0.88, lift: 0.96, glance: 1.1 }
};
var dancing = /* @__PURE__ */ new Set(["music", "dance"]);
var Performer = class {
  mixer;
  clips = /* @__PURE__ */ new Map();
  active;
  serial = "";
  changed = 0;
  transition = 0;
  prior = [];
  goals = [];
  blending = false;
  armBones;
  targets = [];
  face = {};
  bones = {};
  joints = {};
  gaze = new T.Vector2();
  follow = new T.Vector2();
  tilt = 0;
  ear = 0;
  earV = 0;
  nextBlink = 1;
  blinkTime = -1;
  nextSaccade = 0;
  flick = new T.Vector2();
  id;
  mood;
  initiated = false;
  followHand = false;
  stepping = 0;
  swaying = 0;
  stepClock = 0;
  lastGesture = -10;
  activeClip = "rest";
  base = new T.Quaternion();
  constructor(id, model, animations) {
    this.id = id;
    this.mood = personalities[id];
    this.nextBlink = 0.94 + this.mood.seed * 0.245;
    this.mixer = new T.AnimationMixer(model);
    model.traverse((o) => {
      if (o instanceof T.Bone) {
        this.bones[o.name] = o;
        this.joints[o.name] = o.rotation.clone();
      }
      if (o instanceof T.Mesh && o.morphTargetDictionary && o.morphTargetInfluences) {
        for (const [key, index] of Object.entries(o.morphTargetDictionary)) {
          this.targets.push({ name: key, values: o.morphTargetInfluences, index });
        }
      }
    });
    this.armBones = Object.values(this.bones).filter((b) => /^(Left|Right)(UpperArm|LowerArm|Hand)$/.test(b.name));
    this.goals = this.armBones.map(() => new T.Quaternion());
    for (const clip of animations) {
      const action = this.mixer.clipAction(clip);
      if (!["rest", "listen"].includes(clip.name)) {
        action.setLoop(T.LoopOnce, 1);
        action.clampWhenFinished = true;
      }
      this.clips.set(clip.name, action);
    }
    model.userData.performer = { channels: this.targets.length, clips: this.clips.size };
  }
  pose(key, x, y, z) {
    const b = this.bones[key], bind = this.joints[key];
    if (b) b.rotation.set(bind.x + x, bind.y + y, bind.z + z, bind.order);
  }
  gesture(key, now, force = false) {
    const next = this.clips.get(key);
    if (!next || this.active === next && !force) return;
    this.lastGesture = now;
    this.prior = this.armBones.map((b) => b.quaternion.clone());
    this.transition = now;
    this.blending = false;
    this.active?.stop();
    this.active = next;
    this.activeClip = key;
    next.reset().play();
    if (key === "rest") next.time = this.mood.seed % 3;
  }
  update(frame) {
    const { time, dt, state, direction: d, selected, peerX } = frame;
    const mood = this.mood;
    const raw = d.speech();
    const speech = raw?.id === this.id ? raw : null;
    const accent = delivery(d.driving ? void 0 : speech?.line, speech?.seconds);
    const user = selected && state === "listen";
    const thinking = selected && state === "think";
    const offDuty = !selected && (Boolean(raw) || state === "social");
    const key = [selected, state, d.serial, d.cue, d.driving].join("/");
    const changed = key !== this.serial;
    if (changed) {
      this.serial = key;
      this.changed = time;
    }
    const age = time - this.changed;
    const dance = dancing.has(state) && !d.driving;
    const run = state === "march" && !d.driving;
    const cue = dance ? "welcome" : selected ? d.cue : offDuty ? "listen" : "rest";
    if (this.clips.size) {
      if (!this.initiated || changed) {
        this.followHand = false;
        const action = offDuty && this.id === "nova" ? "rest" : cue;
        this.gesture(d.driving ? "rest" : action, time, selected && !d.driving);
      }
      if (!this.followHand && accent.hand) {
        this.followHand = true;
        this.gesture(accent.hand, time, true);
      }
      if (this.active?.paused && time - this.lastGesture > 0.48) this.gesture(user ? "listen" : "rest", time);
      if (this.blending) this.armBones.forEach((b, i) => b.quaternion.copy(this.goals[i]));
      this.mixer.update(dt);
      const mix = !this.initiated ? 1 : T.MathUtils.smoothstep(time - this.transition, 0, this.activeClip === "settle" ? 0.16 : 0.27);
      if (!this.initiated) {
        this.initiated = true;
        this.transition = -1;
      }
      this.blending = mix < 1;
      if (this.blending) this.armBones.forEach((b, i) => {
        this.goals[i].copy(b.quaternion);
        this.base.copy(this.prior[i]).slerp(b.quaternion, mix);
        b.quaternion.copy(this.base);
      });
    }
    if (time >= this.nextSaccade) {
      const a = time * 1.74 + mood.seed * 2.12;
      this.flick.set(Math.sin(a) * 0.013, Math.cos(a * 1.72) * 8e-3);
      this.nextSaccade = time + 0.35 + 0.93 * (0.5 + 0.5 * Math.cos(a * 1.55));
    }
    if (time >= this.nextBlink) {
      this.blinkTime = time;
      const t2 = time + mood.seed;
      this.nextBlink = time + 2.25 + 2.82 * (0.5 + 0.5 * Math.sin(t2 * 4.31));
    }
    const elapsed = time - this.blinkTime;
    const blink = elapsed < 0.07 ? T.MathUtils.smoothstep(elapsed, 0, 0.07) : 1 - T.MathUtils.smoothstep(elapsed, 0.08, 0.212);
    const gesture = cue === "indicate" && age < 1.48 && !d.driving;
    const point = gesture ? 1 - T.MathUtils.smoothstep(age, 1.14, 1.48) : 0;
    const t = time * mood.tempo + mood.seed;
    this.swaying = lerp(this.swaying, dance ? 1 : 0, 6, dt);
    this.stepping = lerp(this.stepping, run ? 1 : 0, 7, dt);
    this.stepClock += dt * (7.1 + this.stepping * 3.6);
    const groove = Math.sin(d.beat ?? this.stepClock) * this.swaying;
    const stepLeg = Math.sin(this.stepClock) * this.stepping;
    for (const side of ["Left", "Right"]) {
      const sign = side === "Left" ? 1 : -1;
      const lift = Math.max(0, sign * stepLeg);
      const rock = Math.max(0, sign * groove);
      this.pose(side + "Shoulder", sign * stepLeg * 0.22, groove * 0.06, sign * (rock * 0.17 + lift * 0.085));
      this.pose(side + "UpperLeg", -lift * 0.68 - rock * 0.18, 0, -groove * 0.026);
      this.pose(side + "LowerLeg", lift * 0.86 + rock * 0.2, 0, 0);
      this.pose(side + "Foot", -lift * 0.23, 0, 0);
    }
    this.pose("Spine", 0.01 * Math.sin(t * 1.84), groove * 0.14 + stepLeg * 0.12, 0.078 * groove + 0.035 * stepLeg);
    const drift = 0.045 * Math.sin(0.94 * t) + 0.033 * Math.sin(1.42 * t);
    const receipt = cue === "settle";
    const hear = cue === "listen" || user;
    const feel = hear || cue === "listenTogether";
    const glance = thinking || cue === "consider" && age < 1.48;
    const x = offDuty ? clamp(peerX * 1.15, -0.52, 0.52) : point * 0.32 + (glance ? -0.2 : 0) + accent.yaw * (d.solo ? 0.73 : 1) + (feel ? 0.012 : 0.042) * frame.pointerX + (feel ? 0 : drift * mood.glance);
    const y = (d.solo ? 0 : -0.106) + point * 0.051 - (glance ? 0.13 : 0) + (feel ? -0.024 : 0.015 * Math.sin(t * 0.88)) - frame.pointerY * 0.039;
    this.gaze.x = lerp(this.gaze.x, clamp(x * 0.27 + (d.watch||0)*.093 + this.flick.x, -0.085, 0.085), 43, dt);
    this.gaze.y = lerp(this.gaze.y, clamp(y * 0.32 + this.flick.y, -0.06, 0.06), 40, dt);
    if (age > 0.075 || !gesture && !glance && !offDuty) {
      this.follow.x = lerp(this.follow.x, x, 8.7, dt);
      this.follow.y = lerp(this.follow.y, y, 7.4, dt);
    }
    let stress = speech?.stress ?? 0;
    const joy=clamp(d.joy ?? 0), sing=clamp(d.sing ?? 0)
    const jaw = speech?.power ?? Math.max(sing,joy*.22);
    if (d.driving) stress *= 0.42;
    const nod = (feel ? bell(age - 0.48, 0.16) * 0.057 + bell(age - 2.07, 0.24) * 0.031 : 0) + (offDuty ? bell(t % 4.8 - 2.23, 0.185) * 0.071 : 0) + (cue === "welcome" ? 0.07 * bell(age - 0.41, 0.145) : 0) - (receipt ? 0.067 * bell(age - 0.12, 0.12) : 0) + stress * 0.032 * mood.lift + accent.pitch;
    const roll = (feel ? mood.roll * 1.4 : mood.roll * 0.55) + 0.014 * Math.sin(t * 1.23) + (this.id === "muse" ? 0.028 * Math.sin(1.83 * t) : 0) + (receipt ? 0.045 : 0) + accent.tilt;
    const old = this.tilt;
    this.tilt = lerp(this.tilt, roll, 6, dt);
    const drive = clamp((this.tilt - old) / Math.max(5e-3, dt) * 0.9 + nod * 3.7 + this.follow.x * 0.29, -0.6, 0.8);
    const step = Math.min(dt, 0.045);
    this.earV += ((drive - this.ear) * 143 - this.earV * 12) * step;
    this.ear += this.earV * step;
    const pitch = this.follow.y + 0.014 * Math.sin(t * 1.4) + nod - 0.055 * Math.abs(groove);
    this.pose("Head", pitch, this.follow.x * 0.7 + groove * 0.08, this.tilt + groove * 0.055);
    this.pose("Neck", pitch * 0.21, this.follow.x * 0.23, this.tilt * 0.27);
    this.pose("UpperChest", 0.012 * Math.sin(t * 1.84) + (feel ? 0.024 : 0) + stress * 0.011, this.follow.x * 0.12, this.tilt * 0.12);
    this.pose("Chest", 8e-3 * Math.sin(t * 1.84), 6e-3 * Math.cos(t * 0.91), this.tilt * 0.09);
    for (const name of ["LeftEye", "RightEye"]) this.pose(name, this.gaze.y, this.gaze.x, 0);
    this.pose("Jaw", jaw * 0.069, 0, 0);
    const soft = cue === "listenTogether" || cue === "welcome";
    const wink = this.id === "muse" && cue === "welcome" ? bell(age - 0.79, 0.16) : 0;
    const pop = receipt || cue === "welcome" ? bell(age - 0.16, 0.18) : 0;
    const pulse = selected ? clamp(d.level * 1.9) : 0;
    for (const side of ["L", "R"]) {
      const sign = side === "L" ? 1 : -1;
      const tip = sign * this.ear + 0.068 * Math.sin(t * 2.73 + sign) + 0.2 * pop + accent.ears * 0.68;
      this.face["earLift_" + side] = clamp(0.12 + tip + 0.08 * pulse);
      this.face["earFold_" + side] = clamp(0.12 - tip);
      const smiling = Math.max(side === "L" ? wink : 0,joy*.91);
      this.face["lidClose_" + side] = Math.max(blink,d.eyes||0) * (1 - smiling);
      this.face["lidSmile_" + side] = smiling;
      this.face["lidNarrow_" + side] = (1 - blink) * (1 - smiling) * clamp((glance ? 0.78 : soft ? 0.36 : offDuty ? 0.3 : 0.12) + accent.eyes);
      this.face["lidWide_" + side] = (1 - blink) * clamp(0.6 * pop + 0.33 * pulse+(d.shock||0));
      this.face["browRaise_" + side] = clamp(0.04 + (d.shock||0)*.74 + 0.59 * pop + 0.38 * stress + (side === "L" && feel ? 0.66 : 0) + accent.brow * (side === "R" ? 0.77 : 1));
      this.face["browKnit_" + side] = glance ? 0.72 : offDuty ? 0.27 : 0;
      this.face["cheekPuff_" + side] = 0.15 * jaw + 0.18 * pop;
      this.face["cheekRaise_" + side] = Math.max(joy*.9,soft ? 0.65 : 0.14 + 0.3 * stress);
    }
    this.face.noseTwitch = bell(t % 5.1 - 2.15, 0.1);
    this.face.muzzleRound = speech?.vowel === "O" || speech?.vowel === "U" ? 0.52 * jaw : 0;
    this.face.lipSmile = clamp((soft ? 0.68 : 0.28) + accent.smile+.64*joy) * (1 - .57*jaw);
    this.face.lipPress = glance ? 0.65 : speech?.closure ?? 0;
    this.face.lipDoubt = receipt ? 0.5 : 0;
    for (const name of ["A", "I", "U", "E", "O"]) {
      this.face["viseme_" + name] = speech?.vowel === name ? jaw : (!speech&&name==="A"?jaw:0);
    }
    for (const { name, values, index } of this.targets) {
      const isLip = name.startsWith("viseme_");
      const wanted = this.face[name] ?? 0;
      values[index] = isLip && !speech && !joy && !sing ? 0 : lerp(values[index], wanted, isLip ? 55 : name.startsWith("lid") ? 64 : 14, dt);
    }
  }
  dispose() {
    this.mixer.stopAllAction();
    this.mixer.uncacheRoot(this.mixer.getRoot());
  }
};
export {
  Performer
};
