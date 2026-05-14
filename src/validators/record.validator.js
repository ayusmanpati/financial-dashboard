import { body } from "express-validator";
import { AvailableRecordTypes } from "../constants/app.constants.js";

const recordValidator = () => [
  body("amount")
    .notEmpty()
    .withMessage("Amount is required.")
    .isFloat({ min: 0 })
    .withMessage("Amount must be a non-negative number.")
    .toFloat(),
  body("type")
    .notEmpty()
    .withMessage("Type is required.")
    .isIn(AvailableRecordTypes)
    .withMessage("Type is invalid."),
  body("category").trim().notEmpty().withMessage("Category is required."),
  body("date")
    .notEmpty()
    .withMessage("Date is required.")
    .isISO8601()
    .withMessage("Date must be a valid ISO date.")
    .toDate(),
  body("notes").optional().trim(),
];

export { recordValidator };
