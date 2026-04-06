import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-action-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="overlay">
      <div class="modal">
        <h3>{{ title }}</h3>

        <textarea [(ngModel)]="comments" placeholder="Enter comments..."></textarea>

        <div class="actions">
          <button (click)="close()" class="secondary">Cancel</button>
          <button (click)="confirm()" [disabled]="loading">
            {{ loading ? 'Processing...' : confirmText }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.4);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .modal {
      background: white;
      padding: 24px;
      border-radius: 12px;
      width: 400px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.2);
    }

    textarea {
      width: 100%;
      height: 100px;
      margin: 12px 0;
      padding: 10px;
      border-radius: 8px;
      border: 1px solid #ddd;
    }

    .actions {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }

    button {
      padding: 8px 14px;
      border-radius: 8px;
      border: none;
      cursor: pointer;
      font-weight: 600;
      background: #2563eb;
      color: white;
    }

    .secondary {
      background: #e5e7eb;
      color: #111;
    }
  `]
})
export class ActionModalComponent {
  @Input() title = '';
  @Input() confirmText = 'Confirm';
  @Input() loading = false;

  @Output() onClose = new EventEmitter<void>();
  @Output() onConfirm = new EventEmitter<string>();

  comments = '';

  close() {
    this.onClose.emit();
  }

  confirm() {
    this.onConfirm.emit(this.comments);
  }
}
