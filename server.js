require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;

// Connect to MongoDB, then start server
connectDB().then(() => {
  const server = app.listen(PORT, () => {
    console.log(`\n🚀 Server running in ${process.env.NODE_ENV || "development"} mode`);
    console.log(`📡 API available at http://localhost:${PORT}/api`);
    console.log(`❤️  Health check: http://localhost:${PORT}/api/health\n`);
  });

  // Graceful shutdown
  process.on("SIGTERM", () => {
    console.log("⚠️  SIGTERM received. Shutting down gracefully...");
    server.close(() => {
      console.log("✅ Process terminated.");
      process.exit(0);
    });
  });
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  console.error("💥 Unhandled Rejection:", err.name, err.message);
  process.exit(1);
});
