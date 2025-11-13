import mongoose from "mongoose"

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI

    if (!mongoURI) {
      throw new Error("MONGODB_URI environment variable is not defined")
    }

    console.log("[DB] Attempting to connect to MongoDB...")

    const connection = await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    })

    console.log(`
╔════════════════════════════════════════╗
║   MongoDB Connected Successfully       ║
║   Host: ${connection.connection.host}
║   Database: ${connection.connection.name}
║   Status: Connected
╚════════════════════════════════════════╝
    `)

    return connection
  } catch (error) {
    console.error("[DB] MongoDB Connection Error:")
    console.error(`  Error Type: ${error.name}`)
    console.error(`  Message: ${error.message}`)

    if (error.message.includes("MONGODB_URI")) {
      console.error("[DB] Please ensure MONGODB_URI is set in your .env file")
    }

    if (error.name === "MongoServerError") {
      console.error("[DB] MongoDB Server Error - Check your connection string")
    }

    if (error.name === "MongoNetworkError") {
      console.error("[DB] Network Error - Ensure MongoDB is running and accessible")
    }

    // Exit process on connection failure
    process.exit(1)
  }
}

// Handle connection events
mongoose.connection.on("connected", () => {
  console.log("[DB] Mongoose connected to MongoDB")
})

mongoose.connection.on("error", (err) => {
  console.error("[DB] Mongoose connection error:", err)
})

mongoose.connection.on("disconnected", () => {
  console.warn("[DB] Mongoose disconnected from MongoDB")
})

// Handle process termination
process.on("SIGINT", async () => {
  console.log("[DB] Closing MongoDB connection...")
  await mongoose.connection.close()
  console.log("[DB] MongoDB connection closed")
  process.exit(0)
})

export default connectDB
