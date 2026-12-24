
import Company from "../models/Company.model.js"
import { z } from "zod"
import mongoose from "mongoose"
import ClsHttpError from "../handlers/ClsHttpError.js"
import User from "../models/User.model.js"

// ^ register company: a logged-in user creates a company in a space and becomes its admin
export let registerCompany = async (req, res) => {

    // body must have a company name and the space's _id (as a string)
    let companyRegisterSchema = z.object({
        name: z.string("Company name is requried").trim().min(1, "Company name is requried"),
        space: z.string("Space is requried").trim().min(1, "Space is requried"),
    })

    let validate = companyRegisterSchema.safeParse(req.body)

    if (!validate.success) {
        throw new ClsHttpError(400, validate.error.issues[0].message)
    }


    let { name, space } = validate.data

    // checks the shape only (24 hex characters), not if the space exists. Stops "abc" giving a 500
    if (!mongoose.isValidObjectId(space)) {
        throw new ClsHttpError(400, "Invalid space id")
    }

    // status is not set, so it starts as "pending" until the space admin approves
    let addedCompany = await Company.create({
        name: name,
        space: space,
        companyAdmin: req.userID // from the JWT, never from the body
    })

    // link the user to the new company and make them its admin
    let user = await User.findById(req.userID)
    user.role = "company_admin"
    user.space = space
    user.company = addedCompany._id
    await user.save()

    res.status(201).send({
        _id: addedCompany._id,
        name: addedCompany.name,
        space: addedCompany.space
    })

}



// ^ list companies (for now: all spaces; later filter by the user's space)
export let getRegisteredCompanies = async (req, res) => {

    let companies = await Company.find({})

    res.send(companies)
}