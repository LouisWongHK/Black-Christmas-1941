const DEFAULT_BLOCKERS = [
  { id: "woodland-west", x: 105, y: 310, radius: 58, cover: 0.35, blocksLineOfSight: true },
  { id: "woodland-east", x: 720, y: 270, radius: 58, cover: 0.35, blocksLineOfSight: true },
  { id: "woodland-south", x: 730, y: 500, radius: 70, cover: 0.4, blocksLineOfSight: true }
];

export function distanceBetween(a, b) {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function hasLineOfSight(from, to, blockers = DEFAULT_BLOCKERS) {
  return !blockers.some(blocker => blocker.blocksLineOfSight && segmentIntersectsCircle(from, to, blocker));
}

export function coverAt(position, coverPoints = []) {
  let cover = 0;
  for (const point of coverPoints) {
    if (distanceBetween(position, point) <= (point.radius ?? 24)) cover = Math.max(cover, point.cover ?? 0);
  }
  return Math.min(0.9, Math.max(0, cover));
}

export function nearestCoverPosition(position, coverPoints = []) {
  const candidates = coverPoints.filter(point => (point.cover ?? 0) > 0);
  if (!candidates.length) return null;
  return candidates.reduce((best, point) =>
    distanceBetween(position, point) < distanceBetween(position, best) ? point : best
  );
}

function segmentIntersectsCircle(start, end, circle) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) return distanceBetween(start, circle) <= circle.radius;
  const projection = Math.max(0, Math.min(1,
    ((circle.x - start.x) * dx + (circle.y - start.y) * dy) / lengthSquared
  ));
  const closest = { x: start.x + projection * dx, y: start.y + projection * dy };
  return distanceBetween(closest, circle) <= circle.radius;
}
