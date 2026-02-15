import prisma from '../config/database.js';
import { AppError } from '../utils/errors.js';

export class CancellationService {
  constructor(requestRepository, rideRepository) {
    this.requestRepository = requestRepository;
    this.rideRepository = rideRepository;
  }

  async cancelRequest(requestId) {
    return await prisma.$transaction(async (tx) => {
      const request = await tx.rideRequest.findUnique({
        where: { id: requestId },
        include: { matchedRide: { include: { stops: true } } },
      });

      if (!request) throw new AppError('Request not found', 404);
      if (request.status === 'CANCELLED') throw new AppError('Already cancelled', 400);
      if (request.status !== 'MATCHED') throw new AppError('Cannot cancel non-matched request', 400);

      const ride = request.matchedRide;
      if (ride.status !== 'WAITING') {
        throw new AppError('Ride already in progress, cannot cancel', 400);
      }

      const stop = ride.stops.find(s => s.userId === request.userId);
      if (!stop) throw new AppError('Stop not found in ride', 500);

      await tx.rideStop.delete({ where: { id: stop.id } });

      await tx.rideStop.updateMany({
        where: { rideId: ride.id, stopSequence: { gt: stop.stopSequence } },
        data: { stopSequence: { decrement: 1 } },
      });

      const updatedRide = await tx.ride.update({
        where: { id: ride.id, version: ride.version },
        data: {
          totalPassengers: { decrement: request.passengers },
          totalLuggage: { decrement: request.luggage },
          version: { increment: 1 },
        },
      });

      await tx.rideRequest.update({
        where: { id: requestId },
        data: { status: 'CANCELLED', matchedRideId: null },
      });

      return { message: 'Cancelled successfully' };
    }, { isolationLevel: 'Serializable', maxWait: 5000, timeout: 10000 });
  }
}