export const PLANTS = {
  peashooter: {
    key: "peashooter", name: "Pea Shooter", cost: 100, hp: 120, damage: 22, fireRate: 1.2, range: 9, projectileSpeed: 430, role: "attack", sprite: "plant_peashooter"
  },
  repeater: {
    key: "repeater", name: "Rapid Shooter", cost: 175, hp: 110, damage: 14, fireRate: 3.2, range: 9, projectileSpeed: 480, role: "attack", sprite: "plant_repeater"
  },
  wallnut: {
    key: "wallnut", name: "Tank Blocker", cost: 75, hp: 520, damage: 0, fireRate: 0, range: 0, role: "tank", sprite: "plant_wallnut"
  },
  sunflower: {
    key: "sunflower", name: "Sun Producer", cost: 50, hp: 95, damage: 0, fireRate: 0, range: 0, role: "support", sunRate: 8, sprite: "plant_sunflower"
  },
  frostbloom: {
    key: "frostbloom", name: "Frost Bloom", cost: 150, hp: 100, damage: 15, fireRate: 1.1, range: 9, role: "special", slow: 0.48, slowDuration: 2.3, projectileSpeed: 390, sprite: "plant_frost"
  }
};
