import { z } from "zod"
import Space from "../models/Space.model.js"
import User from "../models/User.model.js"
import ClsHttpError from "../handlers/ClsHttpError.js"




// ^ create space
export let createSpace = async (req, res) => {

    let spaceRegisterSchema = z.object({
        name: z.string("Space name is required").trim().min(1, "Space name is required"),
        location: z.string("Space location is required").trim().min(1, "Space location is required")
    })

    let validate = spaceRegisterSchema.safeParse(req.body)

    if (!validate.success) {
        throw new ClsHttpError(400, validate.error.issues[0].message)
    }

    let { name, location } = validate.data

    let user = await User.findById(req.userID)

    // one user = one space. Checked before create, so no extra space is saved
    if (user.space) {
        throw new ClsHttpError(409, "You already have a space.")
    }

    let addedSpace = await Space.create({
        name: name,
        location: location,
        spaceAdmin: req.userID // from the JWT, never from the body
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


// ^ list all spaces, so a user can pick one
export let getSpaces = async (req, res) => {
    let result = await Space.find({})
        // replace the spaceAdmin's _id with the admin's user, but bring only "name" (and _id). Any logged-in user can call this, so don't send email or role.
        .populate("spaceAdmin", "name")
    res.send(result)
}
