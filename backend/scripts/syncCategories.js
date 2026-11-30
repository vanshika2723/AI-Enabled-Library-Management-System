require("dotenv").config();

const mongoose = require("mongoose");
const Book = require("../models/Book");
const Category = require("../models/Category");
const connectDB = require("../config/db");

const syncCategories = async () => {
  try {
    await connectDB();

    // Existing categories from Books collection
    const existingBookCategories = await Book.distinct("category");

    let added = 0;

    for (const name of existingBookCategories) {
      if (!name || !name.trim()) continue;

      const categoryName = name.trim();

      const existing = await Category.findOne({
        name: {
          $regex: `^${categoryName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
          $options: "i",
        },
      });

      if (!existing) {
        await Category.create({
          name: categoryName,
          description: `Books related to ${categoryName}`,
        });

        added++;
        console.log(`Added category: ${categoryName}`);
      }
    }

    console.log("\n================================");
    console.log("CATEGORY SYNC COMPLETED");
    console.log(`Existing book categories: ${existingBookCategories.length}`);
    console.log(`New categories added: ${added}`);
    console.log("================================\n");

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("Category sync failed:", error.message);
    process.exit(1);
  }
};

syncCategories();