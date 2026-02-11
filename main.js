import { GameEngine } from "./game/engine.js";

const IMAGE_FILES = [
  "bg_lawn",
  "plant_peashooter",
  "plant_repeater",
  "plant_wallnut",
  "plant_sunflower",
  "plant_frost",
  "zombie_basic",
  "zombie_runner",
  "zombie_brute",
  "zombie_shield",
  "proj_pea",
  "proj_frost",
  "sun_orb"
];

async function loadImage(name) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = `assets/images/${name}.svg`;
    img.onload = () => resolve([name, img]);
    img.onerror = reject;
  });
}

class SynthSound {
  constructor(ctx, options) {
    this.ctx = ctx;
    this.options = options;
    this.volume = options.volume ?? 0.25;
    this.loop = false;
    this.currentTime = 0;
    this.running = false;
    this.loopTimer = null;
  }

  ensureContext() {
    if (this.ctx.state === "suspended") this.ctx.resume();
  }

  blip({ freq = 440, duration = 0.08, type = "sine", gain = 0.2, when = 0 }) {
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    const t0 = this.ctx.currentTime + when;
    const t1 = t0 + duration;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(gain * this.volume, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t1);
    osc.connect(amp);
    amp.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t1);
  }

  play() {
    this.ensureContext();

    if (this.options.kind === "bgm") {
      if (this.running) return;
      this.running = true;
      const pattern = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63];
      const tick = () => {
        pattern.forEach((note, i) => {
          this.blip({ freq: note, duration: 0.35, gain: 0.11, when: i * 0.28, type: "triangle" });
          this.blip({ freq: note * 2, duration: 0.2, gain: 0.04, when: i * 0.28, type: "sine" });
        });
      };
      tick();
      if (this.loop) this.loopTimer = setInterval(tick, 1700);
      return;
    }

    if (this.options.kind === "shoot") this.blip({ freq: 560, duration: 0.08, gain: 0.24, type: "sine" });
    if (this.options.kind === "hit") this.blip({ freq: 185, duration: 0.1, gain: 0.2, type: "square" });
    if (this.options.kind === "die") {
      this.blip({ freq: 210, duration: 0.12, gain: 0.2, type: "sawtooth" });
      this.blip({ freq: 120, duration: 0.22, gain: 0.14, when: 0.1, type: "triangle" });
    }
    if (this.options.kind === "ui") this.blip({ freq: 900, duration: 0.05, gain: 0.16, type: "square" });
    if (this.options.kind === "sun") {
      this.blip({ freq: 740, duration: 0.08, gain: 0.2, type: "sine" });
      this.blip({ freq: 980, duration: 0.08, gain: 0.12, when: 0.05, type: "sine" });
    }
  }
}

function createSoundBank() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  return {
    bgm: new SynthSound(ctx, { kind: "bgm", volume: 0.18 }),
    shoot: new SynthSound(ctx, { kind: "shoot", volume: 0.24 }),
    hit: new SynthSound(ctx, { kind: "hit", volume: 0.2 }),
    zombieDie: new SynthSound(ctx, { kind: "die", volume: 0.2 }),
    uiClick: new SynthSound(ctx, { kind: "ui", volume: 0.18 }),
    sun: new SynthSound(ctx, { kind: "sun", volume: 0.22 })
  };
}

async function loadAssets() {
  const imagePairs = await Promise.all(IMAGE_FILES.map(loadImage));
  const images = Object.fromEntries(imagePairs);
  const sounds = createSoundBank();
  return { images, sounds };
}

async function bootstrap() {
  const canvas = document.getElementById("game-canvas");
  const { images, sounds } = await loadAssets();
  new GameEngine(canvas, { images }, sounds);
}

bootstrap();
