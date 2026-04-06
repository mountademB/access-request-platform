import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { User } from '../../shared/models/user.model';

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page-header">
      <h2>Users</h2>
      <p>Browse user accounts in the access platform.</p>
    </div>

    <div class="table-card" *ngIf="users.length">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Department</th>
            <th>Status</th>
            <th>Manager</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let user of users">
            <td>#{{ user.id }}</td>
            <td>{{ user.firstName }} {{ user.lastName }}</td>
            <td>{{ user.email }}</td>
            <td>{{ user.department || '-' }}</td>
            <td>
              <span class="badge" [class.active-badge]="user.status === 'ACTIVE'" [class.inactive-badge]="user.status !== 'ACTIVE'">
                {{ user.status }}
              </span>
            </td>
            <td>{{ managerName(user.managerId) }}</td>
            <td><a [routerLink]="['/users', user.id]">View</a></td>
          </tr>
        </tbody>
      </table>
    </div>

    <p *ngIf="!users.length && !error">No users found.</p>
    <p *ngIf="error" class="error">{{ error }}</p>
  `,
  styles: [`
    .page-header {
      margin-bottom: 20px;
    }

    .page-header h2 {
      margin: 0 0 6px;
    }

    .page-header p {
      margin: 0;
      color: #6b7280;
    }

    .table-card {
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 14px;
      overflow: hidden;
      box-shadow: 0 2px 10px rgba(0,0,0,0.04);
    }

    table {
      width: 100%;
      border-collapse: collapse;
    }

    th, td {
      padding: 14px 16px;
      text-align: left;
      border-bottom: 1px solid #e5e7eb;
      font-size: 14px;
    }

    th {
      background: #f9fafb;
      font-size: 13px;
      color: #374151;
    }

    a {
      color: #2563eb;
      text-decoration: none;
      font-weight: 600;
    }

    .badge {
      display: inline-block;
      padding: 5px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
    }

    .active-badge {
      background: #dcfce7;
      color: #166534;
    }

    .inactive-badge {
      background: #fee2e2;
      color: #991b1b;
    }

    .error {
      color: #dc2626;
    }
  `]
})
export class UsersListComponent implements OnInit {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  users: User[] = [];
  error = '';

  ngOnInit(): void {
    this.api.getUsers().subscribe({
      next: users => {
        this.users = users;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Failed to load users.';
        this.cdr.detectChanges();
      }
    });
  }

  managerName(managerId: number | null): string {
    if (!managerId) return '-';
    const manager = this.users.find(u => u.id === managerId);
    return manager ? `${manager.firstName} ${manager.lastName}` : `User #${managerId}`;
  }
}
