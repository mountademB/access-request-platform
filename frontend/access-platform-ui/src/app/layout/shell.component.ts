import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../features/auth/auth.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-shell">
      <aside class="sidebar">
        <h2>Access Platform</h2>
        <nav>
          <a routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
          <a routerLink="/access-requests" routerLinkActive="active">Access Requests</a>
          <a routerLink="/access-requests/new" routerLinkActive="active">New Request</a>
          <a routerLink="/notifications" routerLinkActive="active">Notifications</a>
          <a routerLink="/users" routerLinkActive="active">Users</a>
          <a routerLink="/roles" routerLinkActive="active">Roles</a>
          <a routerLink="/permissions" routerLinkActive="active">Permissions</a>
        </nav>
      </aside>

      <main class="content">
        <header class="topbar">
          <div>
            <h1>Access Request Platform</h1>
          </div>

          <div class="user-box">
            <div class="user-meta" *ngIf="authService.getCurrentUser() as user">
              <strong>{{ user.firstName }} {{ user.lastName }}</strong>
              <span>{{ user.email }} - {{ user.role }}</span>
            </div>
            <button (click)="logout()">Logout</button>
          </div>
        </header>

        <section class="page">
          <router-outlet></router-outlet>
        </section>
      </main>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
      font-family: Arial, sans-serif;
      color: #1f2937;
    }

    .app-shell {
      display: grid;
      grid-template-columns: 180px 1fr;
      min-height: 100vh;
      background: #f3f4f6;
    }

    .sidebar {
      background: #0b1730;
      color: white;
      padding: 24px 16px;
    }

    .sidebar h2 {
      margin: 0 0 24px;
      font-size: 18px;
    }

    .sidebar nav {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .sidebar a {
      display: block;
      color: #d1d5db;
      text-decoration: none;
      padding: 10px 12px;
      border-radius: 8px;
    }

    .sidebar a.active {
      background: #1e2c4a;
      color: white;
    }

    .content {
      display: flex;
      flex-direction: column;
    }

    .topbar {
      background: white;
      padding: 16px;
      border-bottom: 1px solid #e5e7eb;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
    }

    .topbar h1 {
      margin: 0;
      font-size: 24px;
    }

    .user-box {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .user-meta {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
    }

    .user-meta strong {
      font-size: 14px;
    }

    .user-meta span {
      font-size: 12px;
      color: #6b7280;
      font-weight: 700;
    }

    button {
      border: none;
      border-radius: 8px;
      padding: 10px 14px;
      font-weight: 700;
      cursor: pointer;
      background: #111827;
      color: white;
    }

    .page {
      padding: 24px;
    }
  `]
})
export class ShellComponent {
  authService = inject(AuthService);
  private router = inject(Router);

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
