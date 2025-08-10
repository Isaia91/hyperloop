import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home';
import { ClasseListComponent } from './components/classe-list/classe-list';
import { LigneListComponent } from './components/ligne-list/ligne-list';
import { TicketSelectorComponent} from './components/ticket-selector/ticket-selector';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'classes', component: ClasseListComponent },
  { path: 'lignes', component: LigneListComponent },
  { path: 'ticket', component: TicketSelectorComponent },
  { path: '**', redirectTo: '' }
];
