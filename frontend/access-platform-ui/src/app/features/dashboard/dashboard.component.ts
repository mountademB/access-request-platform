import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { DashboardSummary } from '../../shared/models/dashboard-summary.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <h2>Dashboard</h2>
      <p>Overview of access request activity.</p>
    </div>

    <div class="cards" *ngIf="summary">
      <div class="card">
        <span>Total Requests</span>
        <strong>{{ summary.totalRequests }}</strong>
      </div>
      <div class="card">
        <span>Pending</span>
        <strong>{{ summary.pendingRequests }}</strong>
      </div>
      <div class="card">
        <span>Under Review</span>
        <strong>{{ summary.underReviewRequests }}</strong>
      </div>
      <div class="card success">
        <span>Approved</span>
        <strong>{{ summary.approvedRequests }}</strong>
      </div>
      <div class="card danger">
        <span>Rejected</span>
        <strong>{{ summary.rejectedRequests }}</strong>
      </div>
      <div class="card warning">
        <span>Cancelled</span>
        <strong>{{ summary.cancelledRequests }}</strong>
      </div>
      <div class="card dark">
        <span>Revoked</span>
        <strong>{{ summary.revokedRequests }}</strong>
      </div>
    </div>

    <p *ngIf="error" class="error">{{ error }}</p>
  `,
  styles: [`
    .page-header { margin-bottom: 20px; }
    .page-header h2 { margin: 0 0 6px; }
    .page-header p { margin: 0; color: #6b7280; }

    .cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 16px;
    }

    .card {
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 14px;
      padding: 18px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.04);
    }

    .card span {
      display: block;
      font-size: 13px;
      color: #6b7280;
      margin-bottom: 10px;
    }

    .card strong {
      font-size: 30px;
      color: #111827;
    }

    .card.success { border-left: 5px solid #16a34a; }
    .card.danger { border-left: 5px solid #dc2626; }
    .card.warning { border-left: 5px solid #d97706; }
    .card.dark { border-left: 5px solid #374151; }

    .error { color: #dc2626; }
  `]
})
export class DashboardComponent implements OnInit {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  summary: DashboardSummary | null = null;
  error = '';

  ngOnInit() {
    this.api.getDashboardSummary().subscribe({
      next: data => {
        this.summary = data;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Failed to load dashboard.';
        this.cdr.detectChanges();
      }
    });
  }
}
