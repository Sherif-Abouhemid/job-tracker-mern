const mongoose = require("mongoose")

const InterviewSchema = new mongoose.Schema({
    application: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Application",
        required: true,
    },
    round: {
        type: String,
        required: true,
    },
    date: {
        type: Date,
        required: true,
    },
    type: {
        type: String,
        enum: ["phone", "online", "onsite"],
        default: "online",
    },
    interviewer: {
        type: String,
    },
    result: {
        type: String,
        enum: ["pending", "passed", "failed"],
        default: "pending",
    },
    notes: {
        type: String,
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
}, { timestamps: true })

module.exports = mongoose.model("Interview", InterviewSchema)
