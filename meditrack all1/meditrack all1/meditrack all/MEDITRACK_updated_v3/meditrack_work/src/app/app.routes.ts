import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { FaceComponent } from './face/face.component';
import { ServicesPageComponent } from './pages/services-page/services-page.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { AboutPageComponent } from './pages/about-page/about-page.component';
import { ContactPageComponent } from './pages/contact-page/contact-page.component';
import { ServiceDetailComponent } from './pages/service-detail/service-detail.component';
import { ProviderProfileComponent } from './pages/provider-profile/provider-profile.component';
import { UpdateProfileComponent } from './pages/update-profile/update-profile.component';
import { DoneComponent } from './pages/done/done.component';
import { EmployeeRegisterComponent } from './pages/employee-register/employee-register.component';
import { EmployeeDashboardComponent } from './pages/employee-dashboard/employee-dashboard.component';
import { EmployeeViewProfileComponent } from './pages/employee-view-profile/employee-view-profile.component';
import { EmployeeRequestsComponent } from './pages/employee-requests/employee-requests.component';
import { EmployeeRatingsComponent } from './pages/employee-ratings/employee-ratings.component';
import { EmployeeReservationsComponent } from './pages/employee-reservations/employee-reservations.component';
import { ClientBookingsComponent } from './pages/client-bookings/client-bookings.component';
import { ClientDashboardComponent } from './pages/client-dashboard/client-dashboard.component';
import { ClientServicesComponent } from './pages/client-services/client-services.component';
import { ClientProfileComponent } from './pages/client-profile/client-profile.component';
import { AdminDashboardComponent } from './pages/admin-dashboard/admin-dashboard.component';
import { AdminOverviewComponent } from './pages/admin-dashboard/admin-overview/admin-overview.component';
import { AdminEmployeeRequestsComponent } from './pages/admin-dashboard/admin-employee-requests/admin-employee-requests.component';
import { AdminAddRoleComponent } from './pages/admin-dashboard/admin-add-role/admin-add-role.component';
import { AdminRegisterComponent } from './pages/admin-dashboard/admin-register/admin-register.component';
import { AdminLoginComponent } from './pages/admin-login/admin-login.component';
import { FaceVerifyComponent } from './features/face-verify/face-verify.component';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  { path: '',               component: HomeComponent },
  { path: 'login',          component: LoginComponent },
  { path: 'register',       component: RegisterComponent },
  { path: 'employee-register', component: EmployeeRegisterComponent },
  { path: 'about',          component: AboutPageComponent },
  { path: 'contact',        component: ContactPageComponent },
  { path: 'services',       component: ServicesPageComponent },
  { path: 'services/:id',   component: ServiceDetailComponent },
  { path: 'provider/:id',   component: ProviderProfileComponent },
  { path: 'update-profile', component: UpdateProfileComponent },
  { path: 'done',           component: DoneComponent },
  { path: 'my-bookings',    component: ClientBookingsComponent },
  { path: 'face-enroll',    component: FaceVerifyComponent },
  { path: 'face-verify',    component: FaceVerifyComponent },
  {path: 'face',           component:FaceComponent},
  {
    path: 'client',
    component: ClientDashboardComponent,
    children: [
      { path: '',             redirectTo: 'services', pathMatch: 'full' },
      { path: 'services',     component: ClientServicesComponent },
      { path: 'my-bookings',  component: ClientBookingsComponent },
      { path: 'profile',      component: ClientProfileComponent },
      { path: 'edit-profile', component: UpdateProfileComponent },
    ]
  },
  {
    path: 'employee',
    component: EmployeeDashboardComponent,
    children: [
      { path: '',             redirectTo: 'view-profile', pathMatch: 'full' },
      { path: 'view-profile', component: EmployeeViewProfileComponent },
      { path: 'edit-profile', component: UpdateProfileComponent },
      { path: 'requests',     component: EmployeeRequestsComponent },
      { path: 'ratings',      component: EmployeeRatingsComponent },
      { path: 'reservations', component: EmployeeReservationsComponent },
      { path: 'face-verify',  component: FaceVerifyComponent },
 
    ]
  },
  { path: 'admin-login', component: AdminLoginComponent },
  {
    path: 'admin',
    component: AdminDashboardComponent,
    canActivate: [adminGuard],
    children: [
      { path: '',                 redirectTo: 'overview', pathMatch: 'full' },
      { path: 'overview',         component: AdminOverviewComponent },
      { path: 'employee-requests', component: AdminEmployeeRequestsComponent },
      { path: 'add-role',         component: AdminAddRoleComponent },
      { path: 'register',         component: AdminRegisterComponent },
    ]
  }
];
