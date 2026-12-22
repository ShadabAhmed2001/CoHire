import { z } from "zod"
import Space from "../models/Space.model.js"
import User from "../models/User.model.js"
import ClsHttpError from "../handlers/ClsHttpError.js"


let spaceRegisterSchema = z.object({
    name: z.string("Name is required").trim().min(1, "Name is required"),
    location: z.string("Location is required").trim().min(1, "Location is required")
})


// ^ create space
export let createSpace = async (req, res) => {

    let validate = spaceRegisterSchema.safeParse(req.body)

    if (!validate.success) {
        throw new ClsHttpError(400, validate.error.issues[0].message)
    }

    let { name, location } = validate.data

    let user = await User.findById(req.userID)

    if (user.space) {
        throw new ClsHttpError(409, "You already have a space.")
    }

    let addedSpace = await Space.create({
        name: name,
        location: location,
        admin: req.userID
    })

    user.role = "space_admin"
    user.space = addedSpace._id
    await user.save()

    res.status(201).send({
        _id: addedSpace._id,
        name: addedSpace.name,
        location: addedSpace.location
    })
}


export let getSpaces = async (req, res) => {
    let result = await Space.find({})
        // replace the admin's _id with the admin's user, but bring only "name" (and _id). Any logged-in user can call this, so don't send email or role.
        .populate("admin", "name")
    res.send(result)
}
