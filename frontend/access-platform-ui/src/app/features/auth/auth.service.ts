import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { LoginRequest } from './login-request.model';
import { LoginResponse } from './login-response.model';
import { AuthMeResponse } from './auth-me.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private baseUrl = '/api/auth';

  private authStateSubject = new BehaviorSubject<boolean>(this.hasToken());
  authState$ = this.authStateSubject.asObservable();

  private currentUserSubject = new BehaviorSubject<AuthMeResponse | null>(null);
  currentUser$ = this.currentUserSubject.asObservable();

  login(payload: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/login`, payload);
  }

  loadMe(): Observable<AuthMeResponse> {
    return this.http.get<AuthMeResponse>(`${this.baseUrl}/me`).pipe(
      tap(user => this.currentUserSubject.next(user))
    );
  }

  saveAuth(response: LoginResponse): void {
    localStorage.setItem('access_token', response.token);
    this.authStateSubject.next(true);
  }

  logout(): void {
    localStorage.removeItem('access_token');
    this.currentUserSubject.next(null);
    this.authStateSubject.next(false);
  }

  getToken(): string | null {
    return localStorage.getItem('access_token');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getCurrentUser(): AuthMeResponse | null {
    return this.currentUserSubject.value;
  }

  getEmail(): string {
    return this.currentUserSubject.value?.email || '';
  }

  getRole(): string {
    return this.currentUserSubject.value?.role || '';
  }

  private hasToken(): boolean {
    return !!localStorage.getItem('access_token');
  }
}
