const mongoose = require("mongoose");
const dns = require("node:dns");

async function connectDB() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing. Add it to your .env file.");
  }

  if (process.env.MONGODB_URI.startsWith("mongodb+srv://")) {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log("MongoDB Atlas connected");
}

module.exports = connectDB;
