import express from "express"
import requireAuth from "../middlewares/requireAuth.middleware.js"
import { register, login, getUsers, logout, getMe } from "../controllers/auth.controller.js"

let router = express.Router()


// ^ register user
router.post("/register", register)

// ^ login
router.post("/login", login)

// ^ get all users
router.get("/users", requireAuth, getUsers)

// ^ logout
router.post("/logout", logout)

// ^ who's logged in
router.get("/me", requireAuth, getMe)


export default router
