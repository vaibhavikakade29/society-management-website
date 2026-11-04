const mongoose = require("mongoose");

/**
 * ==========================================
 * Expense Model
 * Money going OUT of the society
 * (used by the admin ledger)
 * ==========================================
 */
const expenseSchema = new mongoose.Schema(

    {

        title: {
            type: String,
            required: true,
            trim: true
        },

        category: {
            type: String,
            enum: [
                "Electricity",
                "Water",
                "Security",
                "Cleaning",
                "Repairs",
                "Salary",
                "Festival / Event",
                "Other"
            ],
            default: "Other"
        },

        amount: {
            type: Number,
            required: true,
            min: 0
        },

        expenseDate: {
            type: Date,
            required: true
        },

        paymentMode: {
            type: String,
            enum: ["Cash", "UPI", "Net Banking", "Cheque"],
            default: "Cash"
        },

        remarks: {
            type: String,
            default: "",
            trim: true
        },

        addedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        isActive: {
            type: Boolean,
            default: true
        }

    },

    {
        timestamps: true
    }

);

module.exports = mongoose.model("Expense", expenseSchema);