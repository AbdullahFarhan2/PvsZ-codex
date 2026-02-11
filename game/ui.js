export class UIController {
  constructor(state, plants, sounds) {
    this.state = state;
    this.plants = plants;
    this.sounds = sounds;
    this.sunEl = document.getElementById("sun-count");
    this.waveEl = document.getElementById("wave-count");
    this.selectedEl = document.getElementById("selected-plant");
    this.seedBankEl = document.getElementById("seed-bank");
    this.overlayEl = document.getElementById("overlay");
    this.pauseBtn = document.getElementById("pause-btn");
    this.restartBtn = document.getElementById("restart-btn");
  }

  buildSeedBank(onSelect) {
    this.seedBankEl.innerHTML = "";
    Object.values(this.plants).forEach((plant) => {
      const card = document.createElement("button");
      card.className = "seed-card";
      card.dataset.key = plant.key;
      card.innerHTML = `
        <img class="seed-icon" src="assets/images/${plant.sprite}.svg" alt="${plant.name}" />
        <span><strong>${plant.name}</strong><br />☀️ ${plant.cost}</span>
      `;
      card.onclick = () => {
        this.sounds.uiClick.currentTime = 0;
        this.sounds.uiClick.play();
        onSelect(plant.key);
      };
      this.seedBankEl.appendChild(card);
    });
  }

  bindButtons(onPause, onRestart) {
    this.pauseBtn.onclick = onPause;
    this.restartBtn.onclick = onRestart;
  }

  sync(costMap) {
    this.sunEl.textContent = this.state.sun;
    this.waveEl.textContent = `${this.state.wave}/${this.state.maxWaves}`;
    this.selectedEl.textContent = this.state.selectedPlant ? this.plants[this.state.selectedPlant].name : "None";

    [...this.seedBankEl.children].forEach((card) => {
      const key = card.dataset.key;
      card.classList.toggle("selected", key === this.state.selectedPlant);
      card.classList.toggle("disabled", this.state.sun < costMap[key]);
    });
  }

  showOverlay(title, subtitle, buttonText, onAction) {
    this.overlayEl.classList.remove("hidden");
    this.overlayEl.innerHTML = `
      <div class="overlay-panel">
        <h1>${title}</h1>
        <p>${subtitle}</p>
        <button class="ui-btn" id="overlay-action">${buttonText}</button>
      </div>
    `;
    this.overlayEl.querySelector("#overlay-action").onclick = onAction;
  }

  hideOverlay() {
    this.overlayEl.classList.add("hidden");
    this.overlayEl.innerHTML = "";
  }
}
