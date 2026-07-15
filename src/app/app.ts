import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { MapComponent } from './components/map/map.component';
import { FiltersComponent } from './components/filters/filters.component';
import { SuspectListComponent } from './components/suspect-list/suspect-list.component';
import { TimelineComponent } from './components/timeline/timeline.component';
import { DashboardSummaryComponent } from './components/dashboard-summary/dashboard-summary.component';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, MapComponent, FiltersComponent, SuspectListComponent, TimelineComponent, DashboardSummaryComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('Suspect Tracker');
}
