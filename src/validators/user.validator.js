import { body } from "express-validator";
import {
  AvailableUserRoles,
  AvailableUserStatuses,
} from "../constants/app.constants.js";

const createUserValidator = () => [
  body("name").trim().notEmpty().withMessage("Name is required."),
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required.")
    .isEmail()
    .withMessage("Email is invalid.")
    .normalizeEmail(),
  body("password")
    .trim()
    .notEmpty()
    .withMessage("Password is required.")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long."),
  body("role")
    .notEmpty()
    .withMessage("Role is required.")
    .isIn(AvailableUserRoles)
    .withMessage("Role is invalid."),
];

const updateUserValidator = () => [
  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Name cannot be empty."),
  body("email")
    .optional()
    .trim()
    .isEmail()
    .withMessage("Email is invalid.")
    .normalizeEmail(),
  body("role")
    .optional()
    .isIn(AvailableUserRoles)
    .withMessage("Role is invalid."),
  body("status")
    .optional()
    .isIn(AvailableUserStatuses)
    .withMessage("Status is invalid."),
];

const updateUserStatusValidator = () => [
  body("isActive")
    .notEmpty()
    .withMessage("isActive is required.")
    .isBoolean()
    .withMessage("isActive must be true or false.")
    .toBoolean(),
];

export { createUserValidator, updateUserValidator, updateUserStatusValidator };
