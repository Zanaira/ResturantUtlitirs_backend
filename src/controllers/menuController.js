import Menu from "../models/Menue.js";

// ---------------- CREATE ----------------
export const createMenuItem = async (req, res) => {
  try {
    const menuItem = new Menu({
      restaurantId: req.body.restaurantId,
      itemName: req.body.itemName,
      category: req.body.category,
      price: req.body.price,
      imageURL: req.body.imageURL,
      description: req.body.description,
      isAvailable: req.body.isAvailable,
    });

    const saved = await menuItem.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ message: "Failed to create menu item", error: err });
  }
};

// ---------------- GET ALL (OPTIONAL FILTER BY RESTAURANT) ----------------
export const getAllMenuItems = async (req, res) => {
  try {
    const filter = {};

    // If restaurantId passed → filter menu
    if (req.query.restaurantId) {
      filter.restaurantId = req.query.restaurantId;
    }

    const menuItems = await Menu.find(filter).populate("restaurantId", "name");
    res.status(200).json(menuItems);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch menu items", error: err });
  }
};

// ---------------- GET BY ID ----------------
export const getMenuItemById = async (req, res) => {
  try {
    const menuItem = await Menu.findById(req.params.id).populate(
      "restaurantId"
    );

    if (!menuItem) {
      return res.status(404).json({ message: "Menu item not found" });
    }

    res.status(200).json(menuItem);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch menu item", error: err });
  }
};

// ---------------- UPDATE ----------------
export const updateMenuItem = async (req, res) => {
  try {
    const updated = await Menu.findByIdAndUpdate(
      req.params.id,
      {
        restaurantId: req.body.restaurantId,
        itemName: req.body.itemName,
        category: req.body.category,
        price: req.body.price,
        imageURL: req.body.imageURL,
        description: req.body.description,
        isAvailable: req.body.isAvailable,
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Menu item not found" });
    }

    res.status(200).json(updated);
  } catch (err) {
    res.status(500).json({ message: "Failed to update menu item", error: err });
  }
};

// ---------------- DELETE ----------------
export const deleteMenuItem = async (req, res) => {
  try {
    const deleted = await Menu.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Menu item not found" });
    }

    res.status(200).json({ message: "Menu item deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete menu item", error: err });
  }
};
// ---------------- GET BY RESTAURANT ID ----------------
export const getMenuByRestaurantId = async (req, res) => {
  try {
    const menuItems = await Menu.find({
      restaurantId: req.params.restaurantId,
    });

    if (menuItems.length === 0) {
      return res
        .status(404)
        .json({ message: "No menu items found for this restaurant" });
    }

    res.status(200).json(menuItems);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch menu items", error: err });
  }
};
