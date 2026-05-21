import Center from '../models/Center.js';

export const getCenters = async (req, res, next) => {
  try {
    const centers = await Center.find({ isActive: true });
    res.status(200).json({ success: true, data: centers });
  } catch (error) {
    next(error);
  }
};
