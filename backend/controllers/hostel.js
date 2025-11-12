import Hostel from '../models/Hostel.js';
import Mess from '../models/Mess.js';
import Student from '../models/Student.js';
import { resolveCenterScope, ensureCenterScope } from '../utils/accessControl.js';

// Get all hostels
export const getAllHostels = async (req, res) => {
  try {
    const { center, type, page = 1, limit = 10 } = req.query;
    const query = { deleted: false };

    const scope = await resolveCenterScope(req);
    if (scope.denied) {
      return res.status(scope.status || 403).json({ error: scope.reason });
    }
    
    if (center) {
      query.center = center;
    }

    if (!scope.hasFullAccess) {
      const allowedCenters = scope.centerIds;
      if (query.center) {
        if (!allowedCenters.includes(query.center.toString())) {
          return res.status(403).json({ error: 'You are not authorized to access these hostels' });
        }
      } else {
        query.center = { $in: allowedCenters };
      }
    }
    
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

    const scopeCheck = await ensureCenterScope(req, hostel.center?._id || hostel.center);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({ error: scopeCheck.reason });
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

    const scopeCheck = await ensureCenterScope(req, hostelData.center);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({ error: scopeCheck.reason });
    }
    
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
    const existingHostel = await Hostel.findOne({ _id: req.params.id, deleted: false });
    if (!existingHostel) {
      return res.status(404).json({ error: 'Hostel not found' });
    }

    const targetCenterId = req.body.center || existingHostel.center;
    const scopeCheck = await ensureCenterScope(req, targetCenterId);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({ error: scopeCheck.reason });
    }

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
    const existingHostel = await Hostel.findById(req.params.id).select('center deleted');
    if (!existingHostel || existingHostel.deleted) {
      return res.status(404).json({ error: 'Hostel not found' });
    }

    const scopeCheck = await ensureCenterScope(req, existingHostel.center);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({ error: scopeCheck.reason });
    }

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
    const scopeCheck = await ensureCenterScope(req, req.params.centerId);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({ error: scopeCheck.reason });
    }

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
    const scope = await resolveCenterScope(req);
    if (scope.denied) {
      return res.status(scope.status || 403).json({ error: scope.reason });
    }

    const query = { type, deleted: false };
    if (!scope.hasFullAccess) {
      query.center = { $in: scope.centerIds };
    }

    const hostels = await Hostel.find(query)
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
    
    const hostel = await Hostel.findOne({ _id: hostelId, deleted: false })
      .populate('center', 'centerName city state');
    
    if (!hostel) {
      return res.status(404).json({ error: 'Hostel not found' });
    }

    const scopeCheck = await ensureCenterScope(req, hostel.center?._id || hostel.center);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({ error: scopeCheck.reason });
    }

    const [messes, students] = await Promise.all([
      Mess.find({ hostel: hostelId, deleted: false })
        .populate('center', 'centerName city state')
        .populate('hostel', 'name type')
        .sort({ messName: 1 }),
      Student.find({ hostel: hostelId, deleted: false })
        .populate('center', 'centerName city state')
        .populate('mess', 'messName status')
        .sort({ admissionDate: -1 })
    ]);

    res.status(200).json({
      hostel,
      statistics: {
        messes: messes.length,
        students: students.length,
        occupancyRate: hostel.capacity
          ? Math.round(((hostel.occupancy || 0) / hostel.capacity) * 100)
          : 0
      },
      data: {
        messes,
        students
      }
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: error.message });
  }
};