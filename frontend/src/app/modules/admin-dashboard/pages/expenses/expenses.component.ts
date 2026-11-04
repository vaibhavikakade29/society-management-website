import { Component, OnInit } from '@angular/core';
import {
  ExpenseService,
  Expense,
  ExpensePayload
} from 'src/app/core/services/expense.service';

@Component({
  selector: 'app-expenses',
  templateUrl: './expenses.component.html',
  styleUrls: ['./expenses.component.css']
})
export class ExpensesComponent implements OnInit {

  categories: string[] = [
    'Electricity',
    'Water',
    'Security',
    'Cleaning',
    'Repairs',
    'Salary',
    'Festival / Event',
    'Other'
  ];

  paymentModes: string[] = [
    'Cash',
    'UPI',
    'Net Banking',
    'Cheque'
  ];

  months = [
    { value: '', name: 'All Months' },
    { value: '1', name: 'January' },
    { value: '2', name: 'February' },
    { value: '3', name: 'March' },
    { value: '4', name: 'April' },
    { value: '5', name: 'May' },
    { value: '6', name: 'June' },
    { value: '7', name: 'July' },
    { value: '8', name: 'August' },
    { value: '9', name: 'September' },
    { value: '10', name: 'October' },
    { value: '11', name: 'November' },
    { value: '12', name: 'December' }
  ];

  expenses: Expense[] = [];
  totalAmount = 0;

  // Add / Edit form
  form: ExpensePayload = this.emptyForm();
  editingId = '';

  // Filters
  filterMonth = '';
  filterYear: number | null = new Date().getFullYear();
  filterCategory = '';

  // Messages
  successMessage = '';
  errorMessage = '';

  // Delete modal
  showDeleteModal = false;
  deleteId = '';

  constructor(
    private expenseService: ExpenseService
  ) { }

  ngOnInit(): void {

    this.loadExpenses();

  }

  /**
   * Blank form (date defaults to today)
   */
  emptyForm(): ExpensePayload {

    return {
      title: '',
      category: 'Other',
      amount: 0,
      expenseDate: new Date().toISOString().substring(0, 10),
      paymentMode: 'Cash',
      remarks: ''
    };

  }

  /**
   * ==========================================
   * Load Expenses (uses the filters)
   * ==========================================
   */
  loadExpenses(): void {

    this.expenseService.getExpenses(

      this.filterMonth,
      this.filterYear || '',
      this.filterCategory

    ).subscribe({

      next: (response) => {

        this.expenses = response.expenses || [];

        this.totalAmount = response.totalAmount || 0;

      },

      error: () => {

        this.showError('Unable to load expenses.');

      }

    });

  }

  /**
   * ==========================================
   * Clear Filters
   * ==========================================
   */
  clearFilters(): void {

    this.filterMonth = '';
    this.filterYear = new Date().getFullYear();
    this.filterCategory = '';

    this.loadExpenses();

  }

  /**
   * ==========================================
   * Save (Add or Update)
   * ==========================================
   */
  saveExpense(): void {

    if (
      !this.form.title.trim() ||
      !this.form.amount ||
      this.form.amount <= 0 ||
      !this.form.expenseDate
    ) {

      this.showError('Please enter title, amount (more than 0) and date.');

      return;

    }

    const payload: ExpensePayload = {

      ...this.form,

      amount: Number(this.form.amount)

    };

    const request = this.editingId

      ? this.expenseService.updateExpense(this.editingId, payload)

      : this.expenseService.addExpense(payload);

    request.subscribe({

      next: (response: any) => {

        this.showSuccess(response.message);

        this.resetForm();

        this.loadExpenses();

      },

      error: (error) => {

        console.log(error);

        this.showError(
          error.error?.message ||
          'Unable to save expense.'
        );

      }

    });

  }

  /**
   * ==========================================
   * Edit
   * ==========================================
   */
  editExpense(expense: Expense): void {

    this.editingId = expense._id;

    this.form = {

      title: expense.title,
      category: expense.category,
      amount: expense.amount,
      expenseDate: expense.expenseDate
        ? new Date(expense.expenseDate).toISOString().substring(0, 10)
        : '',
      paymentMode: expense.paymentMode,
      remarks: expense.remarks || ''

    };

    window.scrollTo({ top: 0, behavior: 'smooth' });

  }

  /**
   * ==========================================
   * Reset Form
   * ==========================================
   */
  resetForm(): void {

    this.editingId = '';

    this.form = this.emptyForm();

  }

  /**
   * ==========================================
   * Delete
   * ==========================================
   */
  openDeleteModal(id: string): void {

    this.deleteId = id;

    this.showDeleteModal = true;

  }

  cancelDelete(): void {

    this.deleteId = '';

    this.showDeleteModal = false;

  }

  confirmDelete(): void {

    this.expenseService.deleteExpense(this.deleteId).subscribe({

      next: (response: any) => {

        this.showSuccess(response.message);

        this.cancelDelete();

        this.loadExpenses();

      },

      error: (error) => {

        console.log(error);

        this.cancelDelete();

        this.showError(
          error.error?.message ||
          'Unable to delete expense.'
        );

      }

    });

  }

  /**
   * ==========================================
   * Messages
   * ==========================================
   */
  showSuccess(message: string): void {

    this.successMessage = message;

    this.errorMessage = '';

    setTimeout(() => {

      this.successMessage = '';

    }, 3000);

  }

  showError(message: string): void {

    this.errorMessage = message;

    this.successMessage = '';

    setTimeout(() => {

      this.errorMessage = '';

    }, 3000);

  }

}