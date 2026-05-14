import { asyncHandler } from "../utils/async-handler.js";
import { ApiResponse } from "../utils/api-response.js";
import { createUserByAdmin } from "../services/auth.service.js";
import {
  getUserById,
  getUsers,
  updateUser,
  updateUserStatus,
} from "../services/user.service.js";

const createUser = asyncHandler(async (req, res) => {
  const user = await createUserByAdmin(req.body);
  return res
    .status(201)
    .json(new ApiResponse(201, { user }, "User created successfully."));
});

const listUsers = asyncHandler(async (req, res) => {
  const users = await getUsers();
  return res
    .status(200)
    .json(new ApiResponse(200, { users }, "Users fetched successfully."));
});

const getUser = asyncHandler(async (req, res) => {
  const user = await getUserById(req.params.id);
  return res
    .status(200)
    .json(new ApiResponse(200, { user }, "User fetched successfully."));
});

const editUser = asyncHandler(async (req, res) => {
  const user = await updateUser(req.params.id, req.body);
  return res
    .status(200)
    .json(new ApiResponse(200, { user }, "User updated successfully."));
});

const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await updateUserStatus(req.params.id, req.body.isActive);
  return res
    .status(200)
    .json(new ApiResponse(200, { user }, "User status updated successfully."));
});

export { createUser, listUsers, getUser, editUser, toggleUserStatus };
