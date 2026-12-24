const express = require('express');
const router = express.Router();
const adminController = require('../Controllers/admin');

router.get("/stats", adminController.getStats);
router.post("/createuser", adminController.createUser);
router.get("/getallusers", adminController.getAllUsers);
router.get("/getuser/:id", adminController.getUser);
router.put("/suspenduser/:id", adminController.suspendUser);
router.post("/sendresetlink/:id", adminController.sendUserResetLink);
router.put("/updateuser/:id", adminController.updateUser);
router.delete("/deleteuser/:id", adminController.deleteUser);
router.get("/getallapplications", adminController.getAllApplications);
router.delete("/deleteapplication/:id", adminController.deleteApplication);
module.exports = router;
