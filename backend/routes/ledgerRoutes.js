const express = require("express");
const router = express.Router();

const {
    getMyLedger,
    getSocietyLedger
} = require("../controllers/ledgerController");

const {
    verifyToken,
    verifyResident,
    verifyAdmin
} = require("../middleware/authMiddleware");

/**
 * ==========================================
 * Resident Routes
 * ==========================================
 */

// Get My Ledger
router.get(
    "/my",
    verifyToken,
    verifyResident,
    getMyLedger
);

/**
 * ==========================================
 * Admin Routes
 * ==========================================
 */

// Get Society Ledger (income + expenses)
router.get(
    "/society",
    verifyToken,
    verifyAdmin,
    getSocietyLedger
);

module.exports = router;