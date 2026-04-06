import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { Permission } from '../../shared/models/permission.model';
import { Role } from '../../shared/models/role.model';

@Component({
  selector: 'app-permission-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe],
  template: `
    <a routerLink="/permissions" class="back-link">Back to permissions</a>

    <section class="panel" *ngIf="permission">
      <h2>{{ permission.code }}</h2>
      <div class="details">
        <p><strong>ID:</strong> {{ permission.id }}</p>
        <p><strong>Description:</strong> {{ permission.description || '-' }}</p>
        <p><strong>Created:</strong> {{ permission.createdAt | date:'medium' }}</p>
        <p><strong>Updated:</strong> {{ permission.updatedAt | date:'medium' }}</p>
      </div>
    </section>

    <section class="panel">
      <h3>Likely Related Roles</h3>

      <div class="table-card" *ngIf="relatedRoles.length">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Role</th>
              <th>Description</th>
              <th>Active</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let role of relatedRoles">
              <td>#{{ role.id }}</td>
              <td>{{ role.name }}</td>
              <td>{{ role.description || '-' }}</td>
              <td>{{ role.active ? 'ACTIVE' : 'INACTIVE' }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p *ngIf="!relatedRoles.length">No related roles found.</p>
    </section>

    <p *ngIf="error" class="error">{{ error }}</p>
  `,
  styles: [`
    .back-link {
      display: inline-block;
      margin-bottom: 16px;
      text-decoration: none;
      color: #2563eb;
      font-weight: 600;
    }

    .panel {
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 14px;
      padding: 20px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.04);
      margin-bottom: 16px;
    }

    .details p {
      margin: 10px 0;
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

    .error {
      color: #dc2626;
    }
  `]
})
export class PermissionDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  permission: Permission | null = null;
  relatedRoles: Role[] = [];
  error = '';

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    forkJoin({
      permission: this.api.getPermissionById(id),
      roles: this.api.getRoles()
    }).subscribe({
      next: ({ permission, roles }) => {
        this.permission = permission;
        this.relatedRoles = this.matchRoles(permission.code, roles);
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Failed to load permission details.';
        this.cdr.detectChanges();
      }
    });
  }

  private matchRoles(permissionCode: string, roles: Role[]): Role[] {
    if (permissionCode.includes('APPROVE_ADMIN')) {
      return roles.filter(r => r.name === 'ADMIN');
    }

    if (permissionCode.includes('APPROVE_MANAGER')) {
      return roles.filter(r => r.name === 'MANAGER');
    }

    if (permissionCode.includes('REQUEST_CREATE') || permissionCode.includes('REQUEST_VIEW_OWN')) {
      return roles.filter(r => r.name === 'EMPLOYEE' || r.name === 'MANAGER' || r.name === 'ADMIN');
    }

    if (permissionCode.includes('AUDIT_VIEW')) {
      return roles.filter(r => r.name === 'ADMIN');
    }

    return [];
  }
}
