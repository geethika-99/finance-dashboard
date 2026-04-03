require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");
const FinancialRecord = require("../models/FinancialRecord");
const { ROLES, CATEGORIES } = require("../config/constants");

const users = [
  {
    name: "Admin User",
    email: "admin@finance.com",
    password: "Admin@123",
    role: ROLES.ADMIN,
    status: "active",
  },
  {
    name: "Alice Analyst",
    email: "analyst@finance.com",
    password: "Analyst@123",
    role: ROLES.ANALYST,
    status: "active",
  },
  {
    name: "Victor Viewer",
    email: "viewer@finance.com",
    password: "Viewer@123",
    role: ROLES.VIEWER,
    status: "active",
  },
];

const generateRecords = (userId) => {
  const records = [];
  const now = new Date();

  // Generate 6 months of data
  for (let m = 0; m < 6; m++) {
    const month = new Date(now.getFullYear(), now.getMonth() - m, 1);

    // Monthly salary
    records.push({
      amount: 5000 + Math.random() * 1000,
      type: "income",
      category: "Salary",
      date: new Date(month.getFullYear(), month.getMonth(), 1),
      description: `Monthly salary for ${month.toLocaleString("default", { month: "long", year: "numeric" })}`,
      createdBy: userId,
    });

    // Freelance income
    if (Math.random() > 0.4) {
      records.push({
        amount: 500 + Math.random() * 1500,
        type: "income",
        category: "Freelance",
        date: new Date(month.getFullYear(), month.getMonth(), 15),
        description: "Freelance project payment",
        createdBy: userId,
      });
    }

    // Monthly expenses
    const expenseCategories = [
      { category: "Rent", amount: 1200, description: "Monthly rent" },
      { category: "Food", amount: 300 + Math.random() * 200, description: "Groceries and dining" },
      { category: "Transport", amount: 100 + Math.random() * 100, description: "Fuel and public transport" },
      { category: "Utilities", amount: 150 + Math.random() * 50, description: "Electricity, water, internet" },
      { category: "Entertainment", amount: 80 + Math.random() * 100, description: "Movies, streaming, hobbies" },
    ];

    expenseCategories.forEach((exp, idx) => {
      records.push({
        amount: parseFloat(exp.amount.toFixed(2)),
        type: "expense",
        category: exp.category,
        date: new Date(month.getFullYear(), month.getMonth(), 5 + idx * 4),
        description: exp.description,
        createdBy: userId,
      });
    });
  }

  return records;
};

const seedDB = async () => {
  try {
    await connectDB();
    console.log("🌱 Starting database seed...\n");

    // Clear existing data
    await User.deleteMany({});
    await FinancialRecord.deleteMany({});
    console.log("🗑️  Cleared existing data");

    // Create users
    const createdUsers = await User.create(users);
    console.log(`👥 Created ${createdUsers.length} users:`);
    createdUsers.forEach((u) =>
      console.log(`   → [${u.role}] ${u.name} — ${u.email}`)
    );

    // Generate records for admin user
    const adminUser = createdUsers.find((u) => u.role === ROLES.ADMIN);
    const records = generateRecords(adminUser._id);
    await FinancialRecord.create(records);
    console.log(`\n📊 Created ${records.length} financial records`);

    console.log("\n✅ Database seeded successfully!\n");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("🔑 Login credentials:");
    console.log("   Admin:   admin@finance.com   / Admin@123");
    console.log("   Analyst: analyst@finance.com / Analyst@123");
    console.log("   Viewer:  viewer@finance.com  / Viewer@123");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    process.exit(0);
  } catch (err) {
    console.error("❌ Seed error:", err.message);
    process.exit(1);
  }
};

seedDB();
