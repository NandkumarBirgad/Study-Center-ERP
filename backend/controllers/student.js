import Student from "../models/Student.js";
import Transaction from "../models/Transaction.js";

// Get all students
export const getAllStudents = async (req, res) => {
  try {
    const { center, rscNumber, studentName, page = 1, limit = 10 } = req.query;
    const query = { deleted: false };

    if (center) query.center = center;
    if (rscNumber) query.rscNumber = new RegExp(rscNumber, "i");
    if (studentName) query.studentName = new RegExp(studentName, "i");

    const students = await Student.find(query)
      .populate("center", "centerName city state")
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ admissionDate: -1 });

    const count = await Student.countDocuments(query);

    res.status(200).json({
      students,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get student by ID
export const getStudentById = async (req, res) => {
  try {
    const student = await Student.findOne({ _id: req.params.id, deleted: false }).populate(
      "center",
      "centerName city state"
    );

    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    res.status(200).json(student);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get student by RSC number
export const getStudentByRSC = async (req, res) => {
  try {
    const student = await Student.findOne({
      rscNumber: req.params.rscNumber,
      deleted: false
    }).populate("center", "centerName city state");

    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    res.status(200).json(student);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create new student
export const createStudent = async (req, res) => {
  try {
    const studentData = req.body;

    const currentYear = new Date().getFullYear();
    const yearPrefix = currentYear.toString();

    const latestStudent = await Student.findOne({
      rscNumber: new RegExp(`^${yearPrefix}`),
      deleted: false
    })
      .sort({ rscNumber: -1 })
      .select("rscNumber");

    let sequentialNumber = 1;

    if (latestStudent && latestStudent.rscNumber) {
      const lastSequence = parseInt(latestStudent.rscNumber.slice(-6));
      sequentialNumber = lastSequence + 1;
    }

    const paddedNumber = sequentialNumber.toString().padStart(6, "0");
    studentData.rscNumber = `${yearPrefix}${paddedNumber}`;

    const student = new Student(studentData);
    await student.save();

    const populatedStudent = await Student.findById(student._id).populate(
      "center",
      "centerName city state"
    );

    res.status(201).json(populatedStudent);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Update student
export const updateStudent = async (req, res) => {
  try {
    const student = await Student.findOneAndUpdate(
      { _id: req.params.id, deleted: false },
      req.body,
      { new: true, runValidators: true }
    ).populate("center", "centerName city state");

    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    res.status(200).json(student);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Delete student (soft delete)
export const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      { deleted: true },
      { new: true }
    );

    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    res.status(200).json({ message: "Student deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get students by center
export const getStudentsByCenter = async (req, res) => {
  try {
    const students = await Student.find({ center: req.params.centerId, deleted: false })
      .populate("center", "centerName city state")
      .sort({ admissionDate: -1 });

    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Add address to student
export const addAddress = async (req, res) => {
  try {
    const { addressType, addressLine } = req.body;

    const student = await Student.findOne({ _id: req.params.id, deleted: false });
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    student.addresses.push({ addressType, addressLine });
    await student.save();

    res.status(200).json(student);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Remove address from student
export const removeAddress = async (req, res) => {
  try {
    const student = await Student.findOne({ _id: req.params.id, deleted: false });
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    student.addresses.id(req.params.addressId).remove();
    await student.save();

    res.status(200).json(student);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Get student details with all related data
export const getStudentDetails = async (req, res) => {
  try {
    const studentId = req.params.id;
    
    // Get student info
    const student = await Student.findOne({ _id: studentId, deleted: false })
      .populate("center", "centerName city state");
    
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    // Get related transactions
    const transactions = await Transaction.find({ 
      admission: studentId, 
      deleted: false 
    })
      .populate('center', 'centerName city state')
      .sort({ date: -1 })
      .limit(50);

    const transactionCount = await Transaction.countDocuments({ 
      admission: studentId, 
      deleted: false 
    });

    res.status(200).json({
      student,
      statistics: {
        transactions: transactionCount
      },
      data: {
        transactions
      }
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: error.message });
  }
};
