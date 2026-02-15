import express from 'express';

export const createRequestRoutes = (requestController) => {
  const router = express.Router();
  router.post('/', requestController.createRequest);
  router.get('/:id', requestController.getRequest);
  router.delete('/:id/cancel', requestController.cancelRequest);
  return router;
};