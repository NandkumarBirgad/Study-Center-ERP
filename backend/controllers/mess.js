import Mess from '../models/Mess.js';
import Student from '../models/Student.js';
import { resolveCenterScope, ensureCenterScope } from '../utils/accessControl.js';

// Get all mess facilities
export const getAllMess = async (req, res) => {
  try {
    const { center, hostel, page = 1, limit = 10 } = req.query;
    const query = { deleted: false };

    const scope = await resolveCenterScope(req);
    if (scope.denied) {
      return res.status(scope.status || 403).json({ error: scope.reason });
    }

    if (center) {
      query.center = center;
    }
    if (hostel) query.hostel = hostel;

    if (!scope.hasFullAccess) {
      const allowedCenters = scope.centerIds;
      if (query.center) {
        if (!allowedCenters.includes(query.center.toString())) {
          return res.status(403).json({ error: 'You are not authorized to access this center' });
        }
      } else {
        query.center = { $in: allowedCenters };
      }
    }

    const messFacilities = await Mess.find(query)
      .populate('center', 'centerName city state')
      .populate('hostel', 'name type')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ messName: 1 });

    const count = await Mess.countDocuments(query);

    res.status(200).json({
      messFacilities,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get mess by ID
export const getMessById = async (req, res) => {
  try {
    const mess = await Mess.findOne({ _id: req.params.id, deleted: false })
      .populate('center', 'centerName city state')
      .populate('hostel', 'name type');
    
    if (!mess) {
      return res.status(404).json({ error: 'Mess not found' });
    }

    const scopeCheck = await ensureCenterScope(req, mess.center?._id || mess.center);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({ error: scopeCheck.reason });
    }
    
    res.status(200).json(mess);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create new mess
export const createMess = async (req, res) => {
  try {
    const messData = req.body;

    const scopeCheck = await ensureCenterScope(req, messData.center);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({ error: scopeCheck.reason });
    }

    const mess = new Mess(messData);
    await mess.save();
    
    const populatedMess = await Mess.findById(mess._id)
      .populate('center', 'centerName city state')
      .populate('hostel', 'name type');

    res.status(201).json(populatedMess);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Update mess
export const updateMess = async (req, res) => {
  try {
    const existingMess = await Mess.findOne({ _id: req.params.id, deleted: false });
    if (!existingMess) {
      return res.status(404).json({ error: 'Mess not found' });
    }

    const targetCenterId = req.body.center || existingMess.center;
    const scopeCheck = await ensureCenterScope(req, targetCenterId);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({ error: scopeCheck.reason });
    }

    const mess = await Mess.findOneAndUpdate(
      { _id: req.params.id, deleted: false },
      req.body,
      { new: true, runValidators: true }
    )
      .populate('center', 'centerName city state')
      .populate('hostel', 'name type');

    if (!mess) {
      return res.status(404).json({ error: 'Mess not found' });
    }

    res.status(200).json(mess);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Delete mess (soft delete)
export const deleteMess = async (req, res) => {
  try {
    const existingMess = await Mess.findById(req.params.id).select('center deleted');
    if (!existingMess || existingMess.deleted) {
      return res.status(404).json({ error: 'Mess not found' });
    }

    const scopeCheck = await ensureCenterScope(req, existingMess.center);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({ error: scopeCheck.reason });
    }

    const mess = await Mess.findByIdAndUpdate(
      req.params.id,
      { deleted: true },
      { new: true }
    );
    
    if (!mess) {
      return res.status(404).json({ error: 'Mess not found' });
    }

    res.status(200).json({ message: 'Mess deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get mess facilities by center
export const getMessByCenter = async (req, res) => {
  try {
    const scopeCheck = await ensureCenterScope(req, req.params.centerId);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({ error: scopeCheck.reason });
    }

    const messFacilities = await Mess.find({ center: req.params.centerId, deleted: false })
      .populate('center', 'centerName city state')
      .populate('hostel', 'name type')
      .sort({ messName: 1 });
    
    res.status(200).json(messFacilities);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get mess facilities by hostel
export const getMessByHostel = async (req, res) => {
  try {
    const scope = await resolveCenterScope(req);
    if (scope.denied) {
      return res.status(scope.status || 403).json({ error: scope.reason });
    }

    const query = { hostel: req.params.hostelId, deleted: false };
    if (!scope.hasFullAccess) {
      query.center = { $in: scope.centerIds };
    }

    const messFacilities = await Mess.find(query)
      .populate('center', 'centerName city state')
      .populate('hostel', 'name type')
      .sort({ messName: 1 });
    
    res.status(200).json(messFacilities);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get mess details with all related data
export const getMessDetails = async (req, res) => {
  try {
    const messId = req.params.id;
    
    const mess = await Mess.findOne({ _id: messId, deleted: false })
      .populate('center', 'centerName city state')
      .populate('hostel', 'name type address capacity occupancy');
    
    if (!mess) {
      return res.status(404).json({ error: 'Mess not found' });
    }

    const scopeCheck = await ensureCenterScope(req, mess.center?._id || mess.center);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({ error: scopeCheck.reason });
    }

    const students = await Student.find({ mess: messId, deleted: false })
      .populate('center', 'centerName city state')
      .populate('hostel', 'name type')
      .sort({ admissionDate: -1 });

    res.status(200).json({
      mess,
      students,
      statistics: {
        students: students.length
      }
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: error.message });
  }
};