const VALID_ORDERS = new Set(["hold", "move", "fire", "cease_fire", "reload", "withdraw"]);

export function createUnit(config, weapon, position) {
  if (!config?.id || !weapon?.id || !position) {
    throw new Error("A unit id, weapon and starting position are required.");
  }

  return {
    id: config.id,
    strength: Math.max(0, config.strength ?? 1),
    morale: clamp(config.morale ?? 1, 0, 1),
    suppression: clamp(config.suppression ?? 0, 0, 1),
    x: position.x,
    y: position.y,
    order: "hold",
    targetPosition: null,
    weapon: {
      id: weapon.id,
      magazineCapacity: Math.max(1, weapon.magazineCapacity),
      rounds: Math.max(0, weapon.magazineCapacity),
      reloadSeconds: Math.max(0.1, weapon.reloadSeconds),
      reloadRemaining: 0,
      effectiveRange: Math.max(1, weapon.effectiveRange),
      accuracy: clamp(weapon.accuracy, 0, 1),
      fireIntervalSeconds: Math.max(0.1, weapon.fireIntervalSeconds),
      fireCooldown: 0
    },
    status: "ready"
  };
}

export function issueOrder(unit, order, targetPosition = null) {
  if (!VALID_ORDERS.has(order)) throw new Error(`Unknown order: ${order}`);
  if ((order === "move" || order === "withdraw") && !targetPosition) {
    throw new Error(`Order "${order}" requires a destination.`);
  }

  const next = structuredClone(unit);
  const previousOrder = next.order;
  next.order = order;
  next.targetPosition = targetPosition ? { x: targetPosition.x, y: targetPosition.y } : null;

  if (order === "reload") {
    if (next.weapon.rounds === next.weapon.magazineCapacity) {
      next.status = "ready";
      next.order = "hold";
    } else {
      next.reloadReturnOrder = previousOrder === "fire" ? "fire" : "hold";
      next.weapon.reloadRemaining = next.weapon.reloadSeconds;
      next.status = "reloading";
    }
  } else if (order === "cease_fire" || order === "hold") {
    next.status = "ready";
  }

  return next;
}

export function tickUnit(unit, deltaSeconds, movementSpeed = 35) {
  if (deltaSeconds < 0) throw new Error("deltaSeconds cannot be negative.");
  const next = structuredClone(unit);

  if (next.weapon.reloadRemaining > 0) {
    next.weapon.reloadRemaining = Math.max(0, next.weapon.reloadRemaining - deltaSeconds);
    if (next.weapon.reloadRemaining < 1e-9) next.weapon.reloadRemaining = 0;
    if (next.weapon.reloadRemaining === 0) {
      next.weapon.rounds = next.weapon.magazineCapacity;
      next.status = "ready";
      if (next.order === "reload") next.order = next.reloadReturnOrder ?? "hold";
      next.reloadReturnOrder = null;
    }
  }

  next.weapon.fireCooldown = Math.max(0, next.weapon.fireCooldown - deltaSeconds);
  next.suppression = Math.max(0, next.suppression - deltaSeconds * 0.025);
  if (next.status === "pinned" && next.suppression < 0.75) next.status = "ready";

  if ((next.order === "move" || next.order === "withdraw") && next.targetPosition) {
    const dx = next.targetPosition.x - next.x;
    const dy = next.targetPosition.y - next.y;
    const distance = Math.hypot(dx, dy);
    const step = Math.max(0, movementSpeed * deltaSeconds);

    if (distance <= step || distance === 0) {
      next.x = next.targetPosition.x;
      next.y = next.targetPosition.y;
      next.targetPosition = null;
      next.order = "hold";
    } else if (distance > 0) {
      next.x += (dx / distance) * step;
      next.y += (dy / distance) * step;
    }
  }

  return next;
}

export function canFire(unit, target) {
  if (!target || unit.strength <= 0) return { allowed: false, reason: "no_target" };
  if (unit.status === "reloading" || unit.weapon.reloadRemaining > 0) {
    return { allowed: false, reason: "reloading" };
  }
  if (unit.weapon.rounds <= 0) return { allowed: false, reason: "empty_magazine" };
  if (unit.weapon.fireCooldown > 0) return { allowed: false, reason: "cooldown" };
  const distance = Math.hypot(target.x - unit.x, target.y - unit.y);
  if (distance > unit.weapon.effectiveRange) return { allowed: false, reason: "out_of_range" };
  if (unit.order === "cease_fire" || unit.order === "reload" || unit.order === "move" || unit.order === "withdraw") {
    return { allowed: false, reason: "order_restriction" };
  }
  return { allowed: true, reason: null };
}

export function fireAtTarget(unit, target, { random = Math.random, cover = 0 } = {}) {
  const check = canFire(unit, target);
  if (!check.allowed) return { unit, hit: false, reason: check.reason };

  const next = structuredClone(unit);
  next.weapon.rounds -= 1;
  next.weapon.fireCooldown = next.weapon.fireIntervalSeconds;
  const chance = clamp(next.weapon.accuracy * (1 - next.suppression * 0.55) * (1 - clamp(cover, 0, 0.9)), 0, 1);
  const hit = random() < chance;

  return { unit: next, hit, reason: hit ? "hit" : "miss", hitChance: chance };
}

export function addSuppression(unit, amount) {
  const next = structuredClone(unit);
  next.suppression = clamp(next.suppression + Math.max(0, amount), 0, 1);
  if (next.suppression >= 0.75) next.status = "pinned";
  return next;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function applyCasualties(unit, count = 1) {
  const next = structuredClone(unit);
  next.strength = Math.max(0, next.strength - Math.max(0, Math.floor(count)));
  if (next.strength === 0) {
    next.status = "destroyed";
    next.order = "hold";
    next.targetPosition = null;
  }
  return next;
}
