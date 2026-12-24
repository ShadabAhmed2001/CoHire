import mongoose from "mongoose"


let companySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    // the space this company is in
    space: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Space",
        required: true
    },
    // the user who registered and runs this company
    companyAdmin: {
        ref: "User",
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },
    // "pending" until the space admin approves it
    status: {
        enum: ["pending", "approved"],
        default: "pending",
        type: String
    }
})

let Company = mongoose.model("Company", companySchema)

export default Company