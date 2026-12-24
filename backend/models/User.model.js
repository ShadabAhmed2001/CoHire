import mongoose from "mongoose";

let userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    passwordHash: {
        type: String,
        required: true,
        select: false
    },
    role: {
        type: String,
        // enum = the only values allowed. Any other value fails validation
        enum: ["space_admin", "company_admin", "member"],
        // used when no role is given, so every new user starts as "member"
        default: "member"
        // no "required": the default always fills it in
    },
    space: {
        // stores the _id of a space, not a plain string
        type: mongoose.Schema.Types.ObjectId,
        // that _id belongs to the "Space" model (populate needs this)
        ref: "Space",
        // no "required": a new user has no space yet
        // it is filled in when the user creates or joins a space
    },
    company: {
        // the _id of the user's company
        type: mongoose.Schema.Types.ObjectId,
        ref: "Company"
        // no "required": filled in when the user registers or joins a company
    }
})

let User = mongoose.model("User", userSchema)

export default User