import { z } from "zod"
import Space from "../models/Space.model.js"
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

    let addedSpace = await Space.create({
        name: name,
        location: location,
        admin: req.userID
    })
    res.status(201).send({
        _id: addedSpace._id,
        name: addedSpace.name,
        location: addedSpace.location
    })
}


export let getSpaces = async (req, res) => {
    let result = await Space.find({})
        .populate("admin") // instead of giving just the _id of admin, populate it with the details of admin
    res.send(result)
}
