import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface BookingConfirmationData {
  packageName: string;
  travelers: number;
  travelDate: Date;
  totalPrice: number;
}

@Component({
  selector: 'app-booking-confirmation-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <h2 mat-dialog-title>
      <mat-icon class="confirm-icon">check_circle</mat-icon>
      Confirm Your Booking
    </h2>
    <mat-dialog-content>
      <div class="confirmation-details">
        <div class="detail-row">
          <span class="label">Package:</span>
          <span class="value">{{ data.packageName }}</span>
        </div>
        <div class="detail-row">
          <span class="label">Travelers:</span>
          <span class="value">{{ data.travelers }}</span>
        </div>
        <div class="detail-row">
          <span class="label">Travel Date:</span>
          <span class="value">{{ data.travelDate | date:'mediumDate' }}</span>
        </div>
        <div class="detail-row total">
          <span class="label">Total Price:</span>
          <span class="value price">₹{{ data.totalPrice | number }}</span>
        </div>
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancel</button>
      <button mat-raised-button color="primary" (click)="onConfirm()">
        <mat-icon>flight_takeoff</mat-icon> Confirm Booking
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .confirm-icon { color: #4caf50; vertical-align: middle; margin-right: 8px; }
    .confirmation-details { padding: 16px 0; }
    .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; }
    .detail-row.total { border-bottom: none; border-top: 2px solid #1976d2; margin-top: 8px; padding-top: 12px; }
    .label { font-weight: 500; color: #666; }
    .value { font-weight: 500; }
    .price { color: #e91e63; font-size: 1.2rem; font-weight: 700; }
  `]
})
export class BookingConfirmationDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<BookingConfirmationDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: BookingConfirmationData
  ) {}

  onConfirm(): void {
    this.dialogRef.close(true);
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}
