const mongoose = require("mongoose")

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    password: {
        type: String,
        required: true,
        minlength: 8,
    },
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user",
    },
    // false when an admin suspends the account (the user cannot log in)
    active: {
        type: Boolean,
        default: true,
    },
    // the Google account id, for users who log in with Google
    googleId: {
        type: String,
    },
    // forgot password: hashed reset token + when it stops working
    resetToken: {
        type: String,
    },
    resetTokenExpires: {
        type: Date,
    },
}, { timestamps: true })

module.exports = mongoose.model("User", UserSchema)
