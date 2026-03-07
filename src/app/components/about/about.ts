import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatCardModule, MatButtonModule],
  templateUrl: './about.html',
  styleUrl: './about.css'
})
export class AboutComponent {
  features = [
    { icon: 'explore', title: 'Discover Destinations', desc: 'Browse and filter through curated travel destinations around the world' },
    { icon: 'inventory_2', title: 'Detailed Packages', desc: 'View in-depth itineraries, reviews, and pricing for each travel package' },
    { icon: 'book_online', title: 'Easy Booking', desc: 'Step-by-step booking wizard with real-time price calculation' },
    { icon: 'dashboard', title: 'Manage Trips', desc: 'Track, filter, and manage all your bookings from one dashboard' },
    { icon: 'star', title: 'Reviews & Ratings', desc: 'Read authentic reviews and ratings from fellow travelers' },
    { icon: 'security', title: 'Secure & Reliable', desc: 'Your data is protected with modern security practices' }
  ];

  stats = [
    { value: '50+', label: 'Destinations' },
    { value: '200+', label: 'Packages' },
    { value: '10K+', label: 'Happy Travelers' },
    { value: '4.8', label: 'App Rating' }
  ];
}
