import Student from "../models/Student.js";
import { ensureCenterCode } from "./centerCode.js";

export const generateRSCNumber = async (centerId) => {
  if (!centerId) {
    throw new Error("Center ID is required to generate RSC number");
  }

  const yearPrefix = new Date().getFullYear().toString();
  const centerCode = await ensureCenterCode(centerId);
  const prefix = `${yearPrefix}${centerCode}`;

  const latestStudent = await Student.findOne({
    rscNumber: new RegExp(`^${prefix}`),
    deleted: false
  })
    .sort({ rscNumber: -1 })
    .select("rscNumber");

  let sequentialNumber = 1;

  if (latestStudent?.rscNumber) {
    const suffix = latestStudent.rscNumber.slice(prefix.length);
    const lastSequence = parseInt(suffix, 10);
    if (!Number.isNaN(lastSequence)) {
      sequentialNumber = lastSequence + 1;
    }
  }

  return `${prefix}${sequentialNumber.toString().padStart(4, "0")}`;
};

