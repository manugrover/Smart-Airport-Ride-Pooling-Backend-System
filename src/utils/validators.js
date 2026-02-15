export const validateRequest = (body) => {
  const { userId, passengers, luggage, dropoffLat, dropoffLng, detourTolerance } = body;
  if (!userId || !passengers || !luggage || !dropoffLat || !dropoffLng) {
    throw new Error('Missing required fields');
  }
  if (passengers < 1 || passengers > 4) throw new Error('Passengers must be 1-4');
  if (luggage < 0 || luggage > 4) throw new Error('Luggage must be 0-4');
  if (detourTolerance && (detourTolerance < 1 || detourTolerance > 3)) {
    throw new Error('Detour tolerance must be between 1 and 3');
  }
  return { userId, passengers, luggage, dropoffLat, dropoffLng, detourTolerance: detourTolerance || 1.5 };
};