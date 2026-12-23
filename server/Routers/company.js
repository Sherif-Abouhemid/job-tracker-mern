const express = require('express');
const router = express.Router();
const companyController = require('../Controllers/company');

router.post("/create", companyController.createCompany);
router.get("/getallcompanies", companyController.getAllCompanies);
router.get("/getcompany/:id", companyController.getCompanyById);
router.put("/updatecompany/:id", companyController.updateCompany);
router.delete("/deletecompany/:id", companyController.deleteCompany);
module.exports = router;
