import Center from '../models/Center.js';

// Get all centers
export const getAllCenters = async (req, res) => {
  try {
    const { city, state, page = 1, limit = 10 } = req.query;
    const query = {};
    
    if (city) query.city = new RegExp(city, 'i');
    if (state) query.state = new RegExp(state, 'i');

    const centers = await Center.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ centerName: 1 });

    const count = await Center.countDocuments(query);

    res.status(200).json({
      centers,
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
    const center = await Center.findById(req.params.id);
    
    if (!center) {
      return res.status(404).json({ error: 'Center not found' });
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
    res.status(201).json(center);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Update center
export const updateCenter = async (req, res) => {
  try {
    const center = await Center.findByIdAndUpdate(
      req.params.id,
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

// Delete center
export const deleteCenter = async (req, res) => {
  try {
    const center = await Center.findByIdAndDelete(req.params.id);
    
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
    
    const [center, studentCount, hostelCount, transactionCount] = await Promise.all([
      Center.findById(centerId),
      mongoose.model('Student').countDocuments({ center: centerId }),
      mongoose.model('Hostel').countDocuments({ center: centerId }),
      mongoose.model('Transaction').countDocuments({ center: centerId })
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