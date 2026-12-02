export function inside(x, y, polygon) {
  let result = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [a, b] = polygon[i];
    const [c, d] = polygon[j];
    if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) result = !result;
  }
  return result;
}

export function walkable(map, x, y, radius = 6) {
  for (const [dx, dy] of [[0, 0], [radius, 0], [-radius, 0], [0, radius], [0, -radius]]) {
    const px = x + dx;
    const py = y + dy;
    if (!map.land.some(polygon => inside(px, py, polygon))) return false;
    if (map.blocks.some(polygon => inside(px, py, polygon))) return false;
  }
  return true;
}
