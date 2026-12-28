
import Company from "../models/Company.model.js"
import { z } from "zod"
import mongoose from "mongoose"
import ClsHttpError from "../handlers/ClsHttpError.js"
import User from "../models/User.model.js"
import Space from "../models/Space.model.js"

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

    // checks the shape only (24 hex characters), not if the space exists. Stops "abc" as space by giving a 400 status
    if (!mongoose.isValidObjectId(space)) {
        throw new ClsHttpError(400, "Invalid space id")
    }

    // if the space _id is valid, then check if the space exists.
    let spaceExists = await Space.findById(space)
    if (!spaceExists) {
        throw new ClsHttpError(404, "Space not found.")
    }

    let user = await User.findById(req.userID)

    // one user = one space and one role. A space admin (or a company admin) must use another account to register a company
    if (user.space) {
        throw new ClsHttpError(409, "You already belong to a space.")
    }

    // status is not set, so it starts as "pending" until the space admin approves
    let addedCompany = await Company.create({
        name: name,
        space: space,
        companyAdmin: req.userID // from the JWT, never from the body
    })

    // link the user to the new company and make them its admin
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


// ^ list companies in the logged-in user's space
export let getRegisteredCompanies = async (req, res) => {
    let user = await User.findById(req.userID)

    // everyone in a space sees all companies in that space, never other space's companies
    let companies = await Company.find({ space: user.space })

    res.send(companies)
}


export let approveCompany = async (req, res) => {
    let company = await Company.findById(req.params.id)

    company.status = "approved"

    await company.save()

    res.send({
        _id: company._id,
        name: company.name,
        status: company.status
    })
}