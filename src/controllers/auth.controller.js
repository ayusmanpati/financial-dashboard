import { asyncHandler } from "../utils/async-handler.js";
import { ApiResponse } from "../utils/api-response.js";
import { buildCookieOptions } from "../utils/cookie-options.js";
import {
  changeCurrentPassword,
  forgotPasswordRequest,
  loginUser,
  logoutUser,
  refreshAccessToken,
  registerUser,
  resendEmailVerification,
  resetForgotPassword,
  verifyEmail,
} from "../services/auth.service.js";

const register = asyncHandler(async (req, res) => {
  const user = await registerUser(req.body);

  return res
    .status(201)
    .json(new ApiResponse(201, { user }, "User registered successfully."));
});

const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await loginUser(req.body);
  const cookieOptions = buildCookieOptions();

  return res
    .status(200)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json(
      new ApiResponse(
        200,
        { user, accessToken, refreshToken },
        "User logged in successfully.",
      ),
    );
});

const logout = asyncHandler(async (req, res) => {
  await logoutUser(req.user._id);
  const cookieOptions = buildCookieOptions();

  return res
    .status(200)
    .clearCookie("accessToken", cookieOptions)
    .clearCookie("refreshToken", cookieOptions)
    .json(new ApiResponse(200, {}, "User logged out successfully."));
});

const getCurrentUser = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { user: req.user },
        "Current user fetched successfully.",
      ),
    );
});

const verifyUserEmail = asyncHandler(async (req, res) => {
  await verifyEmail(req.params.verificationToken);
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Email verified successfully."));
});

const resendVerificationEmail = asyncHandler(async (req, res) => {
  await resendEmailVerification(req.user._id);
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Verification email sent successfully."));
});

const refreshToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken =
    req.cookies?.refreshToken || req.body?.refreshToken;
  const { accessToken, refreshToken } =
    await refreshAccessToken(incomingRefreshToken);
  const cookieOptions = buildCookieOptions();

  return res
    .status(200)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json(
      new ApiResponse(
        200,
        { accessToken, refreshToken },
        "Access token refreshed successfully.",
      ),
    );
});

const forgotPassword = asyncHandler(async (req, res) => {
  await forgotPasswordRequest(req.body.email);
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password reset email sent successfully."));
});

const resetPassword = asyncHandler(async (req, res) => {
  await resetForgotPassword(req.params.resetToken, req.body.newPassword);
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password reset successfully."));
});

const changePassword = asyncHandler(async (req, res) => {
  await changeCurrentPassword(
    req.user._id,
    req.body.oldPassword,
    req.body.newPassword,
  );
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password changed successfully."));
});

export {
  register,
  login,
  logout,
  getCurrentUser,
  verifyUserEmail,
  resendVerificationEmail,
  refreshToken,
  forgotPassword,
  resetPassword,
  changePassword,
};
