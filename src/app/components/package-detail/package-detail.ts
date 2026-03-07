import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { PackageService } from '../../services/package';
import { DestinationService } from '../../services/destination';
import { Package, Destination, PriceCategory, getPriceCategory } from '../../models';
import { PackageOverviewComponent } from './overview/overview';
import { PackageItineraryComponent } from './itinerary/itinerary';
import { PackageReviewsComponent } from './reviews/reviews';

type SectionType = 'itinerary' | 'inclusions' | 'exclusions';

@Component({
  selector: 'app-package-detail',
  imports: [
    CommonModule, RouterLink,
    MatCardModule, MatButtonModule, MatIconModule, MatChipsModule, MatTabsModule,
    MatSnackBarModule, MatTooltipModule,
    PackageOverviewComponent, PackageItineraryComponent, PackageReviewsComponent
  ],
  templateUrl: './package-detail.html',
  styleUrl: './package-detail.css',
})
export class PackageDetailComponent implements OnInit, OnDestroy {
  package: Package | null = null;
  destination: Destination | null = null;
  isFavorite: boolean = false;
  selectedImage: string = '';
  activeTab: number = 0;
  readonly imageGallery: string[] = [];
  isImageZoomed: boolean = false;
  showShareMenu: boolean = false;
  daysUntilTrip: number = 0;
  private countdownInterval: ReturnType<typeof setInterval> | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private packageService: PackageService,
    private destinationService: DestinationService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.packageService.getPackageById(id).subscribe(pkg => {
      this.package = pkg;
      if (pkg) {
        this.selectedImage = pkg.imageUrl;
        (this.imageGallery as string[]).push(
          pkg.imageUrl,
          pkg.imageUrl.replace('?w=800', '?w=800&h=600&fit=crop&auto=format'),
          pkg.imageUrl.replace('?w=800', '?w=800&h=600&fit=crop&auto=format&crop=top')
        );
        this.destinationService.getDestinationById(pkg.destinationId).subscribe(dest => {
          this.destination = dest;
        });
        this.startCountdown(pkg.availableFrom);
      }
    });
  }

  ngOnDestroy(): void {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }
  }

  private startCountdown(availableFrom: string): void {
    const updateDays = () => {
      const target = new Date(availableFrom);
      const today = new Date();
      this.daysUntilTrip = Math.max(0, Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));
    };
    updateDays();
    this.countdownInterval = setInterval(updateDays, 60000);
  }

  bookNow(): void {
    if (this.package) {
      this.router.navigate(['/booking', this.package.id]);
    }
  }

  toggleFavorite(): void {
    this.isFavorite = !this.isFavorite;
    this.snackBar.open(
      this.isFavorite ? 'Added to favorites!' : 'Removed from favorites',
      'Close',
      { duration: 2000, horizontalPosition: 'center', verticalPosition: 'bottom' }
    );
  }

  selectImage(imageUrl: string): void {
    this.selectedImage = imageUrl;
  }

  toggleImageZoom(): void {
    this.isImageZoomed = !this.isImageZoomed;
  }

  toggleShareMenu(): void {
    this.showShareMenu = !this.showShareMenu;
  }

  copyLink(): void {
    this.snackBar.open('Link copied to clipboard!', 'Close', {
      duration: 2000, horizontalPosition: 'center', verticalPosition: 'bottom'
    });
    this.showShareMenu = false;
  }

  nextImage(): void {
    const idx = this.imageGallery.indexOf(this.selectedImage);
    this.selectedImage = this.imageGallery[(idx + 1) % this.imageGallery.length] ?? this.selectedImage;
  }

  prevImage(): void {
    const idx = this.imageGallery.indexOf(this.selectedImage);
    this.selectedImage = this.imageGallery[(idx - 1 + this.imageGallery.length) % this.imageGallery.length] ?? this.selectedImage;
  }

  getAvailabilityColor(): string {
    if (!this.package) return '#666';
    const availableFrom = new Date(this.package.availableFrom);
    const today = new Date();
    const daysUntilAvailable = Math.ceil((availableFrom.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilAvailable <= 7) return '#4caf50';
    if (daysUntilAvailable <= 30) return '#ff9800';
    return '#2196f3';
  }

  getAvailabilityLabel(): string {
    if (this.daysUntilTrip === 0) return 'Available Now!';
    if (this.daysUntilTrip <= 7) return 'Available Soon!';
    if (this.daysUntilTrip <= 30) return 'Coming Up';
    return 'Plan Ahead';
  }

  getPriceCategory(): PriceCategory | '' {
    if (!this.package) return '';
    return getPriceCategory(this.package.price);
  }
}
