import Center from '../models/Center.js';
import Student from '../models/Student.js';
import Hostel from '../models/Hostel.js';
import Mess from '../models/Mess.js';
import Transaction from '../models/Transaction.js';
import { ensureCenterCode } from '../utils/centerCode.js';
import { resolveCenterScope, ensureCenterScope } from '../utils/accessControl.js';
import { sendSuccess } from '../utils/responseHandler.js';

export const getPublicCenters = async (req, res) => {
  try {
    const centers = await Center.find({ deleted: false })
      .select('centerName city state centerCode')
      .sort({ centerName: 1 });

    return sendSuccess(res, 'Centers fetched successfully', { centers });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Get all centers
export const getAllCenters = async (req, res) => {
  try {
    const { city, state, page = 1, limit = 10 } = req.query;
    const query = { deleted: false };

    const scope = await resolveCenterScope(req);
    if (scope.denied) {
      return res
        .status(scope.status || 403)
        .json({ error: scope.reason });
    }
    if (!scope.hasFullAccess) {
      query._id = { $in: scope.centerIds };
    }
    
    if (city) query.city = new RegExp(city, 'i');
    if (state) query.state = new RegExp(state, 'i');

    const centers = await Center.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ centerName: 1 });

    const centersWithCounts = await Promise.all(
      centers.map(async (center) => {
        const studentCount = await Student.countDocuments({
          center: center._id,
          deleted: false
        });
        const hostelCount = await Hostel.countDocuments({
          center: center._id,
          deleted: false
        });
        const messCount = await Mess.countDocuments({
          center: center._id,
          deleted: false
        });

        return {
          ...center.toObject(),
          studentCount,
          hostelCount,
          messCount
        };
      })
    );

    const count = await Center.countDocuments(query);

    res.status(200).json({
      centers: centersWithCounts,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: error.message });
  }
};

// Get center by ID
export const getCenterById = async (req, res) => {
  try {
    const center = await Center.findOne({ _id: req.params.id, deleted: false });
    
    if (!center) {
      return res.status(404).json({ error: 'Center not found' });
    }

    const scopeCheck = await ensureCenterScope(req, center._id);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({ error: scopeCheck.reason });
    }
    
    res.status(200).json(center);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create new center
export const createCenter = async (req, res) => {
  try {
    const { centerName, city, state } = req.body;

    const center = new Center({
      centerName,
      city,
      state
    });

    await center.save();
    await ensureCenterCode(center._id);

    const responseCenter = await Center.findById(center._id);
    res.status(201).json(responseCenter);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Update center
export const updateCenter = async (req, res) => {
  try {
    const scope = await resolveCenterScope(req);
    if (scope.denied) {
      return res
        .status(scope.status || 403)
        .json({ error: scope.reason });
    }
    if (!scope.hasFullAccess && !scope.centerIds.includes(req.params.id)) {
      return res.status(403).json({ error: 'You are not authorized to update this center' });
    }

    const center = await Center.findOneAndUpdate(
      { _id: req.params.id, deleted: false },
      req.body,
      { new: true, runValidators: true }
    );

    if (!center) {
      return res.status(404).json({ error: 'Center not found' });
    }

    res.status(200).json(center);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Delete center (soft delete)
export const deleteCenter = async (req, res) => {
  try {
    const scope = await resolveCenterScope(req);
    if (scope.denied) {
      return res
        .status(scope.status || 403)
        .json({ error: scope.reason });
    }
    if (!scope.hasFullAccess) {
      return res
        .status(403)
        .json({ error: 'Only administrators can delete centers' });
    }

    const center = await Center.findByIdAndUpdate(
      req.params.id,
      { deleted: true },
      { new: true }
    );
    
    if (!center) {
      return res.status(404).json({ error: 'Center not found' });
    }

    res.status(200).json({ message: 'Center deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get center statistics
export const getCenterStats = async (req, res) => {
  try {
    const centerId = req.params.id;

    const scopeCheck = await ensureCenterScope(req, centerId);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({ error: scopeCheck.reason });
    }
    
    const [center, studentCount, hostelCount, transactionCount] = await Promise.all([
      Center.findOne({ _id: centerId, deleted: false }),
      Student.countDocuments({ center: centerId, deleted: false }),
      Hostel.countDocuments({ center: centerId, deleted: false }),
      Transaction.countDocuments({ center: centerId, deleted: false })
    ]);

    if (!center) {
      return res.status(404).json({ error: 'Center not found' });
    }

    res.status(200).json({
      center,
      statistics: {
        students: studentCount,
        hostels: hostelCount,
        transactions: transactionCount
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get center details with all related data
export const getCenterDetails = async (req, res) => {
  try {
    const centerId = req.params.id;

    const scopeCheck = await ensureCenterScope(req, centerId);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({ error: scopeCheck.reason });
    }
    
    // Get center info
    const center = await Center.findOne({ _id: centerId, deleted: false });
    
    if (!center) {
      return res.status(404).json({ error: 'Center not found' });
    }

    // Get all related data in parallel
  const [students, hostels, messes, transactions, stats] = await Promise.all([
      // Get students with populated center
      Student.find({ center: centerId, deleted: false })
      .populate('center', 'centerName city state')
      .populate('hostel', 'name type')
      .populate('mess', 'messName status')
        .sort({ admissionDate: -1 })
        .limit(50), // Limit to recent 50 for performance
      
      // Get hostels with populated center
      Hostel.find({ center: centerId, deleted: false })
        .populate('center', 'centerName city state')
        .sort({ name: 1 }),
      
      // Get mess facilities with populated center and hostel
      Mess.find({ center: centerId, deleted: false })
        .populate('center', 'centerName city state')
        .populate('hostel', 'name type')
        .sort({ messName: 1 }),
      
      // Get recent transactions with populated data
      Transaction.find({ center: centerId, deleted: false })
        .populate('center', 'centerName city state')
        .populate('admission', 'rscNumber studentName')
        .sort({ date: -1 })
        .limit(50), // Limit to recent 50 for performance
      
      // Get statistics
      Promise.all([
        Student.countDocuments({ center: centerId, deleted: false }),
        Hostel.countDocuments({ center: centerId, deleted: false }),
        Mess.countDocuments({ center: centerId, deleted: false }),
        Transaction.countDocuments({ center: centerId, deleted: false })
      ])
    ]);

    // Calculate transaction summary
    const transactionSummary = await Transaction.aggregate([
      { $match: { center: centerId, deleted: false } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);

    const summary = {
      credit: { total: 0, count: 0 },
      debit: { total: 0, count: 0 },
      balance: 0
    };

    transactionSummary.forEach(item => {
      if (item._id === 'CREDIT') {
        summary.credit = { total: item.total, count: item.count };
      } else if (item._id === 'DEBIT') {
        summary.debit = { total: item.total, count: item.count };
      }
    });

    summary.balance = summary.credit.total - summary.debit.total;

    res.status(200).json({
      center,
      statistics: {
        students: stats[0],
        hostels: stats[1],
        messes: stats[2],
        transactions: stats[3]
      },
      transactionSummary: summary,
      data: {
        students,
        hostels,
        messes,
        transactions
      }
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: error.message });
  }
};