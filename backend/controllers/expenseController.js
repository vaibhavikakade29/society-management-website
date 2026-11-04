const mongoose = require("mongoose");
const Expense = require("../models/Expense");

// Allowed values come straight from the model, so they stay in sync
const CATEGORIES = Expense.schema.path("category").enumValues;
const PAYMENT_MODES = Expense.schema.path("paymentMode").enumValues;

/**
 * =====================================================
 * Admin - Add Expense
 * POST /api/expenses
 * =====================================================
 */
const addExpense = async (req, res) => {

    try {

        const {
            title,
            category,
            amount,
            expenseDate,
            paymentMode,
            remarks
        } = req.body;

        // ======================================
        // Validation
        // ======================================

        if (!title || !title.trim() || amount === undefined || !expenseDate) {

            return res.status(400).json({

                success: false,
                message: "Title, amount and date are required."

            });

        }

        if (isNaN(Number(amount)) || Number(amount) <= 0) {

            return res.status(400).json({

                success: false,
                message: "Amount must be a number greater than 0."

            });

        }

        if (isNaN(new Date(expenseDate).getTime())) {

            return res.status(400).json({

                success: false,
                message: "Please enter a valid date."

            });

        }

        if (category && !CATEGORIES.includes(category)) {

            return res.status(400).json({

                success: false,
                message: "Invalid expense category."

            });

        }

        if (paymentMode && !PAYMENT_MODES.includes(paymentMode)) {

            return res.status(400).json({

                success: false,
                message: "Invalid payment mode."

            });

        }

        // ======================================
        // Create Expense
        // ======================================

        const expense = await Expense.create({

            title: title.trim(),
            category,
            amount: Number(amount),
            expenseDate,
            paymentMode,
            remarks,
            addedBy: req.user._id

        });

        return res.status(201).json({

            success: true,
            message: "Expense added successfully.",
            expense

        });

    }

    catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,
            message: "Internal Server Error."

        });

    }

};

/**
 * =====================================================
 * Admin - Get All Expenses
 * GET /api/expenses
 * Optional filters: ?month=10&year=2026&category=Repairs
 * =====================================================
 */
const getAllExpenses = async (req, res) => {

    try {

        const { month, year, category } = req.query;

        const filter = { isActive: true };

        // Month + year filter
        if (year) {

            const y = Number(year);

            if (month) {

                const m = Number(month);

                filter.expenseDate = {
                    $gte: new Date(y, m - 1, 1),
                    $lt: new Date(y, m, 1)
                };

            }

            else {

                filter.expenseDate = {
                    $gte: new Date(y, 0, 1),
                    $lt: new Date(y + 1, 0, 1)
                };

            }

        }

        // Category filter
        if (category) {

            filter.category = category;

        }

        const expenses = await Expense.find(filter)

            .populate("addedBy", "fullName")

            .sort({ expenseDate: -1, createdAt: -1 });

        const totalAmount = expenses.reduce(

            (sum, expense) => sum + expense.amount,

            0

        );

        return res.status(200).json({

            success: true,
            count: expenses.length,
            totalAmount,
            expenses

        });

    }

    catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,
            message: "Internal Server Error."

        });

    }

};

/**
 * =====================================================
 * Admin - Update Expense
 * PUT /api/expenses/:id
 * =====================================================
 */
const updateExpense = async (req, res) => {

    try {

        if (!mongoose.isValidObjectId(req.params.id)) {

            return res.status(400).json({

                success: false,
                message: "Invalid expense id."

            });

        }

        const expense = await Expense.findOne({

            _id: req.params.id,
            isActive: true

        });

        if (!expense) {

            return res.status(404).json({

                success: false,
                message: "Expense not found."

            });

        }

        const {
            title,
            category,
            amount,
            expenseDate,
            paymentMode,
            remarks
        } = req.body;

        if (title !== undefined) {

            if (!title.trim()) {

                return res.status(400).json({

                    success: false,
                    message: "Title cannot be empty."

                });

            }

            expense.title = title.trim();

        }

        if (category !== undefined) {

            if (!CATEGORIES.includes(category)) {

                return res.status(400).json({

                    success: false,
                    message: "Invalid expense category."

                });

            }

            expense.category = category;

        }

        if (amount !== undefined) {

            if (isNaN(Number(amount)) || Number(amount) <= 0) {

                return res.status(400).json({

                    success: false,
                    message: "Amount must be a number greater than 0."

                });

            }

            expense.amount = Number(amount);

        }

        if (expenseDate !== undefined) {

            if (isNaN(new Date(expenseDate).getTime())) {

                return res.status(400).json({

                    success: false,
                    message: "Please enter a valid date."

                });

            }

            expense.expenseDate = expenseDate;

        }

        if (paymentMode !== undefined) {

            if (!PAYMENT_MODES.includes(paymentMode)) {

                return res.status(400).json({

                    success: false,
                    message: "Invalid payment mode."

                });

            }

            expense.paymentMode = paymentMode;

        }

        if (remarks !== undefined) {

            expense.remarks = remarks;

        }

        await expense.save();

        return res.status(200).json({

            success: true,
            message: "Expense updated successfully.",
            expense

        });

    }

    catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,
            message: "Internal Server Error."

        });

    }

};

/**
 * =====================================================
 * Admin - Delete Expense (soft delete)
 * DELETE /api/expenses/:id
 * =====================================================
 */
const deleteExpense = async (req, res) => {

    try {

        if (!mongoose.isValidObjectId(req.params.id)) {

            return res.status(400).json({

                success: false,
                message: "Invalid expense id."

            });

        }

        const expense = await Expense.findOne({

            _id: req.params.id,
            isActive: true

        });

        if (!expense) {

            return res.status(404).json({

                success: false,
                message: "Expense not found."

            });

        }

        expense.isActive = false;

        await expense.save();

        return res.status(200).json({

            success: true,
            message: "Expense deleted successfully."

        });

    }

    catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,
            message: "Internal Server Error."

        });

    }

};

module.exports = {

    addExpense,
    getAllExpenses,
    updateExpense,
    deleteExpense

};