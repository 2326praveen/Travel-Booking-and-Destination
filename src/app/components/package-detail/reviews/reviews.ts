import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

interface Review {
  readonly id: number;
  readonly userName: string;
  readonly rating: number;
  readonly comment: string;
  readonly date: string;
}

@Component({
  selector: 'app-package-reviews',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './reviews.html',
  styleUrl: './reviews.css'
})
export class PackageReviewsComponent implements OnInit {
  @Input() packageId: number | null = null;

  reviews: Review[] = [];
  averageRating = 0;

  ngOnInit(): void {
    this.reviews = this.getMockReviews();
    if (this.reviews.length > 0) {
      this.averageRating = this.reviews.reduce((sum, r) => sum + r.rating, 0) / this.reviews.length;
    }
  }

  getRatingStars(rating: number): number[] {
    return Array(Math.floor(rating)).fill(0);
  }

  getEmptyStars(rating: number): number[] {
    return Array(5 - Math.floor(rating)).fill(0);
  }

  private getMockReviews(): Review[] {
    return [
      { id: 1, userName: 'Rahul S.', rating: 5, comment: 'Absolutely amazing experience! The itinerary was perfectly planned. Highly recommend this package.', date: '2026-01-15' },
      { id: 2, userName: 'Priya P.', rating: 4, comment: 'Great trip with wonderful experiences. The hotel was excellent and the guided tours were very informative.', date: '2026-02-01' },
      { id: 3, userName: 'Amit K.', rating: 5, comment: 'Best vacation ever! Everything was well organized. Will definitely book again.', date: '2026-01-28' },
      { id: 4, userName: 'Sneha R.', rating: 4, comment: 'Lovely destination and great value for money. The local food experiences were a highlight.', date: '2026-02-10' },
      { id: 5, userName: 'Vikram S.', rating: 3, comment: 'Good overall experience. Some activities could be better organized but the destination was beautiful.', date: '2026-02-15' }
    ];
  }
}
