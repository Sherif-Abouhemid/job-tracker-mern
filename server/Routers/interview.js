const express = require('express');
const router = express.Router();
const interviewController = require('../Controllers/interview');

router.post("/create", interviewController.createInterview);
router.get("/getallinterviews", interviewController.getAllInterviews);
router.get("/upcoming", interviewController.getUpcomingInterviews);
router.get("/getinterview/:id", interviewController.getInterviewById);
router.put("/updateinterview/:id", interviewController.updateInterview);
router.delete("/deleteinterview/:id", interviewController.deleteInterview);
module.exports = router;
