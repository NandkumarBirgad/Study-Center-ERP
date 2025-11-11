import mongoose from "../config/db.js";

const centerSchema = new mongoose.Schema({
    centerName : {
        type: String,
    },
    city:{
        type: String
    },
    state:{
        type: String
    },
    deleted: {
        type: Boolean,
        default: false
    }
})

export default mongoose.model('Center', centerSchema);