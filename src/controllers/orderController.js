import Order from "../models/Order.js";
import Menu from "../models/Menu.js";

// filepath: d:\ADW\backendproject\src\controllers\orderController.js

// Create a new order
export const createOrder = async (req, res) => {
    try {
        const { restaurantId, customerId, tableNumber, items } = req.body;

        if (!restaurantId || !items || items.length === 0) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        let totalAmount = 0;
        const processedItems = [];

        // Validate items and calculate total
        for (const item of items) {
            const menuItem = await Menu.findById(item.itemId);
            if (!menuItem) {
                return res.status(404).json({ message: `Item ${item.itemId} not found` });
            }

            const itemTotal = menuItem.price * (item.quantity || 1);
            totalAmount += itemTotal;

            processedItems.push({
                itemId: item.itemId,
                itemName: menuItem.name,
                quantity: item.quantity || 1,
                price: menuItem.price,
            });
        }

        const newOrder = new Order({
            restaurantId,
            customerId,
            tableNumber,
            items: processedItems,
            totalAmount,
            orderStatus: "pending",
            paymentStatus: "unpaid",
        });

        await newOrder.save();
        res.status(201).json({ success: true, order: newOrder });
    } catch (error) {
        res.status(500).json({ message: "Error creating order", error: error.message });
    }
};

// Get all orders
export const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("restaurantId")
            .populate("customerId")
            .populate("staffId")
            .populate("items.itemId");

        res.status(200).json({ success: true, orders });
    } catch (error) {
        res.status(500).json({ message: "Error fetching orders", error: error.message });
    }
};

// Get orders by customer
export const getOrdersByCustomer = async (req, res) => {
    try {
        const { customerId } = req.params;
        const orders = await Order.find({ customerId })
            .populate("restaurantId")
            .populate("items.itemId");

        res.status(200).json({ success: true, orders });
    } catch (error) {
        res.status(500).json({ message: "Error fetching customer orders", error: error.message });
    }
};

// Get orders by restaurant
export const getOrdersByRestaurant = async (req, res) => {
    try {
        const { restaurantId } = req.params;
        const orders = await Order.find({ restaurantId })
            .populate("customerId")
            .populate("staffId")
            .populate("items.itemId");

        res.status(200).json({ success: true, orders });
    } catch (error) {
        res.status(500).json({ message: "Error fetching restaurant orders", error: error.message });
    }
};

// Get single order
export const getOrderById = async (req, res) => {
    try {
        const { orderId } = req.params;
        const order = await Order.findById(orderId)
            .populate("restaurantId")
            .populate("customerId")
            .populate("staffId")
            .populate("items.itemId");

        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        res.status(200).json({ success: true, order });
    } catch (error) {
        res.status(500).json({ message: "Error fetching order", error: error.message });
    }
};

// Update order status
export const updateOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { orderStatus } = req.body;

        const validStatuses = ["pending", "preparing", "completed"];
        if (!validStatuses.includes(orderStatus)) {
            return res.status(400).json({ message: "Invalid order status" });
        }

        const updatedOrder = await Order.findByIdAndUpdate(
            orderId,
            { orderStatus },
            { new: true }
        );

        if (!updatedOrder) {
            return res.status(404).json({ message: "Order not found" });
        }

        res.status(200).json({ success: true, order: updatedOrder });
    } catch (error) {
        res.status(500).json({ message: "Error updating order status", error: error.message });
    }
};

// Update payment status
export const updatePaymentStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { paymentStatus } = req.body;

        const validPaymentStatuses = ["paid", "unpaid"];
        if (!validPaymentStatuses.includes(paymentStatus)) {
            return res.status(400).json({ message: "Invalid payment status" });
        }

        const updatedOrder = await Order.findByIdAndUpdate(
            orderId,
            { paymentStatus },
            { new: true }
        );

        if (!updatedOrder) {
            return res.status(404).json({ message: "Order not found" });
        }

        res.status(200).json({ success: true, order: updatedOrder });
    } catch (error) {
        res.status(500).json({ message: "Error updating payment status", error: error.message });
    }
};

// Delete order
export const deleteOrder = async (req, res) => {
    try {
        const { orderId } = req.params;
        const deletedOrder = await Order.findByIdAndDelete(orderId);

        if (!deletedOrder) {
            return res.status(404).json({ message: "Order not found" });
        }

        res.status(200).json({ success: true, message: "Order deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting order", error: error.message });
    }
};