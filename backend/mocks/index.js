import mongoose from "../config/db.js";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

// MODELS
import Center from "../models/Center.js";
import Hostel from "../models/Hostel.js";
import Mess from "../models/Mess.js";
import Student from "../models/Student.js";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";

dotenv.config();

const seedDatabase = async () => {
  try {
    console.log("🚀 Starting database seeding...");
    await Promise.all([
      Center.deleteMany({}),
      Hostel.deleteMany({}),
      Mess.deleteMany({}),
      Student.deleteMany({}),
      Transaction.deleteMany({}),
      User.deleteMany({}),
    ]);
    console.log("🧹 Cleared existing data");

    // 1️⃣ CENTERS
    const centersData = [
      { centerName: "Ch. Sambhajinagar", city: "Aurangabad", state: "Maharashtra" },
      { centerName: "Amravati", city: "Amravati", state: "Maharashtra" },
      { centerName: "Latur", city: "Latur", state: "Maharashtra" },
    ];
    const centers = await Center.insertMany(centersData);
    console.log(`🏢 Seeded ${centers.length} centers`);

    // 2️⃣ USERS
    const hashedPassword = await bcrypt.hash("admin123", 10);
    const usersData = [
      {
        firstName: "Super",
        lastName: "Admin",
        email: "admin@hms.com",
        password: hashedPassword,
        role: "ADMIN",
      },
      {
        firstName: "Amit",
        lastName: "Sharma",
        email: "amit@hms.com",
        password: hashedPassword,
        role: "CENTER_ADMIN",
        center: centers[0]._id,
        phone: "9998887770",
      },
      {
        firstName: "Sneha",
        lastName: "Patil",
        email: "sneha@hms.com",
        password: hashedPassword,
        role: "ACCOUNTANT",
        center: centers[1]._id,
        phone: "9998887771",
      },
      {
        firstName: "Rajesh",
        lastName: "Deshmukh",
        email: "rajesh@hms.com",
        password: hashedPassword,
        role: "STAFF",
        center: centers[2]._id,
        phone: "9998887772",
      },
      {
        firstName: "Anita",
        lastName: "Kulkarni",
        email: "anita@hms.com",
        password: hashedPassword,
        role: "DONOR",
        phone: "9998887773",
      },
    ];
    const users = await User.insertMany(usersData);
    console.log(`👥 Seeded ${users.length} users`);

    // 3️⃣ HOSTELS
    const hostelsData = [
      {
        name: "Boys Hostel A",
        center: centers[0]._id,
        type: "Boys",
        address: "Aurangabad Campus, Near Library Block",
        capacity: 100,
        occupancy: 60,
      },
      {
        name: "Girls Hostel B",
        center: centers[1]._id,
        type: "Girls",
        address: "Amravati Campus, Behind Science Building",
        capacity: 80,
        occupancy: 50,
      },
      {
        name: "Common Hostel C",
        center: centers[2]._id,
        type: "Other",
        address: "Latur Campus, Opposite Sports Complex",
        capacity: 120,
        occupancy: 75,
      },
    ];
    const hostels = await Hostel.insertMany(hostelsData);
    console.log(`🏨 Seeded ${hostels.length} hostels`);

    // 4️⃣ MESSES
    const messData = [
      {
        messName: "Mess Alpha",
        addresses: "Aurangabad Campus",
        center: centers[0]._id,
        hostel: hostels[0]._id,
        capacity: 80,
        monthlyFee: 2500,
        status: "ACTIVE",
      },
      {
        messName: "Mess Beta",
        addresses: "Amravati Campus",
        center: centers[1]._id,
        hostel: hostels[1]._id,
        capacity: 60,
        monthlyFee: 2300,
        status: "ACTIVE",
      },
      {
        messName: "Mess Gamma",
        addresses: "Latur Campus",
        center: centers[2]._id,
        hostel: hostels[2]._id,
        capacity: 100,
        monthlyFee: 2600,
        status: "INACTIVE",
      },
    ];
    const messes = await Mess.insertMany(messData);
    console.log(`🍽️ Seeded ${messes.length} messes`);

    // 5️⃣ STUDENTS
    const studentsData = [
      {
        rscNumber: "2025000001",
        center: centers[0]._id,
        studentName: "Rohit Patil",
        mobileNumber: "9876543210",
        dob: new Date("2003-05-14"),
        addresses: [{ addressType: "HOME", addressLine: "Aurangabad City" }],
      },
      {
        rscNumber: "2025000002",
        center: centers[1]._id,
        studentName: "Priya Deshmukh",
        mobileNumber: "8765432109",
        dob: new Date("2002-09-20"),
        addresses: [{ addressType: "HOME", addressLine: "Amravati City" }],
      },
      {
        rscNumber: "2025000003",
        center: centers[2]._id,
        studentName: "Aditya Kale",
        mobileNumber: "7654321098",
        dob: new Date("2004-01-30"),
        addresses: [{ addressType: "HOME", addressLine: "Latur City" }],
      },
    ];
    const students = await Student.insertMany(studentsData);
    console.log(`🎓 Seeded ${students.length} students`);

    // 6️⃣ TRANSACTIONS
    const transactionData = [
      {
        details: "Student Fee Payment",
        type: "CREDIT",
        category: "Student fees",
        amount: 10000,
        remark: "Admission fees",
        center: centers[0]._id,
        admission: students[0]._id,
      },
      {
        details: "Electricity Bill",
        type: "DEBIT",
        category: "Light Bill",
        amount: 2500,
        remark: "Monthly light bill",
        center: centers[1]._id,
      },
      {
        details: "Donation Received",
        type: "CREDIT",
        category: "Alumni",
        amount: 15000,
        remark: "Alumni contribution",
        center: centers[2]._id,
      },
    ];
    const transactions = await Transaction.insertMany(transactionData);
    console.log(`💰 Seeded ${transactions.length} transactions`);

    console.log("\n✅ Database seeding complete!");
    console.log("⚠️  Reminder: Change the admin password after first login.");
  } catch (err) {
    console.error("❌ Error seeding database:", err);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 MongoDB connection closed");
    process.exit(0);
  }
};

seedDatabase();
