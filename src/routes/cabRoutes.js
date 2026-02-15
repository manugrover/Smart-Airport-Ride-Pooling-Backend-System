import express from 'express';

export const createCabRoutes = (cabController) => {
  const router = express.Router();
  router.post('/', cabController.createCab);
  router.get('/', cabController.getCabs);
  return router;
};