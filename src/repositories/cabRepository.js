import prisma from '../config/database.js';
import { BaseRepository } from './baseRepository.js';

export class CabRepository extends BaseRepository {
  constructor() {
    super(prisma.cab);
  }

  async findAvailableCabs() {
    return this.model.findMany({
      where: { status: 'AVAILABLE' },
      include: {
        rides: {
          where: { status: 'WAITING' },
          include: { stops: { orderBy: { stopSequence: 'asc' } } },
        },
      },
    });
  }

  async findByIdWithRides(id) {
    return this.model.findUnique({
      where: { id },
      include: {
        rides: {
          where: { status: 'WAITING' },
          include: { stops: { orderBy: { stopSequence: 'asc' } } },
        },
      },
    });
  }
}