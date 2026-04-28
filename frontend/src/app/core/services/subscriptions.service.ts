import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Subscription, ApiResponse, PaginatedResponse } from '../../models';

@Injectable({ providedIn: 'root' })
export class SubscriptionsService {
  private readonly base = `${environment.apiUrl}/subscriptions`;

  constructor(private http: HttpClient) {}

  getAll(page = 1, pageSize = 20): Observable<PaginatedResponse<Subscription>> {
    const params = new HttpParams().set('page', page).set('pageSize', pageSize);
    return this.http.get<PaginatedResponse<Subscription>>(this.base, { params });
  }

  getById(id: string): Observable<ApiResponse<Subscription>> {
    return this.http.get<ApiResponse<Subscription>>(`${this.base}/${id}`);
  }

  create(data: {
    userId: string;
    planId: string;
    billingInterval: 'monthly' | 'yearly';
    trialEnd?: string;
  }): Observable<ApiResponse<Subscription>> {
    return this.http.post<ApiResponse<Subscription>>(this.base, data);
  }

  updateStatus(
    id: string,
    status: Subscription['status'],
    cancelAtPeriodEnd?: boolean,
  ): Observable<ApiResponse<Subscription>> {
    return this.http.patch<ApiResponse<Subscription>>(`${this.base}/${id}/status`, {
      status,
      cancelAtPeriodEnd,
    });
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
