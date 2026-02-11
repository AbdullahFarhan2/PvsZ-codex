import { StateManager, GameStatus } from "./stateManager.js";
import { PLANTS } from "./plants.js";
import { ZOMBIES } from "./zombies.js";
import { Plant, Projectile, SunOrb, Zombie } from "./entities.js";
import { projectileHitsZombie } from "./projectiles.js";
import { Renderer } from "./renderer.js";
import { InputController } from "./input.js";
import { UIController } from "./ui.js";

const GRID = { rows: 5, cols: 9, startX: 210, startY: 90, cellW: 96, cellH: 102 };

export class GameEngine {
  constructor(canvas, assets, sounds) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.assets = assets;
    this.sounds = sounds;
    this.state = new StateManager();
    this.renderer = new Renderer(this.ctx, assets, GRID);
    this.ui = new UIController(this.state, PLANTS, sounds);

    this.resetEntities();
    this.lastTime = performance.now();
    this.sunDropTimer = 2;
    this.waveCountdown = 7;
    this.spawnBudget = 0;
    this.spawnTimer = 1;
    this.currentWaveSpawned = false;

    this.input = new InputController(this.canvas, GRID, {
      onHover: (cell) => ({ ...cell, valid: this.canPlace(cell.row, cell.col) }),
      onPlace: (cell) => this.tryPlace(cell.row, cell.col),
      onCollectSun: (pos) => this.tryCollectSun(pos)
    });

