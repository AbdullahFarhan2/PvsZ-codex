export function projectileHitsZombie(projectile, zombie) {
  const w = 76;
  const h = 96;
  return (
    projectile.x + projectile.radius > zombie.x - w / 2 &&
    projectile.x - projectile.radius < zombie.x + w / 2 &&
    projectile.y + projectile.radius > zombie.y - h / 2 &&
    projectile.y - projectile.radius < zombie.y + h / 2
  );
}
