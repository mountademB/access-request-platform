import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-new-request',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <a routerLink="/access-requests" class="back-link">Back to requests</a>

    <div class="panel">
      <h2>New Access Request</h2>

      <form (ngSubmit)="submit()" #requestForm="ngForm">
        <div class="field">
          <label>Logged In User</label>
          <input type="text" [value]="authService.getEmail() + ' (' + authService.getRole() + ')'" disabled>
        </div>

        <div class="field">
          <label>Requested For User ID</label>
          <input type="number" [(ngModel)]="form.requestedForUserId" name="requestedForUserId" required>
        </div>

        <div class="field">
          <label>Resource Type</label>
          <select [(ngModel)]="form.resourceType" name="resourceType" required>
            <option value="ROLE">ROLE</option>
            <option value="APPLICATION">APPLICATION</option>
            <option value="MODULE">MODULE</option>
            <option value="PERMISSION">PERMISSION</option>
            <option value="DATASET">DATASET</option>
          </select>
        </div>

        <div class="field">
          <label>Resource Name</label>
          <input type="text" [(ngModel)]="form.resourceName" name="resourceName" required>
        </div>

        <div class="field">
          <label>Requested Role ID</label>
          <input type="number" [(ngModel)]="form.requestedRoleId" name="requestedRoleId">
        </div>

        <div class="field">
          <label>Justification</label>
          <textarea [(ngModel)]="form.justification" name="justification"></textarea>
        </div>

        <div class="field">
          <label>Business Need</label>
          <textarea [(ngModel)]="form.businessNeed" name="businessNeed"></textarea>
        </div>

        <div class="actions">
          <button type="submit" [disabled]="loading || !requestForm.form.valid">
            {{ loading ? 'Submitting...' : 'Submit Request' }}
          </button>
        </div>

        <p *ngIf="error" class="error">{{ error }}</p>
      </form>
    </div>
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
      padding: 24px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.04);
      max-width: 760px;
    }

    h2 {
      margin-top: 0;
      margin-bottom: 20px;
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-bottom: 16px;
    }

    label {
      font-weight: 700;
      font-size: 14px;
    }

    input, select, textarea {
      border: 1px solid #d1d5db;
      border-radius: 8px;
      padding: 10px 12px;
      font-size: 14px;
      font-family: inherit;
    }

    textarea {
      min-height: 100px;
      resize: vertical;
    }

    .actions {
      margin-top: 8px;
    }

    button {
      border: none;
      border-radius: 8px;
      padding: 10px 16px;
      font-weight: 700;
      cursor: pointer;
      background: #2563eb;
      color: white;
    }

    .error {
      color: #dc2626;
      margin-top: 12px;
    }
  `]
})
export class NewRequestComponent {
  private api = inject(ApiService);
  private router = inject(Router);
  authService = inject(AuthService);

  loading = false;
  error = '';

  form = {
    requestedForUserId: 3,
    resourceType: 'ROLE',
    resourceName: '',
    requestedRoleId: 4 as number | null,
    justification: '',
    businessNeed: ''
  };

  submit() {
    this.loading = true;
    this.error = '';

    const payload = {
      requestedForUserId: Number(this.form.requestedForUserId),
      resourceType: this.form.resourceType,
      resourceName: this.form.resourceName,
      requestedRoleId: this.form.requestedRoleId ? Number(this.form.requestedRoleId) : null,
      justification: this.form.justification,
      businessNeed: this.form.businessNeed
    };

    this.api.createRequest(payload).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/access-requests']);
      },
      error: () => {
        this.loading = false;
        this.error = 'Failed to create request.';
      }
    });
  }
}
