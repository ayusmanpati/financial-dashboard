import { Router } from "express";
import {
  getCategories,
  getInsights,
  getRecent,
  getSummary,
  getTrends,
} from "../controllers/dashboard.controller.js";
import { authorizeRoles, verifyJWT } from "../middlewares/auth.middleware.js";
import { UserRolesEnum } from "../constants/app.constants.js";

const router = Router();

router.use(
  verifyJWT,
  authorizeRoles(
    UserRolesEnum.ADMIN,
    UserRolesEnum.ANALYST,
    UserRolesEnum.VIEWER,
  ),
);

router.route("/summary").get(getSummary);
router.route("/categories").get(getCategories);
router.route("/trends").get(getTrends);
router.route("/recent").get(getRecent);
router.route("/insights").get(getInsights);

export default router;
