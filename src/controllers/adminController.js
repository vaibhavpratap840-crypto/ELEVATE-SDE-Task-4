const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { run, get, all } = require("../config/db");
const { JWT_SECRET } = require("../middleware/auth");
const { normalizeId, generateNextId } = require("./publicController");

async function adminLogin(req, res) {
  try {
    const { username, password } = req.body || {};

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required",
      });
    }

    const admin = await get("SELECT * FROM Admins WHERE username = ?", [
      String(username).trim(),
    ]);

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password",
      });
    }

    const isMatch = await bcrypt.compare(String(password), admin.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password",
      });
    }

    const token = jwt.sign(
      { id: admin.id, username: admin.username, role: "admin" },
      JWT_SECRET,
      { expiresIn: "12h" }
    );

    return res.status(200).json({
      success: true,
      message: "Admin login successful",
      token,
    });
  } catch (err) {
    console.error("Error during admin login:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

async function listApplications(req, res) {
  try {
    const applications = await all(
      `SELECT a.applicationId, a.name, a.phone, a.gender, a.city, a.state, a.status, a.rejectionReason, a.submittedAt,
              c.certificateId
       FROM Applications a
       LEFT JOIN Certificates c ON a.applicationId = c.applicationId
       ORDER BY a.submittedAt DESC`
    );

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (err) {
    console.error("Error listing applications:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

async function approveApplication(req, res) {
  try {
    const applicationId = normalizeId(req.params.applicationId);

    const app = await get(
      "SELECT * FROM Applications WHERE UPPER(applicationId) = ?",
      [applicationId]
    );

    if (!app) {
      return res.status(404).json({
        success: false,
        message: `Application ${applicationId} not found`,
      });
    }

    if (app.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: `Application ${app.applicationId} is already ${app.status}`,
      });
    }

    const certificateId = await generateNextId("Certificates", "certificateId", "CERT");
    const issuedOn = new Date().toISOString();

    await run("UPDATE Applications SET status = 'Approved' WHERE applicationId = ?", [
      app.applicationId,
    ]);

    await run(
      `INSERT INTO Certificates (certificateId, applicationId, issuedOn, status)
       VALUES (?, ?, ?, 'Valid')`,
      [certificateId, app.applicationId, issuedOn]
    );

    return res.status(200).json({
      success: true,
      message: `Application ${app.applicationId} approved! Certificate ${certificateId} issued.`,
      applicationId: app.applicationId,
      status: "Approved",
      certificateId,
      issuedOn,
    });
  } catch (err) {
    console.error("Error approving application:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

async function rejectApplication(req, res) {
  try {
    const applicationId = normalizeId(req.params.applicationId);
    const reason = req.body && req.body.reason ? String(req.body.reason).trim() : null;

    const app = await get(
      "SELECT * FROM Applications WHERE UPPER(applicationId) = ?",
      [applicationId]
    );

    if (!app) {
      return res.status(404).json({
        success: false,
        message: `Application ${applicationId} not found`,
      });
    }

    if (app.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: `Application ${app.applicationId} is already ${app.status}`,
      });
    }

    await run(
      "UPDATE Applications SET status = 'Rejected', rejectionReason = ? WHERE applicationId = ?",
      [reason, app.applicationId]
    );

    return res.status(200).json({
      success: true,
      message: `Application ${app.applicationId} rejected.`,
      applicationId: app.applicationId,
      status: "Rejected",
      reason,
    });
  } catch (err) {
    console.error("Error rejecting application:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

async function listCertificates(req, res) {
  try {
    const certificates = await all(
      `SELECT c.certificateId, c.applicationId, a.name, a.phone, a.city, a.state, c.issuedOn, c.status
       FROM Certificates c
       INNER JOIN Applications a ON c.applicationId = a.applicationId
       ORDER BY c.issuedOn DESC`
    );

    return res.status(200).json({
      success: true,
      count: certificates.length,
      certificates,
    });
  } catch (err) {
    console.error("Error listing certificates:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

async function revokeCertificate(req, res) {
  try {
    const certificateId = normalizeId(req.params.certificateId);

    const cert = await get(
      "SELECT * FROM Certificates WHERE UPPER(certificateId) = ?",
      [certificateId]
    );

    if (!cert) {
      return res.status(404).json({
        success: false,
        message: `Certificate ${certificateId} not found`,
      });
    }

    if (cert.status === "Revoked") {
      return res.status(400).json({
        success: false,
        message: `Certificate ${cert.certificateId} is already revoked`,
      });
    }

    await run("UPDATE Certificates SET status = 'Revoked' WHERE certificateId = ?", [
      cert.certificateId,
    ]);

    return res.status(200).json({
      success: true,
      message: `Certificate ${cert.certificateId} has been revoked.`,
      certificateId: cert.certificateId,
      status: "Revoked",
    });
  } catch (err) {
    console.error("Error revoking certificate:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

module.exports = {
  adminLogin,
  listApplications,
  approveApplication,
  rejectApplication,
  listCertificates,
  revokeCertificate,
};
