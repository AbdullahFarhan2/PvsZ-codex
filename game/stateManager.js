export const GameStatus = Object.freeze({
  MENU: "menu",
  PLAYING: "playing",
  PAUSED: "paused",
  WON: "won",
  LOST: "lost"
});

export class StateManager {
  constructor() {
    this.status = GameStatus.MENU;
    this.sun = 150;
    this.wave = 1;
    this.maxWaves = 8;
    this.selectedPlant = null;
  }

  canPlay() {
    return this.status === GameStatus.PLAYING;
  }
}
