const express = require('express');
const router = express.Router();
const userController = require('../Controllers/user');

router.post("/signup", userController.signup);
router.post("/login", userController.login);
router.post("/google", userController.googleLogin);
router.post("/forgotpassword", userController.forgotPassword);
router.post("/resetpassword/:token", userController.resetPassword);
router.get("/dashboard", userController.getDashboard);
router.get("/profile", userController.getProfile);
router.put("/updateprofile", userController.updateProfile);
router.delete("/deleteprofile", userController.deleteProfile);
module.exports = router;
