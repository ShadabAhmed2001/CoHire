import express from "express"
import { approveCompany, getRegisteredCompanies, registerCompany } from "../controllers/company.controller.js"
import requireSpaceAdmin from "../middlewares/requireSpaceAdmin.middleware.js"


// requireAuth is on the mount line in index.js, so every route here needs login
let router = express.Router()


router.post("/register", registerCompany)

router.get("/companies", getRegisteredCompanies)

// PATCH = change part of an existing item (only status). POST creates a new one, PUT replaces the whole item. Only "space_admin" can approve a company
router.patch("/:id/approve", requireSpaceAdmin, approveCompany)

export default router