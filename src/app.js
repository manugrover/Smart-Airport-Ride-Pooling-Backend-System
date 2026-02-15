import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { errorHandler } from './middleware/errorHandler.js';

// Repositories
import { UserRepository } from './repositories/userRepository.js';
import { CabRepository } from './repositories/cabRepository.js';
import { RideRepository } from './repositories/rideRepository.js';
import { RequestRepository } from './repositories/requestRepository.js';

// Services
import { MatchingService } from './services/matchingService.js';
import { CancellationService } from './services/cancellationService.js';
import { PricingService } from './services/pricingService.js';
import { DefaultPricingStrategy } from './services/defaultPricingStrategy.js';

// Controllers
import { UserController } from './controllers/userController.js';
import { CabController } from './controllers/cabController.js';
import { RequestController } from './controllers/requestController.js';

// Routes
import { createUserRoutes } from './routes/userRoutes.js';
import { createCabRoutes } from './routes/cabRoutes.js';
import { createRequestRoutes } from './routes/requestRoutes.js';

dotenv.config();

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());

// Instantiate repositories
const userRepository = new UserRepository();
const cabRepository = new CabRepository();
const rideRepository = new RideRepository();
const requestRepository = new RequestRepository();

// Instantiate services with dependencies
const pricingStrategy = new DefaultPricingStrategy(
  parseFloat(process.env.BASE_FARE) || 5,
  parseFloat(process.env.PER_KM_RATE) || 2
);
const pricingService = new PricingService(pricingStrategy); // though not used in matching currently

const matchingService = new MatchingService(cabRepository, rideRepository, requestRepository);
const cancellationService = new CancellationService(requestRepository, rideRepository);

// Instantiate controllers
const userController = new UserController(userRepository);
const cabController = new CabController(cabRepository);
const requestController = new RequestController(matchingService, cancellationService, requestRepository);

// Register routes
app.use('/api/users', createUserRoutes(userController));
app.use('/api/cabs', createCabRoutes(cabController));
app.use('/api/requests', createRequestRoutes(requestController));

app.get('/health', (req, res) => res.send('OK'));

app.use(errorHandler);

export default app;