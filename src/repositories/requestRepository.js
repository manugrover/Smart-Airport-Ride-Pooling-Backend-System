import prisma from '../config/database.js';
import { BaseRepository } from './baseRepository.js';

export class RequestRepository extends BaseRepository {
  constructor() {
    super(prisma.rideRequest);
  }

  async countPending() {
    return this.model.count({ where: { status: 'PENDING' } });
  }

  async findByIdWithRide(id) {
    return this.model.findUnique({
      where: { id },
      include: { matchedRide: true },
    });
  }
}