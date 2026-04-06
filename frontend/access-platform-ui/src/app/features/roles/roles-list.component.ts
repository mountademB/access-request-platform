import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { Role } from '../../shared/models/role.model';

@Component({
  selector: 'app-roles-list',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe],
  template: `
    <div class="page-header">
      <h2>Roles</h2>
      <p>Browse access roles configured in the platform.</p>
    </div>

    <div class="table-card" *ngIf="roles.length">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Role Name</th>
            <th>Description</th>
            <th>Active</th>
            <th>Updated</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let role of roles">
            <td>#{{ role.id }}</td>
            <td>{{ role.name }}</td>
            <td>{{ role.description || '-' }}</td>
            <td>
              <span class="badge" [class.active-badge]="role.active" [class.inactive-badge]="!role.active">
                {{ role.active ? 'ACTIVE' : 'INACTIVE' }}
              </span>
            </td>
            <td>{{ role.updatedAt | date:'medium' }}</td>
            <td><a [routerLink]="['/roles', role.id]">View</a></td>
          </tr>
        </tbody>
      </table>
    </div>

    <p *ngIf="!roles.length && !error">No roles found.</p>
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
export class RolesListComponent implements OnInit {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  roles: Role[] = [];
  error = '';

  ngOnInit(): void {
    this.api.getRoles().subscribe({
      next: roles => {
        this.roles = roles;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Failed to load roles.';
        this.cdr.detectChanges();
      }
    });
  }
}
