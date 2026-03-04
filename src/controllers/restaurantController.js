import Restaurant from "../models/Restaurant.js";

// ---------------- CREATE ----------------
export const createRestaurant = async (req, res) => {
  try {
    const restaurant = new Restaurant({
      name: req.body.name,
      address: req.body.address,
      phone: req.body.phone,
      logoURL: req.body.logoURL,
      status: req.body.status,
      adminId: req.user.id, // from token (restaurant owner)
    });

    const saved = await restaurant.save();
    res.status(201).json(saved);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to create restaurant", error: err });
  }
};

// ---------------- GET ALL ----------------

export const getAllRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find(
      { status: "active" }, // only active restaurants
      "_id name address phone" // select needed fields only
    ).sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: restaurants.length,
      restaurants,
    });
  } catch (error) {
    console.error("getAllRestaurants error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch restaurants",
    });
  }
};

// ---------------- GET BY ID ----------------
export const getRestaurantById = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id).populate(
      "adminId"
    );

    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found" });
    }

    res.status(200).json(restaurant);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch restaurant", error: err });
  }
};

// ---------------- UPDATE ----------------
export const updateRestaurant = async (req, res) => {
  try {
    const updated = await Restaurant.findByIdAndUpdate(
      req.params.id,
      {
        name: req.body.name,
        address: req.body.address,
        phone: req.body.phone,
        logoURL: req.body.logoURL,
        status: req.body.status,
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Restaurant not found" });
    }

    res.status(200).json(updated);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to update restaurant", error: err });
  }
};

// ---------------- DELETE ----------------
export const deleteRestaurant = async (req, res) => {
  try {
    const deleted = await Restaurant.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Restaurant not found" });
    }

    res.status(200).json({ message: "Restaurant deleted successfully" });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to delete restaurant", error: err });
  }
};
