const express = require("express");
const { authenticateAdmin } = require("../middleware/auth");
const {
  adminLogin,
  listApplications,
  approveApplication,
  rejectApplication,
  listCertificates,
  revokeCertificate,
} = require("../controllers/adminController");

const router = express.Router();

router.post("/login", adminLogin);
router.get("/applications", authenticateAdmin, listApplications);
router.patch("/applications/:applicationId/approve", authenticateAdmin, approveApplication);
router.patch("/applications/:applicationId/reject", authenticateAdmin, rejectApplication);
router.get("/certificates", authenticateAdmin, listCertificates);
router.patch("/certificates/:certificateId/revoke", authenticateAdmin, revokeCertificate);
router.get("/certificates/:certificateId/revoke", authenticateAdmin, revokeCertificate);

module.exports = router;
