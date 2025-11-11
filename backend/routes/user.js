import express from 'express';
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getUsersByCenter,
  getUserDetails
} from '../controllers/user.js';

const router = express.Router();

// GET all users
router.get('/', getAllUsers);

// GET user details (must come before /:id)
router.get('/:id/details', getUserDetails);

// GET user by ID
router.get('/:id', getUserById);

// GET users by center
router.get('/center/:centerId', getUsersByCenter);

// CREATE new user
router.post('/', createUser);

// UPDATE user
router.put('/:id', updateUser);

// DELETE user
router.delete('/:id', deleteUser);

export default router;