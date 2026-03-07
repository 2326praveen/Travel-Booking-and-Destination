import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Package } from '../../../models';

@Component({
  selector: 'app-package-itinerary',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './itinerary.html',
  styleUrl: './itinerary.css'
})
export class PackageItineraryComponent {
  @Input() package: Package | null = null;
}
