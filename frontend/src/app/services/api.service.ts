import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // --- Session Management ---
  saveSession(token: string, user: any): void {
    localStorage.setItem('auth_token', token);
    localStorage.setItem('currentUser', JSON.stringify(user));
  }

  getCurrentUser(): any {
    const userStr = localStorage.getItem('currentUser');
    return userStr ? JSON.parse(userStr) : null;
  }

  getUserId(): number | null {
    const user = this.getCurrentUser();
    return user ? user.id : null;
  }

  getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  isLoggedIn(): boolean {
    return this.getToken() !== null;
  }

  logout(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('currentUser');
  }

  // --- Authentication Module ---
  register(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/register`, data);
  }

  login(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/login`, data).pipe(
      tap((res: any) => {
        if (res && res.token && res.user) {
          this.saveSession(res.token, res.user);
        }
      })
    );
  }

  resetPassword(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/reset-password`, data);
  }

  // --- Profile Management Module ---
  getProfile(userId: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/users/${userId}/profile`);
  }

  updateProfile(userId: number, data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/users/${userId}/profile`, data).pipe(
      tap((updatedUser: any) => {
        const currentUser = this.getCurrentUser();
        if (currentUser && currentUser.id === userId) {
          // Keep username/id unchanged, update other fields
          const newUser = { ...currentUser, ...updatedUser };
          localStorage.setItem('currentUser', JSON.stringify(newUser));
        }
      })
    );
  }

  // --- Plan Management Module ---
  getAllPlans(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/plans`);
  }

  getPlansByType(type: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/plans/type/${type}`);
  }

  getActiveUserPlan(userId: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/users/${userId}/active-plan`);
  }

  upgradeUserPlan(userId: number, planId: number): Observable<any> {
    return this.http.post(`${this.baseUrl}/users/${userId}/upgrade-plan/${planId}`, {});
  }

  // --- Billing Module ---
  getUserBills(userId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/users/${userId}/bills`);
  }

  getBillById(billId: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/bills/${billId}`);
  }

  getStatementBlob(billId: number): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/bills/${billId}/statement`, {
      responseType: 'blob'
    });
  }

  // --- Payment Module ---
  processPayment(userId: number, data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/users/${userId}/payments`, data);
  }

  // --- Transaction Module ---
  getUserTransactions(userId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/users/${userId}/transactions`);
  }

  // --- Data Usage Module ---
  getUserDataUsage(userId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/users/${userId}/usage`);
  }

  // --- Support Ticket Module ---
  getUserTickets(userId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/users/${userId}/tickets`);
  }

  createTicket(userId: number, data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/users/${userId}/tickets`, data);
  }

  askChatbot(message: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/support/chatbot`, { message });
  }

  // --- Notification Module ---
  getUserNotifications(userId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/users/${userId}/notifications`);
  }

  markNotificationAsRead(notificationId: number): Observable<any> {
    return this.http.put(`${this.baseUrl}/notifications/${notificationId}/read`, {});
  }

  // --- Settings Module ---
  getUserSettings(userId: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/users/${userId}/settings`);
  }

  updateUserSettings(userId: number, data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/users/${userId}/settings`, data);
  }
}