    this.ui.buildSeedBank((key) => (this.state.selectedPlant = key));
    this.ui.bindButtons(() => this.togglePause(), () => this.restart());
    this.ui.showOverlay("Garden Guard", "Defend your house from zombie waves.", "Start Game", () => {
      this.start();
    });
    this.ui.sync(this.getCostMap());
  }

  resetEntities() {
    this.entities = { plants: [], zombies: [], projectiles: [], suns: [] };
    this.grid = Array.from({ length: GRID.rows }, () => Array(GRID.cols).fill(null));
  }

  getCostMap() {
    return Object.fromEntries(Object.values(PLANTS).map((p) => [p.key, p.cost]));
  }

  start() {
    this.state.status = GameStatus.PLAYING;
    this.sounds.bgm.volume = 0.2;
    this.sounds.bgm.loop = true;
    this.sounds.bgm.play();
    this.ui.hideOverlay();
    requestAnimationFrame((t) => this.frame(t));
  }

  restart() {
    this.state.sun = 150;
    this.state.wave = 1;
    this.state.selectedPlant = null;
    this.state.status = GameStatus.PLAYING;
    this.waveCountdown = 6;
    this.spawnBudget = 0;
    this.spawnTimer = 1;
    this.currentWaveSpawned = false;
    this.sunDropTimer = 2;
    this.resetEntities();
    this.ui.hideOverlay();
  }

  togglePause() {
    if (this.state.status === GameStatus.PLAYING) {
      this.state.status = GameStatus.PAUSED;
      this.ui.showOverlay("Paused", "Take a breather.", "Resume", () => {
        this.state.status = GameStatus.PLAYING;
        this.ui.hideOverlay();
      });
    } else if (this.state.status === GameStatus.PAUSED) {
      this.state.status = GameStatus.PLAYING;
      this.ui.hideOverlay();
    }
  }

  frame(ts) {
    const dt = Math.min((ts - this.lastTime) / 1000, 0.033);
    this.lastTime = ts;

    if (this.state.canPlay()) this.update(dt);
    this.renderer.draw(this.state, this.entities, this.input.hoverCell);
    this.ui.sync(this.getCostMap());

    requestAnimationFrame((t) => this.frame(t));
  }

  canPlace(row, col) {
    const key = this.state.selectedPlant;
    if (!key) return false;
    return !this.grid[row][col] && this.state.sun >= PLANTS[key].cost;
  }

  tryPlace(row, col) {
    if (!this.canPlace(row, col)) return;
    const key = this.state.selectedPlant;
    const x = GRID.startX + col * GRID.cellW + GRID.cellW / 2;
    const y = GRID.startY + row * GRID.cellH + GRID.cellH / 2;
    const plant = new Plant(key, row, col, x, y);
    this.grid[row][col] = plant;
    this.entities.plants.push(plant);
    this.state.sun -= PLANTS[key].cost;
    this.sounds.uiClick.currentTime = 0;
    this.sounds.uiClick.play();
  }

  tryCollectSun(pos) {
    const target = this.entities.suns.find((sun) => !sun.collected && Math.hypot(pos.x - sun.x, pos.y - sun.y) < 24);
    if (!target) return false;
    target.collected = true;
    target.dead = true;
    this.state.sun += target.value;
    this.sounds.sun.currentTime = 0;
    this.sounds.sun.play();
    return true;
  }

  update(dt) {
    this.updateWaveSpawner(dt);

    this.sunDropTimer -= dt;
    if (this.sunDropTimer <= 0) {
      this.sunDropTimer = 7;
      this.entities.suns.push(new SunOrb(280 + Math.random() * 730, -20, 110 + Math.random() * 440));
    }

    this.entities.plants.forEach((plant) => {
      plant.update(dt);
      if (plant.key === "sunflower" && plant.sunCooldown <= 0) {
        this.entities.suns.push(new SunOrb(plant.x + (Math.random() * 20 - 10), plant.y - 10, plant.y - 10, 25, true));
        plant.sunCooldown = plant.type.sunRate;
      }

      const laneZombies = this.entities.zombies.filter((z) => z.row === plant.row && z.x > plant.x - 10);
      if (laneZombies.length && plant.type.damage > 0 && plant.shootCooldown <= 0) {
        const special = plant.key === "frostbloom" ? { kind: "slow", mult: plant.type.slow, duration: plant.type.slowDuration } : null;
        this.entities.projectiles.push(new Projectile(plant.x + 18, plant.y - 10, plant.row, plant.type.damage, plant.type.projectileSpeed, special));
        plant.shootCooldown = 1 / plant.type.fireRate;
        this.sounds.shoot.currentTime = 0;
        this.sounds.shoot.play();
      }
    });

    this.entities.projectiles.forEach((proj) => {
      proj.x += proj.speed * dt;
      if (proj.x > this.canvas.width + 30) proj.dead = true;

      const zombie = this.entities.zombies.find((z) => z.row === proj.row && projectileHitsZombie(proj, z));
      if (!zombie) return;
      const resist = zombie.type.resistant || 1;
      zombie.hp -= proj.damage * resist;
      if (proj.special?.kind === "slow") zombie.applySlow(proj.special.mult, proj.special.duration);
      this.sounds.hit.currentTime = 0;
      this.sounds.hit.play();
      proj.dead = true;
      if (zombie.hp <= 0) {
        zombie.dead = true;
        this.sounds.zombieDie.currentTime = 0;
        this.sounds.zombieDie.play();
      }
    });

    this.entities.zombies.forEach((zombie) => {
      zombie.update(dt);
      const frontPlant = this.entities.plants.find(
        (p) => p.row === zombie.row && Math.abs(p.x - zombie.x) < 52
      );
      if (frontPlant) {
        zombie.state = "attack";
        frontPlant.hp -= zombie.dps * dt;
        if (frontPlant.hp <= 0) {
          frontPlant.dead = true;
          this.grid[frontPlant.row][frontPlant.col] = null;
        }
      } else {
        zombie.state = "walk";
        zombie.x -= zombie.speed * dt;
      }

      if (zombie.x < GRID.startX - 45) {
        this.state.status = GameStatus.LOST;
        this.ui.showOverlay("Game Over", "A zombie reached your house.", "Restart", () => this.restart());
      }
    });

    this.entities.suns.forEach((sun) => sun.update(dt));
    this.entities.plants = this.entities.plants.filter((p) => !p.dead);
    this.entities.zombies = this.entities.zombies.filter((z) => !z.dead);
    this.entities.projectiles = this.entities.projectiles.filter((p) => !p.dead);
    this.entities.suns = this.entities.suns.filter((s) => !s.dead);

    if (
      this.state.wave > this.state.maxWaves &&
      this.entities.zombies.length === 0 &&
      this.spawnBudget <= 0 &&
      this.state.status === GameStatus.PLAYING
    ) {
      this.state.status = GameStatus.WON;
      this.ui.showOverlay("Victory!", "Your garden survived all waves.", "Play Again", () => this.restart());
    }
  }

  updateWaveSpawner(dt) {
    if (this.state.wave > this.state.maxWaves) return;

    if (!this.currentWaveSpawned) {
      this.waveCountdown -= dt;
      if (this.waveCountdown <= 0) {
        this.spawnBudget = 5 + this.state.wave * 2;
        this.currentWaveSpawned = true;
      }
      return;
    }

    this.spawnTimer -= dt;
    if (this.spawnBudget > 0 && this.spawnTimer <= 0) {
      this.spawnTimer = Math.max(0.45, 1.4 - this.state.wave * 0.1);
      const row = Math.floor(Math.random() * GRID.rows);
      const pool = this.getZombiePool();
      const selected = pool[Math.floor(Math.random() * pool.length)];
      this.entities.zombies.push(new Zombie(selected, row, this.canvas.width + 40, GRID.startY + row * GRID.cellH + GRID.cellH / 2));
      this.spawnBudget -= selected.score;
    }

    if (this.spawnBudget <= 0 && this.entities.zombies.length === 0) {
      this.state.wave += 1;
      this.currentWaveSpawned = false;
      this.waveCountdown = Math.max(2.5, 7 - this.state.wave * 0.4);
    }
  }

  getZombiePool() {
    const pool = [ZOMBIES.basic, ZOMBIES.runner];
    if (this.state.wave >= 3) pool.push(ZOMBIES.brute);
    if (this.state.wave >= 4) pool.push(ZOMBIES.shield);
    return pool;
  }
}
