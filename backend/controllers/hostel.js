import HostelRoom from '../models/HostelRoom.js';
import Student from '../models/Student.js';

// Get all rooms for a specific center
export const getRooms = async (req, res, next) => {
  try {
    const { centerId } = req.query;
    const filter = centerId ? { centerId } : {};
    
    const rooms = await HostelRoom.find(filter).populate('allocations.studentId', 'fullName applicationId mobile');
    res.status(200).json({ success: true, data: rooms });
  } catch (error) {
    next(error);
  }
};

// Create a new room
export const createRoom = async (req, res, next) => {
  try {
    const { centerId, roomNumber, roomType, totalBeds } = req.body;
    
    const existingRoom = await HostelRoom.findOne({ centerId, roomNumber });
    if (existingRoom) {
      return res.status(400).json({ success: false, error: 'Room already exists in this center' });
    }

    const room = await HostelRoom.create({
      centerId,
      roomNumber,
      roomType,
      totalBeds,
      occupiedBeds: 0,
      allocations: []
    });

    res.status(201).json({ success: true, data: room });
  } catch (error) {
    next(error);
  }
};

// Auto Allocate Bed
export const allocateBed = async (req, res, next) => {
  try {
    const { studentId, roomType, centerId } = req.body;

    // Check if student exists and requested hostel facility
    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ success: false, error: 'Student not found' });
    if (!student.facilities.hostel) return res.status(400).json({ success: false, error: 'Student did not opt for Hostel facility' });

    // Check if student is already allocated
    const existingAllocation = await HostelRoom.findOne({ 'allocations.studentId': studentId });
    if (existingAllocation) {
      return res.status(400).json({ success: false, error: `Student already allocated to room ${existingAllocation.roomNumber}` });
    }

    // Find an empty room of the correct type
    const availableRoom = await HostelRoom.findOne({
      centerId,
      roomType,
      $expr: { $lt: ['$occupiedBeds', '$totalBeds'] }
    });

    if (!availableRoom) {
      return res.status(404).json({ success: false, error: 'No empty beds available in the requested category' });
    }

    // Find first empty bed slot
    const occupiedBedNumbers = availableRoom.allocations.map(a => a.bedNumber);
    let assignedBed = null;
    for (let i = 1; i <= availableRoom.totalBeds; i++) {
      const bedIdentifier = `B${i}`;
      if (!occupiedBedNumbers.includes(bedIdentifier)) {
        assignedBed = bedIdentifier;
        break;
      }
    }

    if (!assignedBed) return res.status(500).json({ success: false, error: 'Error finding bed logic' });

    // Allocate
    availableRoom.allocations.push({ bedNumber: assignedBed, studentId });
    availableRoom.occupiedBeds += 1;
    await availableRoom.save();

    res.status(200).json({
      success: true,
      message: `Successfully allocated Bed ${assignedBed} in Room ${availableRoom.roomNumber}`,
      data: availableRoom
    });
  } catch (error) {
    next(error);
  }
};

// Get students pending allocation (who opted for hostel but aren't in a room)
export const getPendingAllocations = async (req, res, next) => {
  try {
    // All students who want hostel
    const students = await Student.find({ 'facilities.hostel': true, isActive: true });
    
    // All current allocations
    const rooms = await HostelRoom.find();
    const allocatedStudentIds = rooms.flatMap(r => r.allocations.map(a => a.studentId.toString()));

    const pending = students.filter(s => !allocatedStudentIds.includes(s._id.toString()));

    res.status(200).json({ success: true, data: pending });
  } catch (error) {
    next(error);
  }
};
