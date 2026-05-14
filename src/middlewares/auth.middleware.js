import jwt from "jsonwebtoken";
import env from "../config/env.js";
import { UserStatusEnum } from "../constants/app.constants.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";

const verifyJWT = asyncHandler(async (req, res, next) => {
  const token =
    req.cookies?.accessToken ||
    req.header("Authorization")?.replace("Bearer ", "");

  if (!token) {
    throw new ApiError(401, "Unauthorized request.");
  }

  const decodedToken = jwt.verify(token, env.accessTokenSecret);
  const user = await User.findById(decodedToken?._id).select(
    "-password -refreshToken -emailVerificationToken -emailVerificationExpiry -forgotPasswordToken -forgotPasswordExpiry",
  );

  if (!user) {
    throw new ApiError(401, "Invalid access token.");
  }

  if (user.status !== UserStatusEnum.ACTIVE) {
    throw new ApiError(403, "Inactive users cannot access protected routes.");
  }

  req.user = user;
  next();
});

const authorizeRoles = (...roles) => {
  const allowedRoles = Array.isArray(roles[0]) ? roles[0] : roles;

  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, "Unauthorized request."));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(403, "You do not have permission to perform this action."),
      );
    }

    next();
  };
};

export { verifyJWT, authorizeRoles };
