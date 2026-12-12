import express from "express"
import requireAuth from "../middlewares/requireAuth.middleware.js"
import { createSpace, getSpaces } from "../controllers/space.controller.js"

let router = express.Router()

// ^ create space
router.post("/register", requireAuth, createSpace)

router.get("/spaces", requireAuth, getSpaces)

export default router
