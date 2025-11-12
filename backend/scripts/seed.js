import mongoose from "../config/db.js";
import User from "../models/User.js";
import Center from "../models/Center.js";
import Hostel from "../models/Hostel.js";
import Mess from "../models/Mess.js";
import Student from "../models/Student.js";
import Transaction from "../models/Transaction.js";
import { ensureCenterCode } from "../utils/centerCode.js";
import { generateRSCNumber } from "../utils/rscGenerator.js";
import { generatePRN } from "../utils/prnGenerator.js";

import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

const seedDatabase = async () => {
  try {
    console.log("🌱 Starting database seed...");

    // Clear existing data (optional - comment out in production)
    await Promise.all([
      User.deleteMany({}),
      Center.deleteMany({}),
      Hostel.deleteMany({}),
      Mess.deleteMany({}),
      Student.deleteMany({}),
      Transaction.deleteMany({})
    ]);

    // Create Admin User
    const adminPassword = await bcrypt.hash("admin123", 10);
    const admin = await User.findOneAndUpdate(
      { email: "admin@eduportal.com" },
      {
        firstName: "Admin",
        lastName: "User",
        email: "admin@eduportal.com",
        password: adminPassword,
        role: "ADMIN",
        phone: "1234567890",
      },
      { upsert: true, new: true }
    );
    console.log("✅ Admin user created:", admin.email);

    // Create Accountant
    const accountantPassword = await bcrypt.hash("accountant123", 10);
    const accountant = await User.findOneAndUpdate(
      { email: "accountant@eduportal.com" },
      {
        firstName: "Accountant",
        lastName: "User",
        email: "accountant@eduportal.com",
        password: accountantPassword,
        role: "ACCOUNTANT",
        phone: "1234567891",
      },
      { upsert: true, new: true }
    );
    console.log("✅ Accountant user created:", accountant.email);

    // Create Centers
    const centers = [
      {
        centerName: "Delhi Center",
        city: "New Delhi",
        state: "Delhi",
        centerCode: "0001"
      },
      {
        centerName: "Mumbai Center",
        city: "Mumbai",
        state: "Maharashtra",
        centerCode: "0002"
      },
      {
        centerName: "Bangalore Center",
        city: "Bangalore",
        state: "Karnataka",
        centerCode: "0003"
      },
    ];

    const createdCenters = [];
    for (const centerData of centers) {
      const center = await Center.findOneAndUpdate(
        { centerName: centerData.centerName },
        centerData,
        { upsert: true, new: true }
      );
      await ensureCenterCode(center._id);
      createdCenters.push(center);
      console.log(`✅ Center created: ${center.centerName}`);
    }

    // Create Center Admin for first center
    const centerAdminPassword = await bcrypt.hash("centeradmin123", 10);
    const centerAdmin = await User.findOneAndUpdate(
      { email: "centeradmin@eduportal.com" },
      {
        firstName: "Center",
        lastName: "Admin",
        email: "centeradmin@eduportal.com",
        password: centerAdminPassword,
        role: "CENTER_ADMIN",
        center: createdCenters[0]._id,
        phone: "1234567892",
      },
      { upsert: true, new: true }
    );
    console.log("✅ Center Admin created:", centerAdmin.email);

    if (createdCenters[0]) {
      const updatedAccountant = await User.findOneAndUpdate(
        { email: "accountant@eduportal.com" },
        { center: createdCenters[0]._id },
        { new: true }
      );
      if (updatedAccountant?.center) {
        console.log(
          `🔁 Accountant assigned to center: ${createdCenters[0].centerName}`
        );
      }
    }

    // Create Hostels
    const hostels = [
      {
        name: "Boys Hostel A",
        center: createdCenters[0]._id,
        type: "Boys",
        address: "123 Hostel Street, New Delhi",
        capacity: 50,
        occupancy: 0,
      },
      {
        name: "Girls Hostel A",
        center: createdCenters[0]._id,
        type: "Girls",
        address: "456 Hostel Street, New Delhi",
        capacity: 40,
        occupancy: 0,
      },
      {
        name: "Boys Hostel B",
        center: createdCenters[1]._id,
        type: "Boys",
        address: "789 Hostel Street, Mumbai",
        capacity: 60,
        occupancy: 0,
      },
    ];

    const hostelMap = {};
    for (const hostelData of hostels) {
      const hostel = await Hostel.findOneAndUpdate(
        { name: hostelData.name, center: hostelData.center },
        hostelData,
        { upsert: true, new: true }
      );
      hostelMap[hostel.name] = hostel;
      console.log(`✅ Hostel created: ${hostel.name}`);
    }

    // Create Mess Facilities
    const messes = [
      {
        messName: "Main Mess",
        addresses: "123 Mess Street, New Delhi",
        center: createdCenters[0]._id,
        hostel: hostelMap["Boys Hostel A"]?._id || null,
        capacity: 100,
        monthlyFee: 3000,
        status: "ACTIVE",
      },
      {
        messName: "Secondary Mess",
        addresses: "456 Mess Street, New Delhi",
        center: createdCenters[0]._id,
        hostel: hostelMap["Girls Hostel A"]?._id || null,
        capacity: 80,
        monthlyFee: 2800,
        status: "ACTIVE",
      },
    ];

    const messMap = {};
    for (const messData of messes) {
      const mess = await Mess.findOneAndUpdate(
        { messName: messData.messName, center: messData.center },
        messData,
        { upsert: true, new: true }
      );
      messMap[mess.messName] = mess;
      console.log(`✅ Mess created: ${mess.messName}`);
    }

    // Create Sample Students (linked to hostels, messes, center)
    const sampleStudents = [
      {
        studentName: "Aarav Sharma",
        mobileNumber: "9876543210",
        dob: new Date(2002, 4, 15),
        center: createdCenters[0]._id,
        guardianName: "Vikram Sharma",
        hostel: hostelMap["Boys Hostel A"],
        mess: messMap["Main Mess"],
        addresses: [
          {
            addressType: "HOME",
            addressLine: "12, Connaught Place, New Delhi"
          }
        ]
      },
      {
        studentName: "Riya Verma",
        mobileNumber: "9876543211",
        dob: new Date(2001, 8, 22),
        center: createdCenters[0]._id,
        guardianName: "Sunita Verma",
        hostel: hostelMap["Girls Hostel A"],
        mess: messMap["Secondary Mess"],
        addresses: [
          {
            addressType: "HOME",
            addressLine: "221B Baker Street, New Delhi"
          }
        ]
      },
      {
        studentName: "Kabir Mehra",
        mobileNumber: "9876543212",
        dob: new Date(2003, 2, 10),
        center: createdCenters[1]._id,
        guardianName: "Rahul Mehra",
        hostel: hostelMap["Boys Hostel B"],
        mess: messMap["Main Mess"],
        addresses: [
          {
            addressType: "HOME",
            addressLine: "5 Marine Drive, Mumbai"
          }
        ]
      }
    ];

    const createdStudents = [];

    for (const studentData of sampleStudents) {
      const { hostel, mess, addresses } = studentData;
      const rscNumber = await generateRSCNumber(studentData.center);
      const prn = await generatePRN({ center: studentData.center });

      const additionalDetails = {
        guardianName: studentData.guardianName || "Not Provided",
        hostel: hostel ? hostel.name : undefined,
        mess: mess ? mess.messName : undefined
      };

      const student = await Student.create({
        studentName: studentData.studentName,
        mobileNumber: studentData.mobileNumber,
        dob: studentData.dob,
        center: studentData.center,
        hostel: hostel ? hostel._id : null,
        mess: mess ? mess._id : null,
        rscNumber,
        prn,
        admissionDate: new Date(),
        addresses,
        additionalDetails
      });

      if (hostel) {
        await Hostel.findByIdAndUpdate(hostel._id, {
          $inc: { occupancy: 1 }
        });
      }

      createdStudents.push(student);
      console.log(`✅ Student created: ${student.studentName} (${student.rscNumber})`);
    }

    // Create sample transactions linked to centers and students
    const sampleTransactions = [
      {
        details: "Tuition Fee Payment",
        type: "CREDIT",
        category: "Student fees",
        amount: 15000,
        center: createdCenters[0]._id,
        admission: createdStudents[0]._id,
        date: new Date()
      },
      {
        details: "Hostel Maintenance",
        type: "DEBIT",
        category: "Maintenance",
        amount: 5000,
        center: createdCenters[0]._id,
        date: new Date()
      },
      {
        details: "Donation from Alumni",
        type: "CREDIT",
        category: "Alumni",
        amount: 25000,
        center: createdCenters[1]._id,
        date: new Date()
      }
    ];

    for (const txn of sampleTransactions) {
      const transaction = await Transaction.create(txn);
      console.log(`✅ Transaction created: ${transaction.details} (${transaction.type})`);
    }

    console.log("\n🎉 Database seeding completed successfully!");
    console.log("\n📝 Default Login Credentials:");
    console.log("Admin: admin@eduportal.com / admin123");
    console.log("Accountant: accountant@eduportal.com / accountant123");
    console.log("Center Admin: centeradmin@eduportal.com / centeradmin123");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log("\n🔌 Database connection closed");
    process.exit(0);
  }
};

// Run seed
seedDatabase();

