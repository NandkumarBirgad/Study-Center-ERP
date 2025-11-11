import Hostel from '../models/Hostel.js';
import Mess from '../models/Mess.js';
import Student from '../models/Student.js';

// Get all hostels
export const getAllHostels = async (req, res) => {
  try {
    const { center, type, page = 1, limit = 10 } = req.query;
    const query = { deleted: false };
    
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
    const hostel = await Hostel.findOne({ _id: req.params.id, deleted: false })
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
    const hostel = await Hostel.findOneAndUpdate(
      { _id: req.params.id, deleted: false },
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

// Delete hostel (soft delete)
export const deleteHostel = async (req, res) => {
  try {
    const hostel = await Hostel.findByIdAndUpdate(
      req.params.id,
      { deleted: true },
      { new: true }
    );
    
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
    const hostels = await Hostel.find({ center: req.params.centerId, deleted: false })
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
    const hostels = await Hostel.find({ type, deleted: false })
      .populate('center', 'centerName city state')
      .sort({ name: 1 });
    
    res.status(200).json(hostels);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get hostel details with all related data
export const getHostelDetails = async (req, res) => {
  try {
    const hostelId = req.params.id;
    
    // Get hostel info
    const hostel = await Hostel.findOne({ _id: hostelId, deleted: false })
      .populate('center', 'centerName city state');
    
    if (!hostel) {
      return res.status(404).json({ error: 'Hostel not found' });
    }

    // Get all related data in parallel
    const [messes, stats] = await Promise.all([
      // Get mess facilities for this hostel
      Mess.find({ hostel: hostelId, deleted: false })
        .populate('center', 'centerName city state')
        .populate('hostel', 'name type')
        .sort({ messName: 1 }),
      
      // Get statistics
      Promise.all([
        Mess.countDocuments({ hostel: hostelId, deleted: false }),
        Student.countDocuments({ center: hostel.center._id, deleted: false }) // Students in the same center
      ])
    ]);

    res.status(200).json({
      hostel,
      statistics: {
        messes: stats[0],
        studentsInCenter: stats[1] // Students in the same center as this hostel
      },
      data: {
        messes
      }
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: error.message });
  }
};