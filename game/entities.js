import { PLANTS } from "./plants.js";

let NEXT_ID = 1;
const genId = () => NEXT_ID++;

export class Plant {
  constructor(type, row, col, x, y) {
    this.id = genId();
    this.type = PLANTS[type];
    this.key = type;
    this.row = row;
    this.col = col;
    this.x = x;
    this.y = y;
    this.hp = this.type.hp;
    this.shootCooldown = 0;
    this.sunCooldown = this.type.sunRate || 0;
    this.anim = 0;
    this.dead = false;
  }

  update(dt) {
    this.anim += dt;
    if (this.shootCooldown > 0) this.shootCooldown -= dt;
    if (this.sunCooldown > 0) this.sunCooldown -= dt;
  }
}

export class Zombie {
  constructor(type, row, x, y) {
    this.id = genId();
    this.type = type;
    this.row = row;
    this.x = x;
    this.y = y;
    this.hp = type.hp;
    this.baseSpeed = type.speed;
    this.speed = type.speed;
    this.dps = type.dps;
    this.state = "walk";
    this.attackTarget = null;
    this.slowTimer = 0;
    this.anim = 0;
    this.dead = false;
  }

  applySlow(multiplier, duration) {
    this.speed = this.baseSpeed * multiplier;
    this.slowTimer = Math.max(this.slowTimer, duration);
  }

  update(dt) {
    this.anim += dt;
    if (this.slowTimer > 0) {
      this.slowTimer -= dt;
      if (this.slowTimer <= 0) this.speed = this.baseSpeed;
    }
  }
}

export class Projectile {
  constructor(x, y, row, damage, speed, special = null) {
    this.id = genId();
    this.x = x;
    this.y = y;
    this.row = row;
    this.damage = damage;
    this.speed = speed;
    this.radius = 11;
    this.special = special;
    this.dead = false;
  }
}

export class SunOrb {
  constructor(x, y, targetY, value = 25, fromPlant = false) {
    this.id = genId();
    this.x = x;
    this.y = y;
    this.targetY = targetY;
    this.value = value;
    this.fallSpeed = fromPlant ? 0 : 78;
    this.life = 9;
    this.collected = false;
    this.dead = false;
  }

  update(dt) {
    this.life -= dt;
    if (this.life <= 0) this.dead = true;
    if (!this.collected && this.y < this.targetY) {
      this.y += this.fallSpeed * dt;
    }
  }
}
