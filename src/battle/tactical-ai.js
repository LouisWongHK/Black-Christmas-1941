export function chooseCoverDestination(unit, coverPoints, { suppressionThreshold = 0.72, minimumCover = 0.25, minimumDistance = 42 } = {}) {
  if (!unit || unit.strength <= 0 || unit.suppression < suppressionThreshold || unit.targetPosition) return null;
  if (coverAt(unit, coverPoints) >= minimumCover) return null;
  const destination = nearestCoverPosition(unit, coverPoints);
  if (!destination || distanceBetween(unit, destination) < minimumDistance) return null;
  return { x: destination.x, y: destination.y };
}
export function chooseThreatTarget(unit, enemies, friendlyUnits, hasLOS = () => true) {
  if (!unit || unit.strength <= 0) return null;
  const allies = (friendlyUnits ?? []).filter(ally => ally.strength > 0);
  const candidates = (enemies ?? []).filter(enemy => enemy.strength > 0 && distanceBetween(unit, enemy) <= unit.weapon.effectiveRange && hasLOS(unit, enemy));
  candidates.sort((a,b) => {
    const score = enemy => {
      const shooterDistance = distanceBetween(unit, enemy);
      const allyDistance = allies.length ? Math.min(...allies.map(ally => distanceBetween(ally, enemy))) : shooterDistance;
      return shooterDistance * 0.75 + allyDistance * 0.25;
    };
    return score(a)-score(b) || String(a.id).localeCompare(String(b.id));
  });
  return candidates[0] ?? null;
}
function coverAt(position, points) {
  let value=0;
  for (const point of points ?? []) if (distanceBetween(position,point) <= (point.radius ?? 24)) value=Math.max(value,point.cover ?? 0);
  return Math.max(0,Math.min(0.9,value));
}
function nearestCoverPosition(position,points) {
  const candidates=(points ?? []).filter(point=>(point.cover ?? 0)>0);
  return candidates.length ? candidates.reduce((best,point)=>distanceBetween(position,point)<distanceBetween(position,best)?point:best) : null;
}
function distanceBetween(a,b){return Math.hypot(b.x-a.x,b.y-a.y);}
