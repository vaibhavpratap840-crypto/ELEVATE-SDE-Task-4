const { run, get, all } = require("../config/db");

function normalizeId(rawId) {
  return String(rawId || "").trim().replace(/^#/, "").toUpperCase();
}

async function generateNextId(table, column, prefix) {
  const rows = await all(`SELECT ${column} AS id FROM ${table}`);
  let maxNum = 0;
  for (const row of rows) {
    const match = String(row.id).match(/(\d+)$/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxNum) maxNum = num;
    }
  }
  return `${prefix}-${String(maxNum + 1).padStart(4, "0")}`;
}

async function createApplication(req, res) {
  try {
    const { name, phone, gender, city, state } = req.body || {};

    const errors = [];
    if (!name || !String(name).trim()) errors.push("Full name is required");
    if (!phone || !String(phone).trim()) {
      errors.push("Phone number is required");
    } else if (!/^\d{10}$/.test(String(phone).trim())) {
      errors.push("Phone number must be exactly 10 digits");
    }
    if (!gender || !String(gender).trim()) errors.push("Gender is required");
    if (!city || !String(city).trim()) errors.push("City is required");
    if (!state || !String(state).trim()) errors.push("State is required");

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors.join(". "),
        errors,
      });
    }

    const applicationId = await generateNextId("Applications", "applicationId", "APP");
    const submittedAt = new Date().toISOString();
    const status = "Pending";

    await run(
      `INSERT INTO Applications (applicationId, name, phone, gender, city, state, status, submittedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        applicationId,
        String(name).trim(),
        String(phone).trim(),
        String(gender).trim(),
        String(city).trim(),
        String(state).trim(),
        status,
        submittedAt,
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Application submitted successfully!",
      applicationId,
      status,
    });
  } catch (err) {
    console.error("Error creating application:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

async function trackApplication(req, res) {
  try {
    const applicationId = normalizeId(req.params.applicationId);

    const app = await get(
      `SELECT applicationId, name, status, rejectionReason, submittedAt
       FROM Applications
       WHERE UPPER(applicationId) = ?`,
      [applicationId]
    );

    if (!app) {
      return res.status(404).json({
        success: false,
        message: `Application ${applicationId} not found`,
      });
    }

    const cert = await get(
      `SELECT certificateId FROM Certificates WHERE applicationId = ?`,
      [app.applicationId]
    );

    return res.status(200).json({
      applicationId: app.applicationId,
      name: app.name,
      status: app.status,
      rejectionReason: app.rejectionReason || null,
      certificateId: cert ? cert.certificateId : null,
      submittedAt: app.submittedAt,
    });
  } catch (err) {
    console.error("Error tracking application:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

async function verifyCertificate(req, res) {
  try {
    const certificateId = normalizeId(req.params.certificateId);

    const cert = await get(
      `SELECT c.certificateId, c.applicationId, a.name, a.phone, a.city, a.state, c.issuedOn, c.status
       FROM Certificates c
       INNER JOIN Applications a ON c.applicationId = a.applicationId
       WHERE UPPER(c.certificateId) = ?`,
      [certificateId]
    );

    if (!cert) {
      return res.status(404).json({
        success: false,
        message: `Certificate ${certificateId} not found`,
      });
    }

    return res.status(200).json({
      certificateId: cert.certificateId,
      applicationId: cert.applicationId,
      name: cert.name,
      phone: cert.phone,
      city: cert.city,
      state: cert.state,
      issuedOn: cert.issuedOn,
      status: cert.status,
    });
  } catch (err) {
    console.error("Error verifying certificate:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

module.exports = {
  createApplication,
  trackApplication,
  verifyCertificate,
  normalizeId,
  generateNextId,
};
