const express = require("express");
const router = express.Router();

const personnelController = require("../controllers/personnelController");

// Personnel routes
router.get("/", personnelController.getAllPersonnel);
router.post("/", personnelController.createPersonnel);
router.post("/verify", personnelController.verifyPersonnel);
router.patch("/:id", personnelController.updatePersonnel);

module.exports = router;