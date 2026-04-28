import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DashboardMetrics, RevenueDataPoint, ApiResponse } from '../../models';

@Injectable({ providedIn: 'root' })
export class MetricsService {
  private readonly base = `${environment.apiUrl}/metrics`;

  constructor(private http: HttpClient) {}

  getDashboardMetrics(): Observable<ApiResponse<DashboardMetrics>> {
    return this.http.get<ApiResponse<DashboardMetrics>>(`${this.base}/dashboard`);
  }

  getRevenueHistory(months = 6): Observable<ApiResponse<RevenueDataPoint[]>> {
    const params = new HttpParams().set('months', months);
    return this.http.get<ApiResponse<RevenueDataPoint[]>>(`${this.base}/revenue`, { params });
  }
}
