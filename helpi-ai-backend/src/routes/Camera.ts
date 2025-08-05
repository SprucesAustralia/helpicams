import { Router } from "express";
import {
  isAuthenticated,
  isCameraAuthenticated,
} from "../middleware/authenticate";
import {
  activateCamera,
  cameraLogin,
  deactivateCamera,
  delinkCamera,
  fetchAllCameras,
  fetchRoomDetails,
  fetchCameraDetails,
  fetchCameraDetailsById,
  fetchHlsStreamSessionUrl,
  getSOSIncident,
  pairCamera,
  registerCamera,
  signal,
  switchSOS,
  updateCamera,
} from "../controller/Camera";

const route = Router();

route.post("/register-camera", isAuthenticated, registerCamera);
route.post("/pair-camera", pairCamera);
route.get("/fetch-camera", fetchCameraDetails);
route.get("/fetch-camera-by-id", fetchCameraDetailsById);
route.get("/fetch-cameras", isAuthenticated, fetchAllCameras);
route.get("/fetch-room", fetchRoomDetails);
route.post("/update-camera", isAuthenticated, updateCamera);
route.get("/deactivate-camera", isAuthenticated, deactivateCamera);
route.get("/activate-camera", isAuthenticated, activateCamera);
route.post("/camera-login", cameraLogin);
route.get("/signal", isCameraAuthenticated, signal);
route.get("/fetch-hls-stream", isAuthenticated, fetchHlsStreamSessionUrl);
route.get("/delink-camera", isAuthenticated, delinkCamera);
route.get("/fetch-sos-incident-by-id", getSOSIncident);
route.get("/switch-sos", isAuthenticated, switchSOS);

export default route;
