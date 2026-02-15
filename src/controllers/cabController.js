import { catchAsync } from '../utils/errors.js';

export class CabController {
  constructor(cabRepository) {
    this.cabRepository = cabRepository;
  }

  createCab = catchAsync(async (req, res) => {
    const { licensePlate, capacitySeats, capacityLuggage } = req.body;
    const cab = await this.cabRepository.create({ licensePlate, capacitySeats, capacityLuggage });
    res.status(201).json(cab);
  });

  getCabs = catchAsync(async (req, res) => {
    const cabs = await this.cabRepository.findAll();
    res.json(cabs);
  });
}