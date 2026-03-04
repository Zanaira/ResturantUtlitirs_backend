import User from "../models/User.js";
import dotenv from "dotenv";
import { signToken } from "../utils/jwt.js";
dotenv.config();

export async function createUser(req, res) {
  try {
    const {
      fullName,
      email,
      password,
      role,
      phone,
      adress,
      restaurantId,
      position,
      salary,
      isActive,
    } = req.body;

    // --- Basic validation ---
    if (!fullName || !email || !password || !role) {
      return res
        .status(400)
        .json({ message: "All required fields must be filled" });
    }

    if (!["admin", "staff", "customer"].includes(role)) {
      return res.status(400).json({ message: "Invalid role specified" });
    }

    if (password.length < 8) {
      return res
        .status(400)
        .json({ message: "passwordd must be at least 8 characters long" });
    }
    if (!/[A-Z]/.test(password)) {
      return res.status(400).json({
        message: "passwordd must contain at least one uppercase letter",
      });
    }
    if (!/[a-z]/.test(password)) {
      return res.status(400).json({
        message: "passwordd must contain at least one lowercase letter",
      });
    }
    if (!/[0-9]/.test(password)) {
      return res
        .status(400)
        .json({ message: "passwordd must contain at least one number" });
    }

    // --- Check if user already exists ---
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ message: "Email already registered" });
    }

    // --- Hash passwordd ---
    // const salt = await bcrypt.genSalt(10);
    // const passworddHash = await bcrypt.hash(passwordd, salt);

    // --- Create new user ---
    const user = new User({
      fullName,
      email: email.toLowerCase(),
      password,
      role,
      phone,
      adress,
      restaurantId: restaurantId || null,
      position: position || null,
      salary: salary || null,
      isActive: isActive !== undefined ? isActive : true,
    });

    await user.save();

    // --- Create JWT token ---
    const token = signToken({ id: user._id, role: user.role });

    // --- Send cookie with token ---
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });

    // --- Respond ---
    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    console.error("createUser error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
}

export async function loginUser(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res
        .status(400)
        .json({ message: "Email and password are required" });

    const user = await User.findOne({ email: email.toLowerCase() }).select(
      "+password"
    );
    if (!user) return res.status(404).json({ message: "User not found" });

    // const isMatch = await bcrypt.compare(password, user.password);
    // if (!isMatch)
    //   return res.status(401).json({ message: "Invalid credentials" });

    const isMatch = await user.comparepassword(password);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid credentials" });

    const token = signToken({ id: user._id, role: user.role });

    // Set JWT cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("loginUser error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
}

export async function getUserProfile(req, res) {
  try {
    // req.user is coming from verifyToken middleware
    const user = await User.findById(req.user.id)
      .select("-password")
      .populate("restaurantId", "name");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("getUserProfile error:", error);
    res.status(500).json({ message: "Server error" });
  }
}

export async function logoutUser(_req, res) {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });
  res.status(200).json({ message: "Logged out" });
}

export async function deleteUser(req, res) {
  try {
    const { id } = req.params;

    const user = await User.findByIdAndDelete(id);

    if (!user)
      return res
        .status(404)
        .json({ message: "User not found or already deleted" });

    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("deleteUser error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
}

export async function updateUser(req, res) {
  try {
    const { id } = req.params;

    // Include all fields you want to allow for update
    const allowedFields = [
      "fullName",
      "phone",
      "adress",
      "restaurantId",
      "position",
      "salary",
      "isActive",
      //    "email"
    ];

    const updateData = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) updateData[field] = req.body[field];
    }

    const updatedUser = await User.findByIdAndUpdate(id, updateData, {
      new: true,
    }).select("-password");

    if (!updatedUser)
      return res.status(404).json({ message: "User not found" });

    res.status(200).json({
      message: "User updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("updateUser error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
}

export const getStaffUsers = async (req, res) => {
  try {
    const staffUsers = await User.find({ role: "staff" })
      // .select(
      //   "fullName email phone address role restaurantId createdAt updatedAt"
      // )
      .populate("restaurantId", "name");

    res.status(200).json({
      success: true,
      count: staffUsers.length,
      staffUsers,
    });
  } catch (error) {
    console.error("getStaffUsers error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// GET staff by ID (admin only)
export async function getStaffById(req, res) {
  try {
    const { id } = req.params; // <-- use the param!
    const staff = await User.findById(id)
      .select("-password")
      .populate("restaurantId", "name");

    if (!staff) return res.status(404).json({ message: "Staff not found" });

    res.status(200).json({ user: staff });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
}

// Count staff & customers (Admin dashboard)
export async function getUserCounts(req, res) {
  try {
    const [staffCount, customerCount] = await Promise.all([
      User.countDocuments({ role: "staff" }),
      User.countDocuments({ role: "customer" }),
    ]);

    res.status(200).json({
      success: true,
      counts: {
        staff: staffCount,
        customers: customerCount,
      },
    });
  } catch (error) {
    console.error("getUserCounts error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
}
// Count active & inactive staff
export async function getStaffStatusCounts(req, res) {
  try {
    const [activeStaff, inactiveStaff] = await Promise.all([
      User.countDocuments({ role: "staff", isActive: true }),
      User.countDocuments({ role: "staff", isActive: false }),
    ]);

    res.status(200).json({
      success: true,
      staffStatus: {
        active: activeStaff,
        inactive: inactiveStaff,
      },
    });
  } catch (error) {
    console.error("getStaffStatusCounts error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
}
