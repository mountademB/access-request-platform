import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { Role } from '../../shared/models/role.model';
import { User } from '../../shared/models/user.model';
import { RolePermissionResponse } from '../../shared/models/role-permission.model';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-role-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe, FormsModule],
  template: `
    <a routerLink="/roles" class="back-link">Back to roles</a>

    <section class="panel" *ngIf="role">
      <h2>{{ role.name }}</h2>
      <div class="details">
        <p><strong>ID:</strong> {{ role.id }}</p>
        <p><strong>Description:</strong> {{ role.description || '-' }}</p>
        <p><strong>Status:</strong> {{ role.active ? 'ACTIVE' : 'INACTIVE' }}</p>
        <p><strong>Created:</strong> {{ role.createdAt | date:'medium' }}</p>
        <p><strong>Updated:</strong> {{ role.updatedAt | date:'medium' }}</p>
      </div>
    </section>

    <section class="panel">
      <div class="section-header">
        <h3>Assigned Permissions</h3>

        <div class="assign-box" *ngIf="isAdmin()">
          <select [(ngModel)]="selectedPermissionId">
            <option [ngValue]="null">Select permission</option>
            <option *ngFor="let permission of availablePermissions" [ngValue]="permission.id">
              {{ permission.code }}
            </option>
          </select>
          <button (click)="assignPermission()" [disabled]="!selectedPermissionId">Assign Permission</button>
        </div>
      </div>

      <div class="table-card" *ngIf="rolePermissions.length; else noPermissions">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Permission</th>
              <th>Description</th>
              <th *ngIf="isAdmin()"></th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let permission of rolePermissions">
              <td>#{{ permission.permissionId }}</td>
              <td>{{ permission.permissionCode }}</td>
              <td>{{ permission.permissionDescription || '-' }}</td>
              <td *ngIf="isAdmin()">
                <button class="danger" (click)="removePermission(permission.permissionId)">Remove</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <ng-template #noPermissions>
        <p>No permissions assigned to this role.</p>
      </ng-template>
    </section>

    <section class="panel">
      <h3>Assigned Users</h3>

      <div class="table-card" *ngIf="assignedUsers.length">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let user of assignedUsers">
              <td>#{{ user.id }}</td>
              <td>{{ user.firstName }} {{ user.lastName }}</td>
              <td>{{ user.email }}</td>
              <td>{{ user.department || '-' }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p *ngIf="!assignedUsers.length">No users currently assigned to this role.</p>
    </section>

    <p *ngIf="error" class="error">{{ error }}</p>
    <p *ngIf="successMessage" class="success">{{ successMessage }}</p>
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

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      margin-bottom: 16px;
    }

    .assign-box {
      display: flex;
      gap: 10px;
      align-items: center;
    }

    .assign-box select {
      border: 1px solid #d1d5db;
      border-radius: 8px;
      padding: 10px 12px;
      font-size: 14px;
      background: white;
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

    button {
      border: none;
      border-radius: 8px;
      padding: 10px 14px;
      font-weight: 700;
      cursor: pointer;
      background: #111827;
      color: white;
    }

    button.danger {
      background: #b91c1c;
    }

    .error {
      color: #dc2626;
    }

    .success {
      color: #166534;
    }
  `]
})
export class RoleDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);
  private authService = inject(AuthService);

  role: Role | null = null;
  assignedUsers: User[] = [];
  rolePermissions: RolePermissionResponse[] = [];
  availablePermissions: any[] = [];
  selectedPermissionId: number | null = null;
  error = '';
  successMessage = '';

  ngOnInit(): void {
    const roleId = Number(this.route.snapshot.paramMap.get('id'));
    this.load(roleId);
  }

  load(roleId: number): void {
    this.error = '';
    this.successMessage = '';

    forkJoin({
      role: this.api.getRoleById(roleId),
      users: this.api.getUsers(),
      permissions: this.api.getPermissions(),
      rolePermissions: this.api.getRolePermissions(roleId)
    }).subscribe({
      next: ({ role, users, permissions, rolePermissions }) => {
        this.role = role;
        this.availablePermissions = permissions;
        this.rolePermissions = rolePermissions;
        this.assignedUsers = [];
        this.loadAssignedUsers(roleId, users);
      },
      error: () => {
        this.error = 'Failed to load role details.';
        this.cdr.detectChanges();
      }
    });
  }

  private loadAssignedUsers(roleId: number, users: User[]): void {
    const requests = users.map(user => this.api.getUserRoles(user.id));

    forkJoin(requests).subscribe({
      next: roleLists => {
        this.assignedUsers = users.filter((user, index) =>
          roleLists[index].some(r => r.roleId === roleId)
        );
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Failed to load assigned users.';
        this.cdr.detectChanges();
      }
    });
  }

  isAdmin(): boolean {
    return this.authService.getRole() === 'ADMIN';
  }

  assignPermission(): void {
    if (!this.role || !this.selectedPermissionId) return;

    this.api.assignRolePermission(this.role.id, this.selectedPermissionId).subscribe({
      next: () => {
        this.selectedPermissionId = null;
        this.successMessage = 'Permission assigned.';
        this.load(this.role!.id);
      },
      error: () => {
        this.error = 'Failed to assign permission.';
        this.cdr.detectChanges();
      }
    });
  }

  removePermission(permissionId: number): void {
    if (!this.role) return;

    this.api.removeRolePermission(this.role.id, permissionId).subscribe({
      next: () => {
        this.successMessage = 'Permission removed.';
        this.load(this.role!.id);
      },
      error: () => {
        this.error = 'Failed to remove permission.';
        this.cdr.detectChanges();
      }
    });
  }
}
