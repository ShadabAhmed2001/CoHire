import ClsHttpError from "../handlers/ClsHttpError.js"
import User from "../models/User.model.js"


// lets only a space admin through. Put it on a route after requireAuth, which sets req.userID
let requireSpaceAdmin = async (req, res, next) => {

    // the role is read from the database, not the JWT, so a role change works at once
    let user = await User.findById(req.userID)

    // 401 = we don't know who you are. 403 = we know you, but you are not allowed
    if (user.role != "space_admin") {
        throw new ClsHttpError(403, "You are not allowed to do this.")
    }

    next()
}

export default requireSpaceAdmin