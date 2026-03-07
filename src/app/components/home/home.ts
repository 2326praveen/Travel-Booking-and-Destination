import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { DestinationService } from '../../services/destination';
import { PackageService } from '../../services/package';
import { BookingService } from '../../services/booking';
import { Destination, Package } from '../../models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatCardModule, MatIconModule, MatProgressBarModule],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class HomeComponent implements OnInit, OnDestroy {
  topDestinations: Destination[] = [];
  featuredPackages: Package[] = [];

  // Hero carousel
  heroSlides = [
    { image: 'https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=1920&q=80&auto=format&fit=crop', title: 'Tropical Paradise Awaits', subtitle: 'Discover pristine beaches and crystal-clear waters' },
    { image: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1920&q=80&auto=format&fit=crop', title: 'Mountain Adventures', subtitle: 'Explore majestic peaks and breathtaking landscapes' },
    { image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1920&q=80&auto=format&fit=crop', title: 'Cultural Journeys', subtitle: 'Immerse yourself in rich history and traditions' },
    { image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1920&q=80&auto=format&fit=crop', title: 'Urban Explorations', subtitle: 'Experience the energy of iconic cities worldwide' },
  ];
  currentSlide = 0;
  private slideInterval: ReturnType<typeof setInterval> | null = null;

  // Animated counters
  stats = [
    { label: 'Destinations', target: 50, current: 0, icon: 'place', suffix: '+' },
    { label: 'Happy Travelers', target: 10000, current: 0, icon: 'people', suffix: '+' },
    { label: 'Packages', target: 120, current: 0, icon: 'inventory_2', suffix: '+' },
    { label: '5-Star Reviews', target: 4500, current: 0, icon: 'star', suffix: '+' },
  ];
  private countersAnimated = false;

  // Live search
  searchQuery = '';
  searchResults: Destination[] = [];
  showSearchResults = false;

  // Booking stats
  totalBookings = 0;

  constructor(
    private destinationService: DestinationService,
    private packageService: PackageService,
    private bookingService: BookingService
  ) {}

  ngOnInit(): void {
    this.destinationService.getDestinations().subscribe(destinations => {
      this.topDestinations = [...destinations]
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 6);
    });

    this.packageService.getPackages().subscribe(packages => {
      this.featuredPackages = [...packages].slice(0, 4);
    });

    this.bookingService.getBookings().subscribe(bookings => {
      this.totalBookings = bookings.length;
    });

    this.startCarousel();
    this.animateCounters();
  }

  ngOnDestroy(): void {
    this.stopCarousel();
  }

  // Carousel controls
  startCarousel(): void {
    this.slideInterval = setInterval(() => {
      this.currentSlide = (this.currentSlide + 1) % this.heroSlides.length;
    }, 5000);
  }

  stopCarousel(): void {
    if (this.slideInterval) {
      clearInterval(this.slideInterval);
      this.slideInterval = null;
    }
  }

  goToSlide(index: number): void {
    this.currentSlide = index;
    this.stopCarousel();
    this.startCarousel();
  }

  nextSlide(): void {
    this.currentSlide = (this.currentSlide + 1) % this.heroSlides.length;
    this.stopCarousel();
    this.startCarousel();
  }

  prevSlide(): void {
    this.currentSlide = (this.currentSlide - 1 + this.heroSlides.length) % this.heroSlides.length;
    this.stopCarousel();
    this.startCarousel();
  }

  // Animated counters
  animateCounters(): void {
    if (this.countersAnimated) return;
    this.countersAnimated = true;

    this.stats.forEach(stat => {
      const duration = 2000;
      const steps = 60;
      const increment = stat.target / steps;
      let current = 0;
      const timer = setInterval(() => {
        current += increment;
        if (current >= stat.target) {
          stat.current = stat.target;
          clearInterval(timer);
        } else {
          stat.current = Math.floor(current);
        }
      }, duration / steps);
    });
  }

  // Quick search
  onSearchInput(event: Event): void {
    this.searchQuery = (event.target as HTMLInputElement).value;
    if (this.searchQuery.length > 1) {
      this.destinationService.searchDestinations(this.searchQuery).subscribe(results => {
        this.searchResults = [...results].slice(0, 5);
        this.showSearchResults = true;
      });
    } else {
      this.showSearchResults = false;
      this.searchResults = [];
    }
  }

  hideSearch(): void {
    setTimeout(() => {
      this.showSearchResults = false;
    }, 200);
  }
}
