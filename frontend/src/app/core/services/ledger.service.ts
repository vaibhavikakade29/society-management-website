import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpHeaders,
  HttpParams
} from '@angular/common/http';
import { Observable } from 'rxjs';

/**
 * One row of the ledger
 */
export interface LedgerEntry {
  date: string;
  description: string;
  debit: number;
  credit: number;
  balance: number;
  billId: string;
}

/**
 * Totals shown above the ledger table
 */
export interface LedgerSummary {
  totalBilled: number;
  totalPaid: number;
  balanceDue: number;
}

/**
 * Response of GET /api/ledger/my
 */
export interface LedgerResponse {
  success: boolean;
  summary: LedgerSummary;
  ledger: LedgerEntry[];
}

/**
 * One row of the society ledger (admin)
 */
export interface SocietyLedgerEntry {
  date: string;
  description: string;
  type: 'Income' | 'Expense';
  income: number;
  expense: number;
  balance: number;
}

export interface SocietyLedgerSummary {
  openingBalance: number;
  totalIncome: number;
  totalExpense: number;
  closingBalance: number;
}

/**
 * Response of GET /api/ledger/society
 */
export interface SocietyLedgerResponse {
  success: boolean;
  summary: SocietyLedgerSummary;
  ledger: SocietyLedgerEntry[];
}

@Injectable({
  providedIn: 'root'
})
export class LedgerService {

  private apiUrl = 'http://localhost:5000/api/ledger';

  constructor(
    private http: HttpClient
  ) { }

  /**
   * ==========================================
   * Authorization Header
   * ==========================================
   */
  private getHeaders(): HttpHeaders {

    const token = sessionStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

  }

  /**
   * ==========================================
   * Resident
   * Get My Ledger
   * ==========================================
   */
  getMyLedger(): Observable<LedgerResponse> {

    return this.http.get<LedgerResponse>(

      `${this.apiUrl}/my`,

      {
        headers: this.getHeaders()
      }

    );

  }

  /**
   * ==========================================
   * Admin
   * Get Society Ledger (optional month / year)
   * ==========================================
   */
  getSocietyLedger(
    month?: string | number,
    year?: string | number
  ): Observable<SocietyLedgerResponse> {

    let params = new HttpParams();

    if (year) {

      params = params.set('year', String(year));

      if (month) {
        params = params.set('month', String(month));
      }

    }

    return this.http.get<SocietyLedgerResponse>(

      `${this.apiUrl}/society`,

      {
        headers: this.getHeaders(),
        params
      }

    );

  }

}