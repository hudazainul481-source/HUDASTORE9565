window.calculateDistancePrice = (distance, basePrice, perKmPrice) =>
  Math.max(0, Number(basePrice) || 0) +
  Math.max(0, Number(distance) || 0) * Math.max(0, Number(perKmPrice) || 0);
