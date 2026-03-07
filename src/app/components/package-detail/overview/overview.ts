import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Package, Destination } from '../../../models';

@Component({
  selector: 'app-package-overview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './overview.html',
  styleUrl: './overview.css'
})
export class PackageOverviewComponent {
  @Input() package: Package | null = null;
  @Input() destination: Destination | null = null;
}
