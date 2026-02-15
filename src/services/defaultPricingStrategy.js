import { haversineDistance } from '../utils/distanceCalculator.js';

export class DefaultPricingStrategy {
  constructor(baseFare, perKmRate) {
    this.baseFare = baseFare;
    this.perKmRate = perKmRate;
  }

  calculate(params) {
    const { routeStops, pendingRequests, activeCabs, airportLat, airportLng } = params;
    const points = [{ lat: airportLat, lng: airportLng }, ...routeStops];
    let totalDistance = 0;
    for (let i = 0; i < points.length - 1; i++) {
      totalDistance += haversineDistance(
        points[i].lat, points[i].lng,
        points[i + 1].lat, points[i + 1].lng
      );
    }

    const surgeFactor = activeCabs > 0 ? 1 + (pendingRequests / activeCabs) * 0.5 : 1.5;
    const cappedSurge = Math.min(surgeFactor, 1.5);
    const detourFactor = 1; 

    const price = this.baseFare + totalDistance * this.perKmRate * cappedSurge * detourFactor;
    return Math.round(price * 100) / 100;
  }
}