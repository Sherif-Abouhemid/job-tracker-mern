const mongoose = require("mongoose")

// a notice the admin shows to every logged-in user (for example "the site will be down tonight")
const AnnouncementSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    message: {
        type: String,
        required: true,
    },
    type: {
        type: String,
        enum: ["info", "warning", "success"],
        default: "info",
    },
    // only active announcements are shown to users
    active: {
        type: Boolean,
        default: true,
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
    },
}, { timestamps: true })

module.exports = mongoose.model("Announcement", AnnouncementSchema)
