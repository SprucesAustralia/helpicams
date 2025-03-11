import {
  registerUser,
  login,
  fetchRoles,
  updateUser,
  fetchUserById,
  regenerateTokens,
  fetchUsers,
  sendForgotPasswordEmail,
  verifyForgotPasswordEmail,
  resetPassword,
  // streamingAccessKeys,
  deactivateUser,
  activateUser,
  changePassword,
} from "../controller/User";
import { Router } from "express";
import { isAuthenticated } from "../middleware/authenticate";

const route = Router();

route.post("/register-user", isAuthenticated, registerUser);
route.post("/login", login);
route.post("/update-user", isAuthenticated, updateUser);
route.get("/fetch-user-by-id", isAuthenticated, fetchUserById);
route.get("/fetch-roles", isAuthenticated, fetchRoles);
route.post("/regenerate-tokens", regenerateTokens);
route.get("/fetch-users", isAuthenticated, fetchUsers);
route.post("/send-forgot-password-email", sendForgotPasswordEmail);
route.get("/verify-forgot-password-email/:id", verifyForgotPasswordEmail);
route.post("/reset-password", resetPassword);
route.get("/deactivate-user", isAuthenticated, deactivateUser);
route.get("/activate-user", isAuthenticated, activateUser);
route.post("/change-password", isAuthenticated, changePassword);

// route.get("/streaming-keys", isAuthenticated, streamingAccessKeys);

export default route;
