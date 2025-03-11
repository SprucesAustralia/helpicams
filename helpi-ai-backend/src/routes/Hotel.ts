import { Router } from "express";
import { isAuthenticated } from "../middleware/authenticate";
import {
  activateHotelById,
  deleteHotelById,
  fetchHotelById,
  fetchHotels,
  uploadFile,
  upsertHotel,
} from "../controller/Hotel";
import { fileUpload } from "../middleware/upload";

const route = Router();

route.post("/upsert-hotel", isAuthenticated, upsertHotel);
route.get("/fetch-hotel-by-id", isAuthenticated, fetchHotelById);
route.get("/fetch-hotels", isAuthenticated, fetchHotels);
route.get("/delete-hotel", isAuthenticated, deleteHotelById);
route.get("/activate-hotel", isAuthenticated, activateHotelById);

route.post(
  "/upload-image",
  isAuthenticated,
  fileUpload.single("image"),
  uploadFile
);

export default route;
