import Center from "../models/Center.js";

export const ensureCenterCode = async (centerId) => {
  const center = await Center.findOne({ _id: centerId, deleted: false });

  if (!center) {
    throw new Error("Center not found while generating RSC number");
  }

  if (center.centerCode) {
    return center.centerCode;
  }

  const latestCenter = await Center.findOne({
    centerCode: { $exists: true, $ne: null }
  })
    .sort({ centerCode: -1 })
    .select("centerCode");

  let nextCode = 1;
  if (latestCenter?.centerCode) {
    const parsed = parseInt(latestCenter.centerCode, 10);
    if (!Number.isNaN(parsed)) {
      nextCode = parsed + 1;
    }
  }

  center.centerCode = nextCode.toString().padStart(4, "0");
  await center.save();

  return center.centerCode;
};


