import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BookingService } from '../../services/booking';
import { Booking, BookingStatus, ViewMode } from '../../models';

type FilterStatus = 'all' | BookingStatus;
type SortByType = 'date' | 'price' | 'status';

@Component({
  selector: 'app-user-dashboard',
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatSnackBarModule,
    MatTooltipModule
  ],
  templateUrl: './user-dashboard.html',
  styleUrl: './user-dashboard.css',
})
export class UserDashboardComponent implements OnInit {
  bookings: readonly Booking[] = [];
  filteredBookings: Booking[] = [];
  filterStatus: FilterStatus = 'all';
  sortBy: SortByType = 'date';
  viewMode: ViewMode = 'grid';
  selectedBookingId: number | null = null;
  
  readonly BookingStatus = BookingStatus;

  constructor(
    private bookingService: BookingService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadBookings();
  }

  loadBookings(): void {
    this.bookingService.getBookings().subscribe(bookings => {
      this.bookings = bookings;
      this.applyFilters();
    });
  }

  get totalSpent(): number {
    return this.bookings
      .filter(b => b.status !== BookingStatus.Cancelled)
      .reduce((sum, b) => sum + b.totalPrice, 0);
  }

  get confirmedCount(): number {
    return this.bookings.filter(b => b.status === BookingStatus.Confirmed).length;
  }

  get pendingCount(): number {
    return this.bookings.filter(b => b.status === BookingStatus.Pending).length;
  }

  get upcomingTrips(): number {
    return this.bookings.filter(b => !this.isPastBooking(b.travelDate) && b.status !== BookingStatus.Cancelled).length;
  }

  cancelBooking(bookingId: number): void {
    if (confirm('Are you sure you want to cancel this booking?')) {
      this.bookingService.cancelBooking(bookingId).subscribe(() => {
        this.snackBar.open('Booking cancelled successfully', 'Close', {
          duration: 3000
        });
        this.loadBookings();
      });
    }
  }

  onFilterStatus(status: string): void {
    this.filterStatus = status as FilterStatus;
    this.applyFilters();
  }

  onSort(sortBy: 'date' | 'price' | 'status'): void {
    this.sortBy = sortBy;
    this.applyFilters();
  }

  toggleViewMode(): void {
    this.viewMode = this.viewMode === 'grid' ? 'list' : 'grid';
  }

  selectBooking(bookingId: number): void {
    this.selectedBookingId = this.selectedBookingId === bookingId ? null : bookingId;
  }

  private applyFilters(): void {
    let filtered = [...this.bookings];

    if (this.filterStatus !== 'all') {
      filtered = filtered.filter(b => b.status === this.filterStatus);
    }

    filtered.sort((a, b) => {
      switch (this.sortBy) {
        case 'date':
          return new Date(b.travelDate).getTime() - new Date(a.travelDate).getTime();
        case 'price':
          return b.totalPrice - a.totalPrice;
        case 'status':
          return a.status.localeCompare(b.status);
        default:
          return 0;
      }
    });

    this.filteredBookings = filtered;
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'confirmed': return 'status-confirmed';
      case 'pending': return 'status-pending';
      case 'cancelled': return 'status-cancelled';
      default: return '';
    }
  }

  getStatusBadgeStyle(status: string): Record<string, string> {
    switch (status) {
      case 'confirmed':
        return { 'background-color': '#4caf50', 'color': 'white' };
      case 'pending':
        return { 'background-color': '#ff9800', 'color': 'white' };
      case 'cancelled':
        return { 'background-color': '#f44336', 'color': 'white' };
      default:
        return { 'background-color': '#999', 'color': 'white' };
    }
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'confirmed': return 'check_circle';
      case 'pending': return 'hourglass_empty';
      case 'cancelled': return 'cancel';
      default: return 'info';
    }
  }

  isPastBooking(travelDate: Date): boolean {
    return new Date(travelDate) < new Date();
  }

  getDaysUntilTrip(travelDate: Date): number {
    const diff = new Date(travelDate).getTime() - new Date().getTime();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }
}
