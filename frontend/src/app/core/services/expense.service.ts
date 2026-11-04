import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpHeaders,
  HttpParams
} from '@angular/common/http';
import { Observable } from 'rxjs';

/**
 * One expense record
 */
export interface Expense {
  _id: string;
  title: string;
  category: string;
  amount: number;
  expenseDate: string;
  paymentMode: string;
  remarks: string;
  addedBy?: { _id: string; fullName: string };
}

/**
 * Data sent when adding / editing an expense
 */
export interface ExpensePayload {
  title: string;
  category: string;
  amount: number;
  expenseDate: string;
  paymentMode: string;
  remarks: string;
}

@Injectable({
  providedIn: 'root'
})
export class ExpenseService {

  private apiUrl = 'http://localhost:5000/api/expenses';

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
   * Admin - Get Expenses (with optional filters)
   * ==========================================
   */
  getExpenses(
    month?: string | number,
    year?: string | number,
    category?: string
  ): Observable<any> {

    let params = new HttpParams();

    if (year) {
      params = params.set('year', String(year));

      if (month) {
        params = params.set('month', String(month));
      }
    }

    if (category) {
      params = params.set('category', category);
    }

    return this.http.get(

      this.apiUrl,

      {
        headers: this.getHeaders(),
        params
      }

    );

  }

  /**
   * ==========================================
   * Admin - Add Expense
   * ==========================================
   */
  addExpense(data: ExpensePayload): Observable<any> {

    return this.http.post(

      this.apiUrl,

      data,

      {
        headers: this.getHeaders()
      }

    );

  }

  /**
   * ==========================================
   * Admin - Update Expense
   * ==========================================
   */
  updateExpense(id: string, data: ExpensePayload): Observable<any> {

    return this.http.put(

      `${this.apiUrl}/${id}`,

      data,

      {
        headers: this.getHeaders()
      }

    );

  }

  /**
   * ==========================================
   * Admin - Delete Expense
   * ==========================================
   */
  deleteExpense(id: string): Observable<any> {

    return this.http.delete(

      `${this.apiUrl}/${id}`,

      {
        headers: this.getHeaders()
      }

    );

  }

}