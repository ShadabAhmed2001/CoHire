import express from "express"
import { createSpace, getSpaces } from "../controllers/space.controller.js"

// requireAuth is on the mount line in index.js, so every route here needs login
let router = express.Router()

// ^ create space
router.post("/register", createSpace)

router.get("/spaces", getSpaces)

export default router
