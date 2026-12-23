const express = require('express');
const router = express.Router();
const applicationController = require('../Controllers/application');

router.post("/create", applicationController.createApplication);
router.get("/getallapplications", applicationController.getAllApplications);
router.get("/getapplication/:id", applicationController.getApplicationById);
router.get("/exportcsv", applicationController.exportCsv);
router.put("/updatestatus/:id", applicationController.updateStatus);
router.put("/updateapplication/:id", applicationController.updateApplication);
router.delete("/deleteapplication/:id", applicationController.deleteApplication);
module.exports = router;
