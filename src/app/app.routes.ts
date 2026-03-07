import { Routes } from '@angular/router';
import { DestinationListComponent } from './components/destination-list/destination-list';
import { PackageDetailComponent } from './components/package-detail/package-detail';
import { BookingFormComponent } from './components/booking-form/booking-form';
import { UserDashboardComponent } from './components/user-dashboard/user-dashboard';
import { AboutComponent } from './components/about/about';
import { HomeComponent } from './components/home/home';
import { RegisterComponent } from './components/register/register';
import { PackageOverviewComponent } from './components/package-detail/overview/overview';
import { PackageItineraryComponent } from './components/package-detail/itinerary/itinerary';
import { PackageReviewsComponent } from './components/package-detail/reviews/reviews';
import { AuthGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  { path: 'destinations', component: DestinationListComponent },
  {
    path: 'package/:id',
    component: PackageDetailComponent,
    children: [
      { path: '', redirectTo: 'overview', pathMatch: 'full' },
      { path: 'overview', component: PackageOverviewComponent },
      { path: 'itinerary', component: PackageItineraryComponent },
      { path: 'reviews', component: PackageReviewsComponent }
    ]
  },
  { path: 'booking', redirectTo: '/destinations', pathMatch: 'full' },
  { path: 'booking/:packageId', component: BookingFormComponent },
  { path: 'dashboard', component: UserDashboardComponent, canActivate: [AuthGuard] },
  { path: 'my-bookings', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'register', component: RegisterComponent },
  { path: 'about', component: AboutComponent },
  { path: '**', redirectTo: '/home' }
];
