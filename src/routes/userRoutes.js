import express from 'express';

export const createUserRoutes = (userController) => {
  const router = express.Router();
  router.post('/', userController.createUser);
  router.get('/', userController.getUsers);
  return router;
};