export class PricingService {
  constructor(strategy) {
    this.strategy = strategy;
  }

  setStrategy(strategy) {
    this.strategy = strategy;
  }

  calculatePrice(routeStops, pendingRequests, activeCabs) {
    return this.strategy.calculate({
      routeStops,
      pendingRequests,
      activeCabs,
      airportLat: parseFloat(process.env.AIRPORT_LAT),
      airportLng: parseFloat(process.env.AIRPORT_LNG),
    });
  }
}