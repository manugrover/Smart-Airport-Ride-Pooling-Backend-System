import prisma from '../config/database.js';
import { BaseRepository } from './baseRepository.js';

export class RideRepository extends BaseRepository {
  constructor() {
    super(prisma.ride);
  }

  async findByIdWithStops(id) {
    return this.model.findUnique({
      where: { id },
      include: { stops: { orderBy: { stopSequence: 'asc' } } },
    });
  }

  async updateWithVersion(id, data, version) {
    return this.model.update({
      where: { id, version },
      data: { ...data, version: { increment: 1 } },
    });
  }

  async addStop(rideId, stopData, sequence) {
    return prisma.rideStop.create({
      data: {
        rideId,
        ...stopData,
        stopSequence: sequence,
      },
    });
  }

  async shiftStops(rideId, fromSequence) {
    return prisma.rideStop.updateMany({
      where: { rideId, stopSequence: { gte: fromSequence } },
      data: { stopSequence: { increment: 1 } },
    });
  }

  async removeStop(stopId) {
    return prisma.rideStop.delete({ where: { id: stopId } });
  }

  async decrementStopsAfter(rideId, afterSequence) {
    return prisma.rideStop.updateMany({
      where: { rideId, stopSequence: { gt: afterSequence } },
      data: { stopSequence: { decrement: 1 } },
    });
  }
}