import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { User } from '../../shared/models/user.model';
import { AuthService } from '../auth/auth.service';
import { UserRoleResponse } from '../../shared/models/user-role.model';

@Component({
  selector: 'app-user-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe, FormsModule],
  template: `
    <a routerLink="/users" class="back-link">Back to users</a>

    <section class="panel" *ngIf="user">
      <div class="section-header">
        <h2>{{ user.firstName }} {{ user.lastName }}</h2>
        <div class="action-row" *ngIf="isAdmin()">
          <button *ngIf="user.status !== 'ACTIVE'" (click)="activateUser()">Activate</button>
          <button class="danger" *ngIf="user.status === 'ACTIVE'" (click)="deactivateUser()">Deactivate</button>
        </div>
      </div>

      <form class="details-form" *ngIf="isAdmin(); else readOnlyView" (ngSubmit)="saveUser()" #userForm="ngForm">
        <div class="grid">
          <div class="field">
            <label>First Name</label>
            <input type="text" [(ngModel)]="editForm.firstName" name="firstName" required />
          </div>

          <div class="field">
            <label>Last Name</label>
            <input type="text" [(ngModel)]="editForm.lastName" name="lastName" required />
          </div>

          <div class="field">
            <label>Email</label>
            <input type="text" [value]="user.email" disabled />
          </div>

          <div class="field">
            <label>Department</label>
            <input type="text" [(ngModel)]="editForm.department" name="department" />
          </div>

          <div class="field">
            <label>Status</label>
            <select [(ngModel)]="editForm.status" name="status">
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
            </select>
          </div>

          <div class="field">
            <label>Manager</label>
            <select [(ngModel)]="editForm.managerId" name="managerId">
              <option [ngValue]="null">No manager</option>
              <option *ngFor="let manager of managerOptions()" [ngValue]="manager.id">
                {{ manager.firstName }} {{ manager.lastName }}
              </option>
            </select>
          </div>
        </div>

        <div class="form-actions">
          <button type="submit" [disabled]="saving">Save Changes</button>
        </div>
      </form>

      <ng-template #readOnlyView>
        <div class="details">
          <p><strong>ID:</strong> {{ user.id }}</p>
          <p><strong>Email:</strong> {{ user.email }}</p>
          <p><strong>Department:</strong> {{ user.department || '-' }}</p>
          <p><strong>Status:</strong> {{ user.status }}</p>
          <p><strong>Manager:</strong> {{ managerName(user.managerId) }}</p>
          <p><strong>Created:</strong> {{ user.createdAt | date:'medium' }}</p>
          <p><strong>Updated:</strong> {{ user.updatedAt | date:'medium' }}</p>
        </div>
      </ng-template>
    </section>

    <section class="panel" *ngIf="user">
      <div class="roles-header">
        <h3>Assigned Roles</h3>

        <div class="assign-box" *ngIf="isAdmin()">
          <select [(ngModel)]="selectedRoleId">
            <option [ngValue]="null">Select role</option>
            <option *ngFor="let role of availableRoles" [ngValue]="role.id">
              {{ role.name }}
            </option>
          </select>
          <button (click)="assignRole()" [disabled]="!selectedRoleId">Assign Role</button>
        </div>
      </div>

      <div class="chips" *ngIf="userRoles.length; else noRoles">
        <div class="chip-row" *ngFor="let role of userRoles">
          <span class="chip">{{ role.roleName }}</span>
          <button class="remove-btn" *ngIf="isAdmin()" (click)="removeRole(role.roleId)">Remove</button>
        </div>
      </div>

      <ng-template #noRoles>
        <p>No roles assigned.</p>
      </ng-template>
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

    h2, h3 {
      margin-top: 0;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      margin-bottom: 16px;
    }

    .action-row {
      display: flex;
      gap: 10px;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .field label {
      font-weight: 700;
      font-size: 14px;
    }

    .field input,
    .field select {
      border: 1px solid #d1d5db;
      border-radius: 8px;
      padding: 10px 12px;
      font-size: 14px;
      background: white;
    }

    .form-actions {
      margin-top: 16px;
    }

    .roles-header {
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

    button,
    .remove-btn {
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

    .chips {
      display: grid;
      gap: 10px;
    }

    .chip-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .chip {
      background: #e5e7eb;
      color: #111827;
      padding: 8px 12px;
      border-radius: 999px;
      font-weight: 700;
      font-size: 13px;
    }

    .details p {
      margin: 10px 0;
    }

    .error {
      color: #dc2626;
    }

    .success {
      color: #166534;
    }
  `]
})
export class UserDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);
  private authService = inject(AuthService);

  user: User | null = null;
  allUsers: User[] = [];
  userRoles: UserRoleResponse[] = [];
  availableRoles: any[] = [];
  selectedRoleId: number | null = null;
  error = '';
  successMessage = '';
  saving = false;

  editForm = {
    firstName: '',
    lastName: '',
    department: '',
    managerId: null as number | null,
    status: 'ACTIVE'
  };

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.load(id);
  }

  load(id: number): void {
    this.error = '';
    this.successMessage = '';

    forkJoin({
      users: this.api.getUsers(),
      user: this.api.getUserById(id),
      roles: this.api.getRoles(),
      userRoles: this.api.getUserRoles(id)
    }).subscribe({
      next: ({ users, user, roles, userRoles }) => {
        this.allUsers = users;
        this.user = user;
        this.availableRoles = roles;
        this.userRoles = userRoles;

        this.editForm = {
          firstName: user.firstName,
          lastName: user.lastName,
          department: user.department || '',
          managerId: user.managerId,
          status: user.status
        };

        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Failed to load user details.';
        this.cdr.detectChanges();
      }
    });
  }

  managerOptions(): User[] {
    if (!this.user) return [];
    return this.allUsers.filter(u => u.id !== this.user!.id);
  }

  managerName(managerId: number | null): string {
    if (!managerId) return '-';
    const manager = this.allUsers.find(u => u.id === managerId);
    return manager ? `${manager.firstName} ${manager.lastName}` : `User #${managerId}`;
  }

  isAdmin(): boolean {
    return this.authService.getRole() === 'ADMIN';
  }

  saveUser(): void {
    if (!this.user) return;

    this.saving = true;
    this.error = '';
    this.successMessage = '';

    this.api.updateUser(this.user.id, {
      firstName: this.editForm.firstName,
      lastName: this.editForm.lastName,
      department: this.editForm.department || null,
      managerId: this.editForm.managerId,
      status: this.editForm.status
    }).subscribe({
      next: updatedUser => {
        this.user = updatedUser;
        this.saving = false;
        this.successMessage = 'User updated successfully.';
        this.cdr.detectChanges();
      },
      error: () => {
        this.saving = false;
        this.error = 'Failed to update user.';
        this.cdr.detectChanges();
      }
    });
  }

  activateUser(): void {
    if (!this.user) return;

    this.api.activateUser(this.user.id).subscribe({
      next: updatedUser => {
        this.user = updatedUser;
        this.editForm.status = updatedUser.status;
        this.successMessage = 'User activated.';
        this.error = '';
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Failed to activate user.';
        this.cdr.detectChanges();
      }
    });
  }

  deactivateUser(): void {
    if (!this.user) return;

    this.api.deactivateUser(this.user.id).subscribe({
      next: updatedUser => {
        this.user = updatedUser;
        this.editForm.status = updatedUser.status;
        this.successMessage = 'User deactivated.';
        this.error = '';
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Failed to deactivate user.';
        this.cdr.detectChanges();
      }
    });
  }

  assignRole(): void {
    if (!this.user || !this.selectedRoleId) return;

    this.api.assignUserRole(this.user.id, this.selectedRoleId).subscribe({
      next: () => {
        this.selectedRoleId = null;
        this.successMessage = 'Role assigned.';
        this.load(this.user!.id);
      },
      error: () => {
        this.error = 'Failed to assign role.';
        this.cdr.detectChanges();
      }
    });
  }

  removeRole(roleId: number): void {
    if (!this.user) return;

    this.api.removeUserRole(this.user.id, roleId).subscribe({
      next: () => {
        this.successMessage = 'Role removed.';
        this.load(this.user!.id);
      },
      error: () => {
        this.error = 'Failed to remove role.';
        this.cdr.detectChanges();
      }
    });
  }
}
