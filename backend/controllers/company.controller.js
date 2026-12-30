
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
    let companies = await Company.find({ space: user.space }).populate("companyAdmin", "name")

    res.send(companies)
}


// ^ approve company: a space admin changes a company's status to "approved"
// requireSpaceAdmin runs before this (see company.route.js), so the role is already checked
export let approveCompany = async (req, res) => {

    if (!mongoose.isValidObjectId(req.params.id)) {
        throw new ClsHttpError(400, "Invalid company _id.")
    }

    // req.params.id is the :id part of the URL
    let company = await Company.findById(req.params.id)

    if (!company) {
        throw new ClsHttpError(404, "Company not found.")
    }

    let user = await User.findById(req.userID)

    // a space admin can approve only their own space's companies
    // .equals compares the id values; != would compare two objects and always say "different"
    if (!company.space.equals(user.space)) {
        throw new ClsHttpError(403, "This company does not belong to your space.")
    }

    if (company.status == "approved") {
        throw new ClsHttpError(409, "Company already approved.")
    }

    company.status = "approved"

    // the change is only in memory until save() writes it to the database
    await company.save()

    res.send({
        _id: company._id,
        name: company.name,
        status: company.status
    })
}