import Hostel from '../models/Hostel.js';

// Get all hostels
export const getAllHostels = async (req, res) => {
  try {
    const { center, type, page = 1, limit = 10 } = req.query;
    const query = {};
    
    if (center) query.center = center;
    if (type) query.type = type;

    const hostels = await Hostel.find(query)
      .populate('center', 'centerName city state')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ name: 1 });

    const count = await Hostel.countDocuments(query);

    res.status(200).json({
      hostels,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get hostel by ID
export const getHostelById = async (req, res) => {
  try {
    const hostel = await Hostel.findById(req.params.id)
      .populate('center', 'centerName city state');
    
    if (!hostel) {
      return res.status(404).json({ error: 'Hostel not found' });
    }
    
    res.status(200).json(hostel);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create new hostel
export const createHostel = async (req, res) => {
  try {
    const hostelData = req.body;
    
    const hostel = new Hostel(hostelData);
    await hostel.save();
    
    const populatedHostel = await Hostel.findById(hostel._id)
      .populate('center', 'centerName city state');

    res.status(201).json(populatedHostel);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: 'Hostel with this name already exists in the center' });
    }
    res.status(400).json({ error: error.message });
  }
};

// Update hostel
export const updateHostel = async (req, res) => {
  try {
    const hostel = await Hostel.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('center', 'centerName city state');

    if (!hostel) {
      return res.status(404).json({ error: 'Hostel not found' });
    }

    res.status(200).json(hostel);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: 'Hostel with this name already exists in the center' });
    }
    res.status(400).json({ error: error.message });
  }
};

// Delete hostel
export const deleteHostel = async (req, res) => {
  try {
    const hostel = await Hostel.findByIdAndDelete(req.params.id);
    
    if (!hostel) {
      return res.status(404).json({ error: 'Hostel not found' });
    }

    res.status(200).json({ message: 'Hostel deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get hostels by center
export const getHostelsByCenter = async (req, res) => {
  try {
    const hostels = await Hostel.find({ center: req.params.centerId })
      .populate('center', 'centerName city state')
      .sort({ name: 1 });
    
    res.status(200).json(hostels);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get hostels by type
export const getHostelsByType = async (req, res) => {
  try {
    const { type } = req.params;
    const hostels = await Hostel.find({ type })
      .populate('center', 'centerName city state')
      .sort({ name: 1 });
    
    res.status(200).json(hostels);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};