import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LayoutComponent } from './layout/layout.component';
import { MaintenanceComponent } from './pages/maintenance/maintenance.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ResidentsComponent } from './pages/residents/residents.component';
import { NoticesComponent } from './pages/notices/notices.component';
import { ComplaintsComponent } from './pages/complaints/complaints.component';
import { VisitorsComponent } from './pages/visitors/visitors.component';
import { RulesComponent } from './pages/rules/rules.component';
import { EventsComponent } from './pages/events/events.component';
import { ExpensesComponent } from './pages/expenses/expenses.component';
import { SocietyLedgerComponent } from './pages/society-ledger/society-ledger.component';
const routes: Routes = [

  {
    path: '',
    component: LayoutComponent,

    children: [

      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },

      {
        path: 'dashboard',
        component: DashboardComponent
      },

      {
        path: 'residents',
        component: ResidentsComponent
      },

      {
        path: 'notices',
        component: NoticesComponent
      },

      {
        path: 'complaints',
        component: ComplaintsComponent
      },
      {
        path: 'expenses',
        component: ExpensesComponent
      },
      {
        path: 'maintenance',
        component: MaintenanceComponent
      },
      {
        path: 'visitors',
        component: VisitorsComponent
      },

      {
        path:'rules',
        component:RulesComponent
        },
      {
        path: 'events',
        component: EventsComponent
      },
      {
        path: 'society-ledger',
        component: SocietyLedgerComponent
      },

    ]
  }

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminDashboardRoutingModule { }