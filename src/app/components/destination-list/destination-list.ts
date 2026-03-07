import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { DestinationService } from '../../services/destination';
import { PackageService } from '../../services/package';
import { Destination, Package, Rating, ViewMode } from '../../models';
import { HighlightTopDestinationDirective, PromoOfferDirective } from '../../directives/custom.directives';


type SortByType = 'name' | 'rating' | 'country';

@Component({
  selector: 'app-destination-list',
  imports: [
    CommonModule, RouterLink, MatCardModule, MatButtonModule, MatChipsModule, MatIconModule,
    MatBadgeModule,
    HighlightTopDestinationDirective, PromoOfferDirective
  ],
  templateUrl: './destination-list.html',
  styleUrl: './destination-list.css',
})
export class DestinationListComponent implements OnInit {
  destinations: readonly Destination[] = [];
  filteredDestinations: Destination[] = [];
  packages: readonly Package[] = [];
  searchTerm: string = '';
  selectedRating: number = 0;
  sortBy: SortByType = 'name';
  viewMode: ViewMode = 'grid';
  hoveredCardId: number | null = null;
  expandedCardId: number | null = null;
  selectedCountry: string = '';
  countries: string[] = [];

  constructor(
    private destinationService: DestinationService,
    private packageService: PackageService
  ) {}

  ngOnInit(): void {
    this.destinationService.getDestinations().subscribe(destinations => {
      this.destinations = destinations;
      this.filteredDestinations = [...destinations];
      this.countries = [...new Set(destinations.map(d => d.country))].sort();
    });
    
    this.packageService.getPackages().subscribe(packages => {
      this.packages = packages;
    });
  }

  getPackagesForDestination(destinationId: number): Package[] {
    return this.packages.filter(p => p.destinationId === destinationId);
  }

  getMinPrice(destinationId: number): number {
    const pkgs = this.getPackagesForDestination(destinationId);
    if (pkgs.length === 0) return 0;
    return Math.min(...pkgs.map(p => p.price));
  }

  // Event binding - search functionality
  onSearch(event: Event): void {
    this.searchTerm = (event.target as HTMLInputElement).value;
    this.applyFilters();
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.applyFilters();
  }

  // Event binding - filter by rating
  filterByRating(rating: number): void {
    this.selectedRating = rating as Rating | 0;
    this.applyFilters();
  }

  // Event binding - filter by country
  filterByCountry(country: string): void {
    this.selectedCountry = this.selectedCountry === country ? '' : country;
    this.applyFilters();
  }

  // Event binding - sort destinations
  onSort(sortBy: SortByType): void {
    this.sortBy = sortBy;
    this.applyFilters();
  }

  // Event binding - toggle view mode
  toggleViewMode(): void {
    this.viewMode = this.viewMode === 'grid' ? 'list' : 'grid';
  }

  // Event binding - card hover
  onCardHover(destinationId: number | null): void {
    this.hoveredCardId = destinationId;
  }

  // Event binding - expand/collapse card
  toggleExpand(destinationId: number): void {
    this.expandedCardId = this.expandedCardId === destinationId ? null : destinationId;
  }

  clearAllFilters(): void {
    this.searchTerm = '';
    this.selectedRating = 0;
    this.selectedCountry = '';
    this.sortBy = 'name';
    this.applyFilters();
  }

  hasActiveFilters(): boolean {
    return this.searchTerm !== '' || this.selectedRating > 0 || this.selectedCountry !== '';
  }

  // Apply all filters and sorting
  private applyFilters(): void {
    let filtered = [...this.destinations];

    // Filter by search term
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(d => 
        d.name.toLowerCase().includes(term) || 
        d.country.toLowerCase().includes(term) ||
        d.description.toLowerCase().includes(term)
      );
    }

    // Filter by country
    if (this.selectedCountry) {
      filtered = filtered.filter(d => d.country === this.selectedCountry);
    }

    // Filter by rating
    if (this.selectedRating > 0) {
      filtered = filtered.filter(d => d.rating >= this.selectedRating);
    }

    // Sort destinations
    filtered.sort((a, b) => {
      switch (this.sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'rating':
          return b.rating - a.rating;
        case 'country':
          return a.country.localeCompare(b.country);
        default:
          return 0;
      }
    });

    this.filteredDestinations = filtered;
  }

  // Helper method for ngClass
  getRatingStars(rating: number): number[] {
    return Array(Math.floor(rating)).fill(0);
  }

  // Helper method for ngStyle
  getCardElevation(destinationId: number): string {
    return this.hoveredCardId === destinationId ? '12px' : '4px';
  }
}
