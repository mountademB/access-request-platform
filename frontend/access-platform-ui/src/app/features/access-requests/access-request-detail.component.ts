import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { getStatusClass } from '../../shared/utils/status.util';
import { ActionModalComponent } from '../../shared/components/action-modal/action-modal.component';
import { User } from '../../shared/models/user.model';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-access-request-detail',
  standalone: true,
  imports: [CommonModule, DatePipe, RouterLink, ActionModalComponent],
  template: `
    <a routerLink="/access-requests" class="back-link">Back to requests</a>

    <div *ngIf="request" class="grid">
      <section class="panel">
        <div class="header-row">
          <h2>Request #{{ request.id }}</h2>

          <div class="actions">
            <button *ngIf="canApproveAsManager()" (click)="openModal('approve')">Approve</button>
            <button *ngIf="canApproveAsAdmin()" (click)="openModal('approve')">Approve</button>
            <button class="danger" *ngIf="canRejectAsManager()" (click)="openModal('reject')">Reject</button>
            <button class="danger" *ngIf="canRejectAsAdmin()" (click)="openModal('reject')">Reject</button>
            <button class="warning" *ngIf="canCancel()" (click)="openModal('cancel')">Cancel</button>
            <button class="dark" *ngIf="canRevoke()" (click)="openModal('revoke')">Revoke</button>
          </div>
        </div>

        <p><strong>Current User:</strong> {{ currentUserName() }} ({{ authService.getRole() }})</p>
        <p><strong>Resource:</strong> {{ request.resourceName }}</p>
        <p><strong>Type:</strong> {{ request.resourceType }}</p>
        <p><strong>Status:</strong> <span [class]="statusClass(request.status)">{{ request.status }}</span></p>
        <p><strong>Requester:</strong> {{ userName(request.requesterId) }}</p>
        <p><strong>Current Approver:</strong> {{ userName(request.currentApproverId) }}</p>
        <p><strong>Submitted:</strong> {{ request.submittedAt | date:'medium' }}</p>
        <p><strong>Decided:</strong> {{ request.decidedAt ? (request.decidedAt | date:'medium') : '-' }}</p>
        <p><strong>Justification:</strong> {{ request.justification || '-' }}</p>
        <p><strong>Business Need:</strong> {{ request.businessNeed || '-' }}</p>
      </section>

      <section class="panel">
        <h3>Approval History</h3>
        <div *ngIf="approvals.length; else noApprovals">
          <div class="timeline-item" *ngFor="let a of approvals">
            <strong>Step {{ a.stepOrder }} - {{ a.decision }}</strong>
            <p>Approver: {{ userName(a.approverId) }}</p>
            <p>Comments: {{ a.comments || '-' }}</p>
            <p>Date: {{ a.decidedAt | date:'medium' }}</p>
          </div>
        </div>
        <ng-template #noApprovals><p>No approvals yet.</p></ng-template>
      </section>

      <section class="panel">
        <h3>Audit Log</h3>
        <div *ngIf="logs.length; else noLogs">
          <div class="timeline-item" *ngFor="let log of logs">
            <strong>{{ log.actionType }}</strong>
            <p>{{ log.details }}</p>
            <p>Actor: {{ userName(log.actorUserId) }}</p>
            <p>Date: {{ log.createdAt | date:'medium' }}</p>
          </div>
        </div>
        <ng-template #noLogs><p>No audit logs found.</p></ng-template>
      </section>
    </div>

    <p *ngIf="error" class="error">{{ error }}</p>

    <app-action-modal
      *ngIf="modalType"
      [title]="modalTitle"
      [confirmText]="modalButton"
      [loading]="loading"
      (onClose)="closeModal()"
      (onConfirm)="handleAction($event)">
    </app-action-modal>
  `,
  styles: [`
    .back-link {
      display: inline-block;
      margin-bottom: 16px;
      text-decoration: none;
      color: #2563eb;
      font-weight: 600;
    }

    .grid {
      display: grid;
      gap: 16px;
    }

    .panel {
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 14px;
      padding: 20px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.04);
    }

    .panel h2, .panel h3 {
      margin-top: 0;
    }

    .header-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      margin-bottom: 12px;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      justify-content: flex-end;
    }

    button {
      border: none;
      border-radius: 8px;
      padding: 10px 14px;
      font-weight: 700;
      cursor: pointer;
      background: #2563eb;
      color: white;
    }

    button.danger {
      background: #dc2626;
    }

    button.warning {
      background: #d97706;
    }

    button.dark {
      background: #374151;
    }

    .timeline-item {
      padding: 12px 0;
      border-bottom: 1px solid #e5e7eb;
    }

    .timeline-item:last-child {
      border-bottom: none;
    }

    .timeline-item p {
      margin: 6px 0;
    }

    .badge {
      display: inline-block;
      padding: 5px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
    }

    .approved { background: #dcfce7; color: #166534; }
    .rejected { background: #fee2e2; color: #991b1b; }
    .cancelled { background: #ffedd5; color: #9a3412; }
    .revoked { background: #e5e7eb; color: #374151; }
    .review { background: #dbeafe; color: #1d4ed8; }
    .pending { background: #fef3c7; color: #92400e; }

    .error {
      color: #dc2626;
    }
  `]
})
export class AccessRequestDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);
  authService = inject(AuthService);

  request: any = null;
  approvals: any[] = [];
  logs: any[] = [];
  users: User[] = [];
  error = '';
  requestId = 0;

  modalType: string | null = null;
  modalTitle = '';
  modalButton = '';
  loading = false;

  ngOnInit() {
    this.requestId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadData();
  }

  loadData() {
    this.error = '';

    forkJoin({
      request: this.api.getAccessRequestById(this.requestId),
      approvals: this.api.getApprovalsByRequestId(this.requestId),
      logs: this.api.getAuditLogsByRequestId(this.requestId),
      users: this.api.getUsers()
    }).subscribe({
      next: result => {
        this.request = result.request;
        this.approvals = result.approvals;
        this.logs = result.logs;
        this.users = result.users;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Failed to load request details.';
        this.cdr.detectChanges();
      }
    });
  }

  currentUserId(): number | null {
    return this.authService.getCurrentUser()?.id ?? null;
  }

  currentUserName(): string {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return '';
    return `${currentUser.firstName} ${currentUser.lastName}`;
  }

  userName(id: number | null): string {
    if (!id) return '-';
    const user = this.users.find(u => u.id === id);
    return user ? `${user.firstName} ${user.lastName}` : `User #${id}`;
  }

  openModal(type: string) {
    this.modalType = type;

    const map: Record<string, [string, string]> = {
      'approve': ['Approve Request', 'Approve'],
      'reject': ['Reject Request', 'Reject'],
      'cancel': ['Cancel Request', 'Cancel'],
      'revoke': ['Revoke Access', 'Revoke']
    };

    this.modalTitle = map[type][0];
    this.modalButton = map[type][1];
  }

  closeModal() {
    this.modalType = null;
    this.loading = false;
  }

  handleAction(comments: string) {
    this.loading = true;

    let action$;

    switch (this.modalType) {
      case 'approve':
        action$ = this.api.approveRequest(this.requestId, comments);
        break;
      case 'reject':
        action$ = this.api.rejectRequest(this.requestId, comments);
        break;
      case 'cancel':
        action$ = this.api.cancelRequest(this.requestId, comments);
        break;
      case 'revoke':
        action$ = this.api.revokeRequest(this.requestId, comments);
        break;
      default:
        this.loading = false;
        return;
    }

    action$.subscribe({
      next: () => {
        this.closeModal();
        this.loadData();
      },
      error: () => {
        this.error = 'Action failed.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  canApproveAsManager(): boolean {
    return this.authService.getRole() === 'MANAGER'
      && this.request?.status === 'PENDING'
      && this.request?.currentApproverId === this.currentUserId();
  }

  canApproveAsAdmin(): boolean {
    return this.authService.getRole() === 'ADMIN'
      && this.request?.status === 'UNDER_REVIEW'
      && this.request?.currentApproverId === this.currentUserId();
  }

  canRejectAsManager(): boolean {
    return this.authService.getRole() === 'MANAGER'
      && this.request?.status === 'PENDING'
      && this.request?.currentApproverId === this.currentUserId();
  }

  canRejectAsAdmin(): boolean {
    return this.authService.getRole() === 'ADMIN'
      && this.request?.status === 'UNDER_REVIEW'
      && this.request?.currentApproverId === this.currentUserId();
  }

  canCancel(): boolean {
    return this.request?.requesterId === this.currentUserId()
      && (this.request?.status === 'PENDING' || this.request?.status === 'UNDER_REVIEW');
  }

  canRevoke(): boolean {
    return this.authService.getRole() === 'ADMIN'
      && this.request?.status === 'APPROVED';
  }

  statusClass(status: string): string {
    return getStatusClass(status);
  }
}
