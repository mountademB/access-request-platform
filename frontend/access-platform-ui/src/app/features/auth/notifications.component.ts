import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { Notification } from '../../shared/models/notification.model';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, DatePipe],
  template: `
    <div class="page-header">
      <h2>Notifications</h2>
      <p>Recent workflow events for your account.</p>
    </div>

    <div class="list" *ngIf="notifications.length">
      <div class="item" *ngFor="let n of notifications" [class.unread]="!n.read">
        <div class="item-top">
          <div>
            <strong>{{ n.title }}</strong>
            <p>{{ n.message }}</p>
            <span>{{ n.createdAt | date:'medium' }}</span>
          </div>
          <button *ngIf="!n.read" (click)="markRead(n.id)">Mark as read</button>
        </div>
      </div>
    </div>

    <p *ngIf="!notifications.length && !error">No notifications found.</p>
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

    .list {
      display: grid;
      gap: 12px;
    }

    .item {
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 14px;
      padding: 16px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.04);
    }

    .item.unread {
      border-left: 5px solid #2563eb;
    }

    .item-top {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      align-items: flex-start;
    }

    strong {
      display: block;
      margin-bottom: 6px;
    }

    p {
      margin: 0 0 8px;
      color: #374151;
    }

    span {
      color: #6b7280;
      font-size: 13px;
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

    .error {
      color: #dc2626;
    }
  `]
})
export class NotificationsComponent implements OnInit {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  notifications: Notification[] = [];
  error = '';

  ngOnInit() {
    this.load();
  }

  load() {
    this.api.getNotifications().subscribe({
      next: data => {
        this.notifications = data;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Failed to load notifications.';
        this.cdr.detectChanges();
      }
    });
  }

  markRead(id: number) {
    this.api.markNotificationRead(id).subscribe({
      next: () => this.load(),
      error: () => {
        this.error = 'Failed to update notification.';
        this.cdr.detectChanges();
      }
    });
  }
}
