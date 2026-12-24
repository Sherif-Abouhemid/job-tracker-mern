const express = require('express');
const router = express.Router();
const announcementController = require('../Controllers/announcement');

router.post("/create", announcementController.createAnnouncement);
router.get("/getallannouncements", announcementController.getAllAnnouncements);
router.get("/getactive", announcementController.getActiveAnnouncements);
router.put("/updateannouncement/:id", announcementController.updateAnnouncement);
router.delete("/deleteannouncement/:id", announcementController.deleteAnnouncement);
module.exports = router;
