// PRN (Permanent Registration Number) Generator
import Student from "../models/Student.js";
import { ensureCenterCode } from "./centerCode.js";

export const generatePRN = async (studentData) => {
  const currentYear = new Date().getFullYear();
  const yearPrefix = currentYear.toString();

  const centerCode = studentData.center ? await ensureCenterCode(studentData.center) : "0000";

  const prnPrefix = `PRN${yearPrefix}${centerCode}`;

  // Find latest PRN with same prefix
  const latestPRN = await Student.findOne({
    prn: new RegExp(`^${prnPrefix}`),
    deleted: false,
  })
    .sort({ prn: -1 })
    .select("prn");

  let prnSequence = 1;
  if (latestPRN && latestPRN.prn) {
    const lastSeq = parseInt(latestPRN.prn.slice(-4)) || 0;
    prnSequence = lastSeq + 1;
  }

  return `${prnPrefix}${prnSequence.toString().padStart(4, "0")}`;
};

