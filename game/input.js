export class InputController {
  constructor(canvas, grid, callbacks) {
    this.canvas = canvas;
    this.grid = grid;
    this.callbacks = callbacks;
    this.hoverCell = null;
    this.bind();
  }

  bind() {
    this.canvas.addEventListener("mousemove", (e) => this.onPointerMove(e));
    this.canvas.addEventListener("click", (e) => this.onClick(e));
    this.canvas.addEventListener("touchstart", (e) => {
      const touch = e.touches[0];
      if (!touch) return;
      this.onPointerMove(touch);
      this.onClick(touch);
      e.preventDefault();
    }, { passive: false });
  }

  getLocalPos(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }

  toCell(pos) {
    const { startX, startY, cellW, cellH, rows, cols } = this.grid;
    const col = Math.floor((pos.x - startX) / cellW);
    const row = Math.floor((pos.y - startY) / cellH);
    if (row < 0 || col < 0 || row >= rows || col >= cols) return null;
    return { row, col };
  }

  onPointerMove(e) {
    const pos = this.getLocalPos(e);
    const cell = this.toCell(pos);
    this.hoverCell = cell ? this.callbacks.onHover(cell, pos) : null;
  }

  onClick(e) {
    const pos = this.getLocalPos(e);
    if (this.callbacks.onCollectSun(pos)) return;
    const cell = this.toCell(pos);
    if (!cell) return;
    this.callbacks.onPlace(cell);
  }
}
