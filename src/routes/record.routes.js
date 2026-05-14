import { Router } from "express";
import {
  createFinancialRecord,
  editFinancialRecord,
  getFinancialRecord,
  listFinancialRecords,
  removeFinancialRecord,
} from "../controllers/record.controller.js";
import { authorizeRoles, verifyJWT } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validator.middleware.js";
import { UserRolesEnum } from "../constants/app.constants.js";
import { recordValidator } from "../validators/record.validator.js";

const router = Router();

router.use(verifyJWT);

router
  .route("/")
  .get(
    authorizeRoles(UserRolesEnum.ADMIN, UserRolesEnum.ANALYST),
    listFinancialRecords,
  )
  .post(
    authorizeRoles(UserRolesEnum.ADMIN),
    recordValidator(),
    validate,
    createFinancialRecord,
  );

router
  .route("/:id")
  .get(
    authorizeRoles(UserRolesEnum.ADMIN, UserRolesEnum.ANALYST),
    getFinancialRecord,
  )
  .put(
    authorizeRoles(UserRolesEnum.ADMIN),
    recordValidator(),
    validate,
    editFinancialRecord,
  )
  .delete(authorizeRoles(UserRolesEnum.ADMIN), removeFinancialRecord);

export default router;
