const Maintenance = require("../models/Maintenance");
const Expense = require("../models/Expense");

/**
 * =====================================================
 * Resident - My Ledger
 * GET /api/ledger/my
 * -----------------------------------------------------
 * Built from the resident's own maintenance bills:
 *   Bill raised      -> Debit  (resident owes money)
 *   Payment received -> Credit (resident paid money)
 * A bill counts as paid only when its status is "Paid".
 * =====================================================
 */
const getMyLedger = async (req, res) => {

    try {

        const bills = await Maintenance.find({

            residentId: req.user._id,

            isActive: true

        }).sort({ createdAt: 1 });

        const entries = [];

        bills.forEach((bill) => {

            // Bill raised (debit)
            entries.push({

                date: bill.createdAt,
                description: `Maintenance bill - ${bill.billMonth} ${bill.billYear}`,
                debit: bill.maintenanceAmount,
                credit: 0,
                billId: bill._id

            });

            // Payment received (credit)
            if (bill.status === "Paid") {

                entries.push({

                    date: bill.paymentDate || bill.verifiedAt,
                    description: `Payment received (${bill.paymentMode}) - ${bill.billMonth} ${bill.billYear}`,
                    debit: 0,
                    credit: bill.maintenanceAmount,
                    billId: bill._id

                });

            }

        });

        // Oldest first
        entries.sort((a, b) => new Date(a.date) - new Date(b.date));

        // Running balance
        let balance = 0;

        const ledger = entries.map((entry) => {

            balance += entry.debit - entry.credit;

            return { ...entry, balance };

        });

        const totalBilled = entries.reduce((sum, e) => sum + e.debit, 0);
        const totalPaid = entries.reduce((sum, e) => sum + e.credit, 0);

        return res.status(200).json({

            success: true,

            summary: {
                totalBilled,
                totalPaid,
                balanceDue: totalBilled - totalPaid
            },

            ledger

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
 * Admin - Society Ledger
 * GET /api/ledger/society
 * Optional filters: ?month=10&year=2026
 * -----------------------------------------------------
 *   Money IN  : maintenance bills with status "Paid"
 *   Money OUT : expenses
 *   Balance   : cash in hand (opening balance carried
 *               forward when a month / year is selected)
 * =====================================================
 */
const getSocietyLedger = async (req, res) => {

    try {

        const { month, year } = req.query;

        // ======================================
        // Date range (optional)
        // ======================================

        let start = null;
        let end = null;

        if (year) {

            const y = Number(year);

            if (month) {

                const m = Number(month);

                start = new Date(y, m - 1, 1);
                end = new Date(y, m, 1);

            }

            else {

                start = new Date(y, 0, 1);
                end = new Date(y + 1, 0, 1);

            }

        }

        // ======================================
        // Get money in and money out
        // ======================================

        const [paidBills, expenses] = await Promise.all([

            Maintenance.find({ status: "Paid", isActive: true }),

            Expense.find({ isActive: true })

        ]);

        const allEntries = [];

        paidBills.forEach((bill) => {

            allEntries.push({

                date: bill.paymentDate || bill.verifiedAt || bill.updatedAt,
                description: `Maintenance - ${bill.residentName} (${bill.flatNo}) - ${bill.billMonth} ${bill.billYear} [${bill.paymentMode}]`,
                type: "Income",
                income: bill.maintenanceAmount,
                expense: 0

            });

        });

        expenses.forEach((expense) => {

            allEntries.push({

                date: expense.expenseDate,
                description: `${expense.title} (${expense.category})`,
                type: "Expense",
                income: 0,
                expense: expense.amount

            });

        });

        // Oldest first
        allEntries.sort((a, b) => new Date(a.date) - new Date(b.date));

        // ======================================
        // Opening balance + entries in range
        // ======================================

        let openingBalance = 0;

        const entriesInRange = [];

        allEntries.forEach((entry) => {

            const entryDate = new Date(entry.date);

            if (start && entryDate < start) {

                // Before the selected period -> carried forward
                openingBalance += entry.income - entry.expense;

            }

            else if (end && entryDate >= end) {

                // After the selected period -> ignore

            }

            else {

                entriesInRange.push(entry);

            }

        });

        // ======================================
        // Running balance
        // ======================================

        let balance = openingBalance;

        const ledger = entriesInRange.map((entry) => {

            balance += entry.income - entry.expense;

            return { ...entry, balance };

        });

        const totalIncome = entriesInRange.reduce((sum, e) => sum + e.income, 0);
        const totalExpense = entriesInRange.reduce((sum, e) => sum + e.expense, 0);

        return res.status(200).json({

            success: true,

            summary: {
                openingBalance,
                totalIncome,
                totalExpense,
                closingBalance: openingBalance + totalIncome - totalExpense
            },

            ledger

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

    getMyLedger,
    getSocietyLedger

};