import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { PackageService } from '../../services/package';
import { BookingService } from '../../services/booking';
import { DestinationService } from '../../services/destination';
import { Package, Destination, CreateBookingDto, BookingStatus } from '../../models';
import { BookingConfirmationDialogComponent } from './booking-confirmation-dialog';

@Component({
  selector: 'app-booking-form',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSnackBarModule,
    MatSelectModule,
    MatDialogModule,
    MatIconModule,
    MatTooltipModule
  ],
  templateUrl: './booking-form.html',
  styleUrl: './booking-form.css',
})
export class BookingFormComponent implements OnInit {
  bookingForm!: FormGroup;
  package: Package | null = null;
  destinations: Destination[] = [];
  packages: Package[] = [];
  minDate = new Date();
  maxDate = new Date(new Date().setFullYear(new Date().getFullYear() + 1));
  private readonly MIN_TRAVELERS = 1;
  private readonly MAX_TRAVELERS = 10;
  currentStep = 1;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private packageService: PackageService,
    private bookingService: BookingService,
    private destinationService: DestinationService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    const packageId = Number(this.route.snapshot.paramMap.get('packageId'));
    
    this.destinationService.getDestinations().subscribe(dests => {
      this.destinations = [...dests];
    });

    this.packageService.getPackages().subscribe(pkgs => {
      this.packages = [...pkgs];
    });

    this.packageService.getPackageById(packageId).subscribe(pkg => {
      this.package = pkg;
      if (pkg) {
        const availableFrom = new Date(pkg.availableFrom);
        const availableTo = new Date(pkg.availableTo);
        this.minDate = availableFrom > this.minDate ? availableFrom : this.minDate;
        this.maxDate = availableTo;
        this.bookingForm.patchValue({
          selectedDestination: pkg.destinationId,
          selectedPackage: pkg.id
        });
      }
    });

    this.bookingForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      selectedDestination: ['', Validators.required],
      selectedPackage: ['', Validators.required],
      numberOfTravelers: [1, [Validators.required, Validators.min(this.MIN_TRAVELERS), Validators.max(this.MAX_TRAVELERS)]],
      travelDate: ['', Validators.required],
      specialRequests: ['']
    });
  }

  get totalPrice(): number {
    if (!this.package) return 0;
    const travelers = this.bookingForm.get('numberOfTravelers')?.value || 1;
    return this.package.price * travelers;
  }

  get formProgress(): number {
    const fields = ['fullName', 'email', 'phone', 'selectedDestination', 'selectedPackage', 'numberOfTravelers', 'travelDate'];
    const filled = fields.filter(f => this.bookingForm.get(f)?.valid).length;
    return Math.round((filled / fields.length) * 100);
  }

  getPackagesForDestination(): Package[] {
    const destId = this.bookingForm.get('selectedDestination')?.value;
    if (!destId) return this.packages;
    return this.packages.filter(p => p.destinationId === destId);
  }

  onDestinationChange(): void {
    const filteredPkgs = this.getPackagesForDestination();
    const currentPkgId = this.bookingForm.get('selectedPackage')?.value;
    if (currentPkgId && !filteredPkgs.find(p => p.id === currentPkgId)) {
      this.bookingForm.patchValue({ selectedPackage: '' });
      this.package = null;
    }
  }

  onPackageChange(): void {
    const pkgId = this.bookingForm.get('selectedPackage')?.value;
    if (pkgId) {
      this.packageService.getPackageById(pkgId).subscribe(pkg => {
        this.package = pkg;
      });
    }
  }

  goToStep(step: number): void {
    this.currentStep = step;
  }

  nextStep(): void {
    if (this.currentStep < 3) this.currentStep++;
  }

  prevStep(): void {
    if (this.currentStep > 1) this.currentStep--;
  }

  isStep1Valid(): boolean {
    return !!(this.bookingForm.get('fullName')?.valid &&
              this.bookingForm.get('email')?.valid &&
              this.bookingForm.get('phone')?.valid);
  }

  isStep2Valid(): boolean {
    return !!(this.bookingForm.get('selectedDestination')?.valid &&
              this.bookingForm.get('selectedPackage')?.valid);
  }

  onSubmit(): void {
    if (this.bookingForm.valid && this.package) {
      const dialogRef = this.dialog.open(BookingConfirmationDialogComponent, {
        width: '450px',
        data: {
          packageName: this.package.name,
          travelers: this.bookingForm.value.numberOfTravelers,
          travelDate: this.bookingForm.value.travelDate,
          totalPrice: this.totalPrice
        }
      });

      dialogRef.afterClosed().subscribe(confirmed => {
        if (confirmed && this.package) {
          this.submitBooking();
        }
      });
    }
  }

  private submitBooking(): void {
    if (!this.package) return;
    const formValue = this.bookingForm.value;
    const dest = this.destinations.find(d => d.id === this.package!.destinationId);
    const bookingData: CreateBookingDto = {
      userId: 1,
      packageId: this.package.id,
      packageName: this.package.name,
      destinationName: dest ? `${dest.name}, ${dest.country}` : '',
      numberOfTravelers: formValue.numberOfTravelers as number,
      travelDate: formValue.travelDate as Date,
      specialRequests: formValue.specialRequests as string | undefined,
      totalPrice: this.totalPrice,
      status: BookingStatus.Pending
    };

    this.bookingService.createBooking(bookingData).subscribe(() => {
      this.snackBar.open('Booking confirmed successfully!', 'Close', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top'
      });
      this.router.navigate(['/dashboard']);
    });
  }
}
