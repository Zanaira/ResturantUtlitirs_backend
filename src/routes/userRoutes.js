import express from "express";
import {
  createUser,
  getUserProfile,
  loginUser,
  logoutUser,
  getStaffUsers,
  getStaffById,
  getUserCounts,
  getStaffStatusCounts,
} from "../controllers/userController.js";
import { updateUser } from "../controllers/userController.js";
import { deleteUser } from "../controllers/userController.js";
import { protect } from "../services/authmiddleware.js";
const router = express.Router();

router.post("/register", createUser); // Or protect+authorize('Admin') if only admins create users
router.post("/login", loginUser);
router.get("/staff", protect, getStaffUsers);
router.get("/staff/counts", protect, getStaffStatusCounts);
router.get("/staff/:id", protect, getStaffById);
router.get("/:id", protect, getUserProfile);
router.post("/logout", protect, logoutUser);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);
router.get("/users/counts", getUserCounts);

export default router;
