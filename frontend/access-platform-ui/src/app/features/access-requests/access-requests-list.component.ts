import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { AccessRequest } from '../../shared/models/access-request.model';
import { User } from '../../shared/models/user.model';
import { getStatusClass } from '../../shared/utils/status.util';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-access-requests-list',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe, FormsModule],
  template: `
    <div class="page-header">
      <div>
        <h2>Access Requests</h2>
        <p>Track workflow status and review submitted requests.</p>
      </div>
      <a routerLink="/access-requests/new" class="new-btn">New Request</a>
    </div>

    <div class="tabs">
      <button [class.active]="viewMode === 'all'" (click)="setViewMode('all')">All Requests</button>
      <button [class.active]="viewMode === 'mine'" (click)="setViewMode('mine')">My Requests</button>
      <button *ngIf="canSeePendingApprovals()" [class.active]="viewMode === 'pending'" (click)="setViewMode('pending')">Pending Approvals</button>
    </div>

    <div class="filters">
      <input type="text" [(ngModel)]="searchTerm" placeholder="Search by resource name" />
      <select [(ngModel)]="selectedStatus">
        <option value="ALL">All Statuses</option>
        <option value="PENDING">Pending</option>
        <option value="UNDER_REVIEW">Under Review</option>
        <option value="APPROVED">Approved</option>
        <option value="REJECTED">Rejected</option>
        <option value="CANCELLED">Cancelled</option>
        <option value="REVOKED">Revoked</option>
      </select>
    </div>

    <p class="results-count">Showing {{ filteredRequests().length }} request(s)</p>

    <div class="table-card" *ngIf="filteredRequests().length">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Resource</th>
            <th>Status</th>
            <th>Requester</th>
            <th>Submitted</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let r of filteredRequests()">
            <td>#{{ r.id }}</td>
            <td>{{ r.resourceName }}</td>
            <td><span [class]="statusClass(r.status)">{{ r.status }}</span></td>
            <td>{{ userName(r.requesterId) }}</td>
            <td>{{ r.submittedAt | date:'medium' }}</td>
            <td><a [routerLink]="['/access-requests', r.id]">View</a></td>
          </tr>
        </tbody>
      </table>
    </div>

    <p *ngIf="!filteredRequests().length && !error">No matching requests found.</p>
    <p *ngIf="error" class="error">{{ error }}</p>
  `,
  styles: [`
    .page-header {
      margin-bottom: 20px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 16px;
    }

    .page-header h2 { margin: 0 0 6px; }
    .page-header p { margin: 0; color: #6b7280; }

    .new-btn {
      background: #2563eb;
      color: white;
      text-decoration: none;
      padding: 10px 14px;
      border-radius: 8px;
      font-weight: 700;
    }

    .tabs {
      display: flex;
      gap: 8px;
      margin-bottom: 14px;
    }

    .tabs button {
      border: 1px solid #d1d5db;
      background: white;
      color: #111827;
      border-radius: 8px;
      padding: 10px 14px;
      font-weight: 700;
      cursor: pointer;
    }

    .tabs button.active {
      background: #111827;
      color: white;
      border-color: #111827;
    }

    .filters {
      display: flex;
      gap: 12px;
      margin-bottom: 14px;
    }

    .filters input,
    .filters select {
      border: 1px solid #d1d5db;
      border-radius: 8px;
      padding: 10px 12px;
      font-size: 14px;
      background: white;
    }

    .filters input {
      min-width: 260px;
    }

    .results-count {
      margin: 0 0 12px;
      color: #6b7280;
      font-size: 14px;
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

    .approved { background: #dcfce7; color: #166534; }
    .rejected { background: #fee2e2; color: #991b1b; }
    .cancelled { background: #ffedd5; color: #9a3412; }
    .revoked { background: #e5e7eb; color: #374151; }
    .review { background: #dbeafe; color: #1d4ed8; }
    .pending { background: #fef3c7; color: #92400e; }

    .error { color: #dc2626; }
  `]
})
export class AccessRequestsListComponent implements OnInit {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);
  private authService = inject(AuthService);

  allRequests: AccessRequest[] = [];
  myRequests: AccessRequest[] = [];
  pendingApprovals: AccessRequest[] = [];
  users: User[] = [];
  error = '';

  searchTerm = '';
  selectedStatus = 'ALL';
  viewMode: 'all' | 'mine' | 'pending' = 'all';

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    forkJoin({
      allRequests: this.api.getAccessRequests(),
      myRequests: this.api.getMyRequests(),
      pendingApprovals: this.canSeePendingApprovals() ? this.api.getPendingApprovals() : this.api.getMyRequests(),
      users: this.api.getUsers()
    }).subscribe({
      next: ({ allRequests, myRequests, pendingApprovals, users }) => {
        this.allRequests = allRequests;
        this.myRequests = myRequests;
        this.pendingApprovals = this.canSeePendingApprovals() ? pendingApprovals : [];
        this.users = users;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Failed to load access requests.';
        this.cdr.detectChanges();
      }
    });
  }

  setViewMode(mode: 'all' | 'mine' | 'pending') {
    this.viewMode = mode;
  }

  canSeePendingApprovals(): boolean {
    const role = this.authService.getRole();
    return role === 'MANAGER' || role === 'ADMIN';
  }

  currentRequests(): AccessRequest[] {
    if (this.viewMode === 'mine') return this.myRequests;
    if (this.viewMode === 'pending') return this.pendingApprovals;
    return this.allRequests;
  }

  filteredRequests(): AccessRequest[] {
    return this.currentRequests().filter(r => {
      const matchesSearch =
        !this.searchTerm ||
        r.resourceName.toLowerCase().includes(this.searchTerm.toLowerCase());

      const matchesStatus =
        this.selectedStatus === 'ALL' || r.status === this.selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }

  statusClass(status: string): string {
    return getStatusClass(status);
  }

  userName(id: number | null): string {
    if (!id) return '-';
    const user = this.users.find(u => u.id === id);
    return user ? `${user.firstName} ${user.lastName}` : `User #${id}`;
  }
}
