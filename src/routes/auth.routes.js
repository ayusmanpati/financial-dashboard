import { Router } from "express";
import {
  changePassword,
  forgotPassword,
  getCurrentUser,
  login,
  logout,
  refreshToken,
  register,
  resendVerificationEmail,
  resetPassword,
  verifyUserEmail,
} from "../controllers/auth.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validator.middleware.js";
import {
  changePasswordValidator,
  forgotPasswordValidator,
  loginValidator,
  registerValidator,
  resetPasswordValidator,
} from "../validators/auth.validator.js";

const router = Router();

router.route("/register").post(registerValidator(), validate, register);
router.route("/login").post(loginValidator(), validate, login);
router.route("/verify-email/:verificationToken").get(verifyUserEmail);
router.route("/refresh-token").post(refreshToken);
router
  .route("/forgot-password")
  .post(forgotPasswordValidator(), validate, forgotPassword);
router
  .route("/reset-password/:resetToken")
  .post(resetPasswordValidator(), validate, resetPassword);

router.route("/logout").post(verifyJWT, logout);
router.route("/current-user").get(verifyJWT, getCurrentUser);
router
  .route("/change-password")
  .post(verifyJWT, changePasswordValidator(), validate, changePassword);
router
  .route("/resend-email-verification")
  .post(verifyJWT, resendVerificationEmail);

export default router;
