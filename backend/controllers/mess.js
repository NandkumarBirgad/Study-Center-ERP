import Mess from '../models/Mess.js';

// Get all mess facilities
export const getAllMess = async (req, res) => {
  try {
    const { center, hostel, page = 1, limit = 10 } = req.query;
    const query = { deleted: false };
    
    if (center) query.center = center;
    if (hostel) query.hostel = hostel;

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
    
    res.status(200).json(mess);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create new mess
export const createMess = async (req, res) => {
  try {
    const messData = req.body;
    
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
    const messFacilities = await Mess.find({ hostel: req.params.hostelId, deleted: false })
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
    
    // Get mess info with populated center and hostel
    const mess = await Mess.findOne({ _id: messId, deleted: false })
      .populate('center', 'centerName city state')
      .populate('hostel', 'name type address capacity occupancy');
    
    if (!mess) {
      return res.status(404).json({ error: 'Mess not found' });
    }

    res.status(200).json({
      mess
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: error.message });
  }
};