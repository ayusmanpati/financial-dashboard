import crypto from "crypto";
import jwt from "jsonwebtoken";
import env from "../config/env.js";
import { UserRolesEnum, UserStatusEnum } from "../constants/app.constants.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/api-error.js";
import {
  emailVerificationMailgenContent,
  forgotPasswordMailgenContent,
  sendEmail,
} from "../utils/mail.js";

const getSafeUser = async (userId) =>
  User.findById(userId).select(
    "-password -refreshToken -emailVerificationToken -emailVerificationExpiry -forgotPasswordToken -forgotPasswordExpiry",
  );

const generateAccessAndRefreshTokens = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();

  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  return { accessToken, refreshToken };
};

const createUserAccount = async ({
  name,
  email,
  password,
  role = UserRolesEnum.VIEWER,
}) => {
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new ApiError(409, "User with this email already exists.");
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
  });

  const { unhashedToken, hashedToken, tokenExpiry } =
    user.generateTemporaryToken();

  user.emailVerificationToken = hashedToken;
  user.emailVerificationExpiry = tokenExpiry;
  await user.save({ validateBeforeSave: false });

  if (env.emailVerificationBaseUrl) {
    await sendEmail({
      email: user.email,
      subject: "Verify your email",
      mailgenContent: emailVerificationMailgenContent(
        user.name,
        `${env.emailVerificationBaseUrl}/${unhashedToken}`,
      ),
    });
  }

  return getSafeUser(user._id);
};

const registerUser = async ({ name, email, password }) => {
  return createUserAccount({
    name,
    email,
    password,
    role: UserRolesEnum.VIEWER,
  });
};

const createUserByAdmin = async ({ name, email, password, role }) => {
  return createUserAccount({
    name,
    email,
    password,
    role,
  });
};

const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email });

  if (!user) {
    throw new ApiError(400, "Invalid credentials.");
  }

  if (user.status !== UserStatusEnum.ACTIVE) {
    throw new ApiError(403, "This user account is inactive.");
  }

  const isPasswordValid = await user.isPasswordCorrect(password);

  if (!isPasswordValid) {
    throw new ApiError(400, "Invalid credentials.");
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(
    user._id,
  );
  const safeUser = await getSafeUser(user._id);

  return { user: safeUser, accessToken, refreshToken };
};

const logoutUser = async (userId) => {
  await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        refreshToken: "",
      },
    },
    { new: true },
  );
};

const verifyEmail = async (verificationToken) => {
  const hashedToken = crypto
    .createHash("sha256")
    .update(verificationToken)
    .digest("hex");

  const user = await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationExpiry: { $gt: Date.now() },
  });

  if (!user) {
    throw new ApiError(400, "Verification token is invalid or expired.");
  }

  user.emailVerificationToken = undefined;
  user.emailVerificationExpiry = undefined;
  user.isEmailVerified = true;
  await user.save({ validateBeforeSave: false });
};

const resendEmailVerification = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  if (user.isEmailVerified) {
    throw new ApiError(409, "Email is already verified.");
  }

  const { unhashedToken, hashedToken, tokenExpiry } =
    user.generateTemporaryToken();
  user.emailVerificationToken = hashedToken;
  user.emailVerificationExpiry = tokenExpiry;
  await user.save({ validateBeforeSave: false });

  if (env.emailVerificationBaseUrl) {
    await sendEmail({
      email: user.email,
      subject: "Verify your email",
      mailgenContent: emailVerificationMailgenContent(
        user.name,
        `${env.emailVerificationBaseUrl}/${unhashedToken}`,
      ),
    });
  }
};

const refreshAccessToken = async (incomingRefreshToken) => {
  if (!incomingRefreshToken) {
    throw new ApiError(401, "Unauthorized access.");
  }

  const decodedToken = jwt.verify(incomingRefreshToken, env.refreshTokenSecret);
  const user = await User.findById(decodedToken?._id);

  if (!user || user.refreshToken !== incomingRefreshToken) {
    throw new ApiError(401, "Invalid refresh token.");
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(
    user._id,
  );

  return { accessToken, refreshToken };
};

const forgotPasswordRequest = async (email) => {
  const user = await User.findOne({ email });

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  const { unhashedToken, hashedToken, tokenExpiry } =
    user.generateTemporaryToken();
  user.forgotPasswordToken = hashedToken;
  user.forgotPasswordExpiry = tokenExpiry;
  await user.save({ validateBeforeSave: false });

  if (env.forgotPasswordBaseUrl) {
    await sendEmail({
      email: user.email,
      subject: "Reset your password",
      mailgenContent: forgotPasswordMailgenContent(
        user.name,
        `${env.forgotPasswordBaseUrl}/${unhashedToken}`,
      ),
    });
  }
};

const resetForgotPassword = async (resetToken, newPassword) => {
  const hashedToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  const user = await User.findOne({
    forgotPasswordToken: hashedToken,
    forgotPasswordExpiry: { $gt: Date.now() },
  });

  if (!user) {
    throw new ApiError(400, "Reset token is invalid or expired.");
  }

  user.forgotPasswordToken = undefined;
  user.forgotPasswordExpiry = undefined;
  user.password = newPassword;
  await user.save();
};

const changeCurrentPassword = async (userId, oldPassword, newPassword) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  const isPasswordValid = await user.isPasswordCorrect(oldPassword);

  if (!isPasswordValid) {
    throw new ApiError(400, "Old password is incorrect.");
  }

  user.password = newPassword;
  await user.save();
};

export {
  registerUser,
  createUserByAdmin,
  loginUser,
  logoutUser,
  verifyEmail,
  resendEmailVerification,
  refreshAccessToken,
  forgotPasswordRequest,
  resetForgotPassword,
  changeCurrentPassword,
  getSafeUser,
};
