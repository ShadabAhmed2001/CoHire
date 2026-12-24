import "dotenv/config"
import express from "express"
import mongoose from "mongoose"
import cookieParser from "cookie-parser"
import errorHandler from "./middlewares/errorHandler.middleware.js";
import authRouter from "./routes/auth.route.js"
import spaceRouter from "./routes/space.route.js"
import companyRouter from "./routes/company.route.js"
import requireAuth from "./middlewares/requireAuth.middleware.js";

let app = express()

// Parses the JSON request body into req.body; without it req.body is undefined.
app.use(express.json())

// Turns the cookie text ("token=abc; theme=dark") into the object req.cookies, like express.json() does for the body. It only reads; jwt.verify checks the token.
app.use(cookieParser())


app.get("/api/health", (req, res) => {
  res.send("server started")
})

// user register, login, logout, get current user
// no requireAuth here: register and login must be public, so it is added per route in auth.route.js
app.use("/api/auth", authRouter)

// spaces routes
// requireAuth runs first for every /api/space route, so no need to add it to each route
// a new router added later needs requireAuth here too, or it will be public
app.use("/api/space", requireAuth, spaceRouter)

// company routes
app.use("/api/company", requireAuth, companyRouter)


// ! error handling middleware.
// instead of using try catch block in every route, one middlewear to handle all errors.
app.use(errorHandler)


// * mongodb connect and server starting point
try {
  await mongoose.connect(process.env.MONGO_URI)
  console.log("mongo db connected")
  app.listen(process.env.PORT || 5000, () => {
    console.log("server running on http://localhost:5000")
  })
} catch (error) {
  console.log("connection failed:", error.message)
  // Stops the program; 1 means it ended because of an error (0 means fine).
  process.exit(1)
}
