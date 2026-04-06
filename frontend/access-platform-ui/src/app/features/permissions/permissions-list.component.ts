import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { Permission } from '../../shared/models/permission.model';

@Component({
  selector: 'app-permissions-list',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe],
  template: `
    <div class="page-header">
      <h2>Permissions</h2>
      <p>Browse the permission catalog used by the platform.</p>
    </div>

    <div class="table-card" *ngIf="permissions.length">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Code</th>
            <th>Description</th>
            <th>Updated</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let permission of permissions">
            <td>#{{ permission.id }}</td>
            <td>{{ permission.code }}</td>
            <td>{{ permission.description || '-' }}</td>
            <td>{{ permission.updatedAt | date:'medium' }}</td>
            <td><a [routerLink]="['/permissions', permission.id]">View</a></td>
          </tr>
        </tbody>
      </table>
    </div>

    <p *ngIf="!permissions.length && !error">No permissions found.</p>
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

    .error {
      color: #dc2626;
    }
  `]
})
export class PermissionsListComponent implements OnInit {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  permissions: Permission[] = [];
  error = '';

  ngOnInit(): void {
    this.api.getPermissions().subscribe({
      next: permissions => {
        this.permissions = permissions;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Failed to load permissions.';
        this.cdr.detectChanges();
      }
    });
  }
}
