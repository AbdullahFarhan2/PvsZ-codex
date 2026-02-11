const TILE_SHADOW = "rgba(0,0,0,0.16)";

export class Renderer {
  constructor(ctx, assets, grid) {
    this.ctx = ctx;
    this.assets = assets;
    this.grid = grid;
  }

  draw(state, entities, hoverCell) {
    const { ctx } = this;
    const { width, height } = ctx.canvas;
    ctx.clearRect(0, 0, width, height);

    const bg = this.assets.images.bg_lawn;
    ctx.drawImage(bg, 0, 0, width, height);

    this.drawGridOverlay(hoverCell);
    entities.plants.forEach((plant) => this.drawPlant(plant));
    entities.projectiles.forEach((proj) => this.drawProjectile(proj));
    entities.zombies.forEach((zombie) => this.drawZombie(zombie));
    entities.suns.forEach((sun) => this.drawSun(sun));
  }

  drawGridOverlay(hoverCell) {
    const { ctx, grid } = this;
    for (let r = 0; r < grid.rows; r++) {
      for (let c = 0; c < grid.cols; c++) {
        const x = grid.startX + c * grid.cellW;
        const y = grid.startY + r * grid.cellH;
        ctx.strokeStyle = "rgba(255,255,255,0.11)";
        ctx.strokeRect(x, y, grid.cellW, grid.cellH);
        ctx.fillStyle = TILE_SHADOW;
        ctx.fillRect(x + 2, y + grid.cellH - 16, grid.cellW - 4, 12);
      }
    }
    if (hoverCell) {
      const { row, col, valid } = hoverCell;
      const x = grid.startX + col * grid.cellW;
      const y = grid.startY + row * grid.cellH;
      ctx.fillStyle = valid ? "rgba(118,246,112,0.25)" : "rgba(245,78,66,0.25)";
      ctx.fillRect(x + 2, y + 2, grid.cellW - 4, grid.cellH - 4);
    }
  }

  drawPlant(plant) {
    const sprite = this.assets.images[plant.type.sprite];
    const bounce = Math.sin(plant.anim * 4.5) * 2;
    this.ctx.drawImage(sprite, plant.x - 46, plant.y - 52 + bounce, 92, 92);
  }

  drawZombie(zombie) {
    const sprite = this.assets.images[zombie.type.sprite];
    const sway = Math.sin(zombie.anim * 8) * 2;
    this.ctx.drawImage(sprite, zombie.x - 42, zombie.y - 58 + sway, 88, 106);

    this.ctx.fillStyle = "#210";
    this.ctx.fillRect(zombie.x - 34, zombie.y - 67, 68, 7);
    this.ctx.fillStyle = "#d66";
    const hpW = 68 * Math.max(0, zombie.hp / zombie.type.hp);
    this.ctx.fillRect(zombie.x - 34, zombie.y - 67, hpW, 7);
  }

  drawProjectile(proj) {
    const sprite = this.assets.images[proj.special?.kind === "slow" ? "proj_frost" : "proj_pea"];
    this.ctx.drawImage(sprite, proj.x - 12, proj.y - 12, 24, 24);
  }

  drawSun(sun) {
    const sprite = this.assets.images.sun_orb;
    this.ctx.drawImage(sprite, sun.x - 20, sun.y - 20, 40, 40);
  }
}
