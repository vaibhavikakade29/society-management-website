import { Component, OnInit } from '@angular/core';
import {
  LedgerService,
  SocietyLedgerEntry,
  SocietyLedgerSummary
} from 'src/app/core/services/ledger.service';

@Component({
  selector: 'app-society-ledger',
  templateUrl: './society-ledger.component.html',
  styleUrls: ['./society-ledger.component.css']
})
export class SocietyLedgerComponent implements OnInit {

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

  ledger: SocietyLedgerEntry[] = [];

  summary: SocietyLedgerSummary = {
    openingBalance: 0,
    totalIncome: 0,
    totalExpense: 0,
    closingBalance: 0
  };

  // Filters
  filterMonth = '';
  filterYear: number | null = new Date().getFullYear();

  loading = true;
  errorMessage = '';

  constructor(
    private ledgerService: LedgerService
  ) { }

  ngOnInit(): void {

    this.loadLedger();

  }

  /**
   * ==========================================
   * Load Society Ledger
   * ==========================================
   */
  loadLedger(): void {

    this.loading = true;

    this.errorMessage = '';

    this.ledgerService.getSocietyLedger(

      this.filterMonth,

      this.filterYear || ''

    ).subscribe({

      next: (response) => {

        this.ledger = response.ledger || [];

        this.summary = response.summary;

        this.loading = false;

      },

      error: (error) => {

        console.log(error);

        this.errorMessage =
          error.error?.message ||
          'Unable to load society ledger.';

        this.loading = false;

      }

    });

  }

  /**
   * ==========================================
   * Clear Filters (all time)
   * ==========================================
   */
  showAllTime(): void {

    this.filterMonth = '';

    this.filterYear = null;

    this.loadLedger();

  }

  /**
   * ==========================================
   * Reset to current year
   * ==========================================
   */
  resetFilters(): void {

    this.filterMonth = '';

    this.filterYear = new Date().getFullYear();

    this.loadLedger();

  }

}