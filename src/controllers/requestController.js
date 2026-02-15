import { validateRequest } from '../utils/validators.js';
import { AppError, catchAsync } from '../utils/errors.js';

export class RequestController {
  constructor(matchingService, cancellationService, requestRepository) {
    this.matchingService = matchingService;
    this.cancellationService = cancellationService;
    this.requestRepository = requestRepository;
  }

  createRequest = catchAsync(async (req, res) => {
    const validated = validateRequest(req.body);
    const request = await this.requestRepository.create(validated);

    try {
      const ride = await this.matchingService.matchRequest({ ...validated, id: request.id });
      res.status(201).json({ request, ride, message: 'Matched successfully' });
    } catch (error) {
      await this.requestRepository.update(request.id, { status: 'CANCELLED' });
      throw new AppError('Matching failed: ' + error.message, 503);
    }
  });

  getRequest = catchAsync(async (req, res) => {
    const request = await this.requestRepository.findById(req.params.id);
    if (!request) throw new AppError('Request not found', 404);
    res.json(request);
  });

  cancelRequest = catchAsync(async (req, res) => {
    const result = await this.cancellationService.cancelRequest(req.params.id);
    res.json(result);
  });
}