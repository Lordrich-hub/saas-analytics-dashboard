import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Plan, ApiResponse } from '../../models';

@Injectable({ providedIn: 'root' })
export class PlansService {
  private readonly base = `${environment.apiUrl}/plans`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<ApiResponse<Plan[]>> {
    return this.http.get<ApiResponse<Plan[]>>(this.base);
  }

  getById(id: string): Observable<ApiResponse<Plan>> {
    return this.http.get<ApiResponse<Plan>>(`${this.base}/${id}`);
  }

  create(data: Omit<Plan, 'id' | 'createdAt' | 'updatedAt'>): Observable<ApiResponse<Plan>> {
    return this.http.post<ApiResponse<Plan>>(this.base, data);
  }

  update(id: string, data: Partial<Plan>): Observable<ApiResponse<Plan>> {
    return this.http.patch<ApiResponse<Plan>>(`${this.base}/${id}`, data);
  }
}
