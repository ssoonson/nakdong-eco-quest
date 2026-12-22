/**
 * 고정맵 다각형 이동 가능 판정 + 경량 A* 길찾기 (다리·오솔길 자동 우회)
 */
export function pointInPolygon(px, py, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;
    const xj = polygon[j].x;
    const yj = polygon[j].y;

    const intersect =
      yi > py !== yj > py &&
      px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function isPointWalkable(map, x, y, clearedObstacles = []) {
  if (x < 0.02 || x > 0.98 || y < 0.04 || y > 0.96) return false;

  const inWalkable = map.walkablePolygons.some((poly) => pointInPolygon(x, y, poly));
  if (!inWalkable) return false;

  for (const obs of map.obstacles || []) {
    if (clearedObstacles.includes(obs.id)) continue;
    const dist = Math.hypot(x - obs.x, y - obs.y);
    if (dist < obs.radius * 0.72) {
      return false;
    }
  }
  return true;
}

/**
 * 48x27 격자 기반 A* 길찾기
 * - 목표 지점이 강물·장애물 위라면 가장 가까운 걸을 수 있는 지점을 자동 탐색
 */
export function findPathOnMap(map, startX, startY, goalX, goalY, clearedObstacles = []) {
  const COLS = 48;
  const ROWS = 27;
  const toCell = (x, y) => ({
    c: Math.max(0, Math.min(COLS - 1, Math.floor(x * COLS))),
    r: Math.max(0, Math.min(ROWS - 1, Math.floor(y * ROWS)))
  });
  const toNorm = (c, r) => ({
    x: (c + 0.5) / COLS,
    y: (r + 0.5) / ROWS
  });

  // 격자별 이동 가능 캐시
  const grid = new Uint8Array(COLS * ROWS);
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const p = toNorm(c, r);
      if (isPointWalkable(map, p.x, p.y, clearedObstacles)) {
        grid[r * COLS + c] = 1;
      }
    }
  }

  const findNearestWalkableCell = (target) => {
    if (grid[target.r * COLS + target.c]) return target;
    let best = null;
    let bestD = Infinity;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (!grid[r * COLS + c]) continue;
        const d = (c - target.c) ** 2 + (r - target.r) ** 2;
        if (d < bestD) {
          bestD = d;
          best = { c, r };
        }
      }
    }
    return best;
  };

  const sCell = findNearestWalkableCell(toCell(startX, startY));
  const gCell = findNearestWalkableCell(toCell(goalX, goalY));
  if (!sCell || !gCell) return [];
  if (sCell.c === gCell.c && sCell.r === gCell.r) {
    return isPointWalkable(map, goalX, goalY, clearedObstacles)
      ? [{ x: goalX, y: goalY }]
      : [toNorm(gCell.c, gCell.r)];
  }

  const keyOf = (c, r) => r * COLS + c;
  const startKey = keyOf(sCell.c, sCell.r);
  const goalKey = keyOf(gCell.c, gCell.r);

  const open = [startKey];
  const inOpen = new Uint8Array(COLS * ROWS);
  inOpen[startKey] = 1;
  const closed = new Uint8Array(COLS * ROWS);
  const cameFrom = new Int32Array(COLS * ROWS).fill(-1);
  const gScore = new Float32Array(COLS * ROWS).fill(Infinity);
  const fScore = new Float32Array(COLS * ROWS).fill(Infinity);

  gScore[startKey] = 0;
  fScore[startKey] = Math.hypot(gCell.c - sCell.c, gCell.r - sCell.r);

  const dirs = [
    [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
    [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]
  ];

  let found = false;
  while (open.length > 0) {
    let bestIdx = 0;
    for (let i = 1; i < open.length; i++) {
      if (fScore[open[i]] < fScore[open[bestIdx]]) bestIdx = i;
    }
    const cur = open.splice(bestIdx, 1)[0];
    inOpen[cur] = 0;
    if (cur === goalKey) {
      found = true;
      break;
    }
    closed[cur] = 1;

    const cc = cur % COLS;
    const cr = (cur - cc) / COLS;

    for (const [dc, dr, cost] of dirs) {
      const nc = cc + dc;
      const nr = cr + dr;
      if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) continue;
      const nKey = keyOf(nc, nr);
      if (closed[nKey] || !grid[nKey]) continue;

      const tentativeG = gScore[cur] + cost;
      if (tentativeG < gScore[nKey]) {
        cameFrom[nKey] = cur;
        gScore[nKey] = tentativeG;
        fScore[nKey] = tentativeG + Math.hypot(gCell.c - nc, gCell.r - nr);
        if (!inOpen[nKey]) {
          open.push(nKey);
          inOpen[nKey] = 1;
        }
      }
    }
  }

  if (!found) return [];

  const rawPath = [];
  let k = goalKey;
  while (k !== -1 && k !== startKey) {
    const c = k % COLS;
    const r = (k - c) / COLS;
    rawPath.push(toNorm(c, r));
    k = cameFrom[k];
  }
  rawPath.reverse();

  // 마지막 지점이 걸을 수 있는 원래 터치 좌표면 정확히 맞춰줌
  if (rawPath.length > 0 && isPointWalkable(map, goalX, goalY, clearedObstacles)) {
    rawPath[rawPath.length - 1] = { x: goalX, y: goalY };
  }
  return rawPath;
}

export function findNearbyInteractable(map, px, py, clearedObstacles = [], clearedHotspots = []) {
  for (const obs of map.obstacles || []) {
    if (clearedObstacles.includes(obs.id)) continue;
    const dist = Math.hypot(px - obs.x, py - obs.y);
    if (dist <= obs.radius + 0.045) {
      return { kind: 'OBSTACLE', data: obs };
    }
  }

  let best = null;
  let bestDist = Infinity;
  for (const hs of map.hotspots || []) {
    if (hs.type === 'ENCOUNTER' && clearedHotspots.includes(hs.id)) continue;
    const dist = Math.hypot(px - hs.x, py - hs.y);
    if (dist <= hs.radius + 0.035 && dist < bestDist) {
      bestDist = dist;
      best = { kind: 'HOTSPOT', data: hs };
    }
  }
  return best;
}

export function findTappedTarget(map, tx, ty, clearedObstacles = [], clearedHotspots = []) {
  for (const obs of map.obstacles || []) {
    if (clearedObstacles.includes(obs.id)) continue;
    if (Math.hypot(tx - obs.x, ty - obs.y) <= obs.radius + 0.025) {
      return { kind: 'OBSTACLE', data: obs };
    }
  }
  for (const hs of map.hotspots || []) {
    if (hs.type === 'ENCOUNTER' && clearedHotspots.includes(hs.id)) continue;
    if (Math.hypot(tx - hs.x, ty - hs.y) <= hs.radius + 0.025) {
      return { kind: 'HOTSPOT', data: hs };
    }
  }
  return null;
}
