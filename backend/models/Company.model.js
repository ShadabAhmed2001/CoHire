import mongoose from "mongoose"


let companySchema = mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    space: {
        type: String,

    }
})