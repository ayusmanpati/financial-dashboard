import { UserStatusEnum } from "../constants/app.constants.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/api-error.js";

const userSafeProjection =
  "-password -refreshToken -emailVerificationToken -emailVerificationExpiry -forgotPasswordToken -forgotPasswordExpiry";

const getUsers = async () =>
  User.find().select(userSafeProjection).sort({ createdAt: -1 });

const getUserById = async (userId) => {
  const user = await User.findById(userId).select(userSafeProjection);

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  return user;
};

const updateUser = async (userId, payload) => {
  const user = await User.findByIdAndUpdate(userId, payload, {
    new: true,
    runValidators: true,
  }).select(userSafeProjection);

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  return user;
};

const updateUserStatus = async (userId, isActive) => {
  return updateUser(userId, {
    status: isActive ? UserStatusEnum.ACTIVE : UserStatusEnum.INACTIVE,
  });
};

export { getUsers, getUserById, updateUser, updateUserStatus };
