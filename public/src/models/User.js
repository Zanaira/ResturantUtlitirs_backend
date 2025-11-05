import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      match: [/.+\@.+\..+/, "Please provide a valid email"],
    },
    password: { type: String, required: true },

    role: {
      type: String,
      enum: ["admin", "staff", "customer"],
      default: "customer",
    },

    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
    }, // staff and admin will be linked to a restaurant

    phone: { type: String },
    adress: { type: String },

    // Only for staff members
    position: { type: String }, // e.g., 'Waiter', 'Chef', 'Cashier'
    salary: { type: Number },

    // Only for customers
    favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: "Menu" }],
    lastOrderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order" },

    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS || 12);
  this.password = await bcrypt.hash(this.password, saltRounds);
  next();
});

// Compare candidate vs stored hash
userSchema.methods.comparepassword = function (candidatepassword) {
  return bcrypt.compare(candidatepassword, this.password);
};

const User = mongoose.model("User", userSchema);
export default User;
