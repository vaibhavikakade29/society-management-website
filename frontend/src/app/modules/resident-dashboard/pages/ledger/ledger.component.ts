import { Component, OnInit } from '@angular/core';
import {
  LedgerService,
  LedgerEntry,
  LedgerSummary
} from 'src/app/core/services/ledger.service';

@Component({
  selector: 'app-ledger',
  templateUrl: './ledger.component.html',
  styleUrls: ['./ledger.component.css']
})
export class LedgerComponent implements OnInit {

  ledger: LedgerEntry[] = [];

  summary: LedgerSummary = {
    totalBilled: 0,
    totalPaid: 0,
    balanceDue: 0
  };

  loading = true;
  errorMessage = '';

  constructor(
    private ledgerService: LedgerService
  ) { }

  ngOnInit(): void {

    this.loadLedger();

  }

  loadLedger(): void {

    this.loading = true;

    this.ledgerService.getMyLedger().subscribe({

      next: (response) => {

        this.ledger = response.ledger || [];

        this.summary = response.summary;

        this.loading = false;

      },

      error: (error) => {

        console.log(error);

        this.errorMessage =
          error.error?.message ||
          'Unable to load ledger.';

        this.loading = false;

      }

    });

  }

}