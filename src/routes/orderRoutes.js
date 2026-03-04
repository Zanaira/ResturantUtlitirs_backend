import express from "express";
import {
  createOrder,
  getAllOrders,
  getOrdersByCustomer,
  getOrdersByRestaurant,
  getOrderById,
  updateOrderStatus,
  updatePaymentStatus,
  deleteOrder,
} from "../controllers/orderController.js";
const router = express.Router();
router.post("/", createOrder);
router.get("/", getAllOrders);
router.get("/customer/:customerId", getOrdersByCustomer);
router.get("/restaurant/:restaurantId", getOrdersByRestaurant);
router.get("/:orderId", getOrderById);
router.put("/:orderId/status", updateOrderStatus);
router.put("/:orderId/payment", updatePaymentStatus);
router.delete("/:orderId", deleteOrder);

export default router;
