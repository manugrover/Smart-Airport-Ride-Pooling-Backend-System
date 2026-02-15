import { catchAsync, AppError } from '../utils/errors.js';

export class UserController {
  constructor(userRepository) {
    this.userRepository = userRepository;
  }

  createUser = catchAsync(async (req, res) => {
    const { name, email, phone } = req.body;
    const existing = await this.userRepository.findByEmail(email);
    if (existing) throw new AppError('Email already exists', 409);
    const user = await this.userRepository.create({ name, email, phone });
    res.status(201).json(user);
  });

  getUsers = catchAsync(async (req, res) => {
    const users = await this.userRepository.findAll();
    res.json(users);
  });
}