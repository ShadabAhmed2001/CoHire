import express from "express"
import { getRegisteredCompanies, registerCompany } from "../controllers/company.controller.js"


// requireAuth is on the mount line in index.js, so every route here needs login
let router = express.Router()


router.post("/register", registerCompany)

router.get("/companies", getRegisteredCompanies)

export default router