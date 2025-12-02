import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: true,
    },

    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    staffId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    tableNumber: { type: Number },

    items: [
      {
        itemId: { type: mongoose.Schema.Types.ObjectId, ref: "Menu" },
        itemName: String,
        quantity: { type: Number, default: 1 },
        price: Number,
      },
    ],

    totalAmount: { type: Number, required: true },

    orderStatus: {
      type: String,
      enum: ["pending", "preparing", "completed"],
      default: "pending",
    },

    paymentStatus: {
      type: String,
      enum: ["paid", "unpaid"],
      default: "unpaid",
    },

    qrCodeURL: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);
