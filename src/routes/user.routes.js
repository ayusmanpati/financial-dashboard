import { Router } from "express";
import {
  createUser,
  editUser,
  getUser,
  listUsers,
  toggleUserStatus,
} from "../controllers/user.controller.js";
import { authorizeRoles, verifyJWT } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validator.middleware.js";
import {
  createUserValidator,
  updateUserStatusValidator,
  updateUserValidator,
} from "../validators/user.validator.js";
import { UserRolesEnum } from "../constants/app.constants.js";

const router = Router();

router.use(verifyJWT, authorizeRoles(UserRolesEnum.ADMIN));

router
  .route("/")
  .get(listUsers)
  .post(createUserValidator(), validate, createUser);
router
  .route("/:id")
  .get(getUser)
  .put(updateUserValidator(), validate, editUser);
router
  .route("/:id/status")
  .patch(updateUserStatusValidator(), validate, toggleUserStatus);

export default router;
