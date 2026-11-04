const express = require("express");
const router = express.Router();

const {
    addExpense,
    getAllExpenses,
    updateExpense,
    deleteExpense
} = require("../controllers/expenseController");

const {
    verifyToken,
    verifyAdmin
} = require("../middleware/authMiddleware");

// Add Expense
router.post("/", verifyToken, verifyAdmin, addExpense);

// Get All Expenses
router.get("/", verifyToken, verifyAdmin, getAllExpenses);

// Update Expense
router.put("/:id", verifyToken, verifyAdmin, updateExpense);

// Delete Expense
router.delete("/:id", verifyToken, verifyAdmin, deleteExpense);

module.exports = router;