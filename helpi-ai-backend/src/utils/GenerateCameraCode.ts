import { Camera } from "../models/Camera";

export const generateCameraCode = async () => {
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let code = "";

  for (let i = 0; i < 8; i++) {
    if (i === 4) {
      code += "-";
    } else {
      code += characters.charAt(Math.floor(Math.random() * characters.length));
    }
  }

  const camera = await Camera.findOne({ camera_unique_id: code }).lean();
  if (camera?._id) {
    generateCameraCode();
  }

  return code;
};
