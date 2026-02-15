import { travelTime } from '../utils/distanceCalculator.js';
import { AppError } from '../utils/errors.js';
import prisma from '../config/database.js';

export class MatchingService {
  constructor(cabRepository, rideRepository, requestRepository) {
    this.cabRepository = cabRepository;
    this.rideRepository = rideRepository;
    this.requestRepository = requestRepository;
    this.airportLat = parseFloat(process.env.AIRPORT_LAT);
    this.airportLng = parseFloat(process.env.AIRPORT_LNG);
  }

  async matchRequest(requestData) {
    const cabs = await this.cabRepository.findAvailableCabs();
    let bestMatch = null;

    for (const cab of cabs) {
      const waitingRide = cab.rides[0];
      if (!waitingRide) continue;

      const route = waitingRide.stops.map(s => ({
        lat: s.destinationLat,
        lng: s.destinationLng,
        tolerance: s.detourTolerance,
        direct: s.directTravelTime,
      }));

      const evaluation = this._evaluateCab(cab, waitingRide, route, requestData);
      if (evaluation && (!bestMatch || evaluation.totalCost < bestMatch.totalCost)) {
        bestMatch = { cab, ride: waitingRide, ...evaluation };
      }
    }

    if (bestMatch) {
      return this._assignToExistingRide(requestData, bestMatch);
    } else {
      return this._createNewRide(requestData);
    }
  }

  _evaluateCab(cab, ride, currentRoute, request) {
    // Capacity check
    if (ride.totalPassengers + request.passengers > cab.capacitySeats) return null;
    if (ride.totalLuggage + request.luggage > cab.capacityLuggage) return null;

    const newDest = { lat: request.dropoffLat, lng: request.dropoffLng };
    const newDirectTime = travelTime(this.airportLat, this.airportLng, newDest.lat, newDest.lng);

    let bestInsertion = null;
    let bestTime = Infinity;

    for (let i = 0; i <= currentRoute.length; i++) {
      const newRoute = [...currentRoute];
      newRoute.splice(i, 0, {
        ...newDest,
        tolerance: request.detourTolerance,
        direct: newDirectTime,
      });

      let feasible = true;
      let currentTime = 0;
      let prev = { lat: this.airportLat, lng: this.airportLng };

      for (const stop of newRoute) {
        currentTime += travelTime(prev.lat, prev.lng, stop.lat, stop.lng);
        if (currentTime > stop.direct * stop.tolerance) {
          feasible = false;
          break;
        }
        prev = stop;
      }

      if (feasible && currentTime < bestTime) {
        bestTime = currentTime;
        bestInsertion = i;
      }
    }

    if (bestInsertion === null) return null;
    return { insertionIndex: bestInsertion, totalCost: bestTime };
  }

  async _assignToExistingRide(requestData, bestMatch) {
    const { cab, ride, insertionIndex } = bestMatch;
    const newDirectTime = travelTime(this.airportLat, this.airportLng, requestData.dropoffLat, requestData.dropoffLng);

    return await prisma.$transaction(async (tx) => {
      
      const currentRide = await tx.ride.findUnique({
        where: { id: ride.id },
        include: { stops: { orderBy: { stopSequence: 'asc' } } },
      });

      if (currentRide.status !== 'WAITING') {
        throw new AppError('Ride no longer available', 409);
      }
      if (currentRide.totalPassengers + requestData.passengers > cab.capacitySeats ||
          currentRide.totalLuggage + requestData.luggage > cab.capacityLuggage) {
        throw new AppError('Capacity exceeded', 409);
      }

      await tx.rideStop.updateMany({
        where: { rideId: ride.id, stopSequence: { gte: insertionIndex } },
        data: { stopSequence: { increment: 1 } },
      });

      await tx.rideStop.create({
        data: {
          rideId: ride.id,
          userId: requestData.userId,
          destinationLat: requestData.dropoffLat,
          destinationLng: requestData.dropoffLng,
          stopSequence: insertionIndex,
          detourTolerance: requestData.detourTolerance,
          directTravelTime: newDirectTime,
        },
      });

      const updatedRide = await tx.ride.update({
        where: { id: ride.id, version: currentRide.version },
        data: {
          totalPassengers: { increment: requestData.passengers },
          totalLuggage: { increment: requestData.luggage },
          version: { increment: 1 },
        },
      });

      await tx.rideRequest.update({
        where: { id: requestData.id },
        data: { status: 'MATCHED', matchedRideId: ride.id },
      });

      return updatedRide;
    }, { isolationLevel: 'Serializable', maxWait: 5000, timeout: 10000 });
  }

  async _createNewRide(requestData) {
    return await prisma.$transaction(async (tx) => {
      const availableCab = await tx.cab.findFirst({
        where: { status: 'AVAILABLE', rides: { none: { status: 'WAITING' } } },
      });
      if (!availableCab) {
        throw new AppError('No cabs available', 503);
      }

      const ride = await tx.ride.create({
        data: {
          cabId: availableCab.id,
          totalPassengers: requestData.passengers,
          totalLuggage: requestData.luggage,
          status: 'WAITING',
        },
      });

      const newDirectTime = travelTime(this.airportLat, this.airportLng, requestData.dropoffLat, requestData.dropoffLng);
      await tx.rideStop.create({
        data: {
          rideId: ride.id,
          userId: requestData.userId,
          destinationLat: requestData.dropoffLat,
          destinationLng: requestData.dropoffLng,
          stopSequence: 0,
          detourTolerance: requestData.detourTolerance,
          directTravelTime: newDirectTime,
        },
      });

      await tx.rideRequest.update({
        where: { id: requestData.id },
        data: { status: 'MATCHED', matchedRideId: ride.id },
      });

      return ride;
    }, { isolationLevel: 'Serializable', maxWait: 5000, timeout: 10000 });
  }
}