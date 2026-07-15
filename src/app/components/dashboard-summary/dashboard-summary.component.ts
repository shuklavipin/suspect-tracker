import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import { GeofenceService } from '../../core/services/geofence.service';
import { InvestigationFacade } from '../../core/state/investigation.facade';

@Component({
  selector: 'app-dashboard-summary',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard-summary.component.html',
  styleUrl: './dashboard-summary.component.scss'
})
export class DashboardSummaryComponent {
  private readonly investigation = inject(InvestigationFacade);
  private readonly geofenceService = inject(GeofenceService);

  readonly totalSuspects = computed(() => this.investigation.filteredSuspects().length);
  readonly totalCrimeLocations = computed(() => this.investigation.filteredCrimeLocations().length);
  readonly geofenceHits = computed(() => this.investigation.filteredLocationHistory()
    .filter((movement) => this.geofenceService.isInsideAnyGeofence(movement, this.investigation.filteredCrimeLocations())).length);
  readonly suspiciousVisits = computed(() => this.geofenceHits());
  readonly normalVisits = computed(() => this.investigation.filteredLocationHistory().length - this.geofenceHits());
  readonly highestRiskSuspect = computed(() => {
    const highestRisk = this.investigation.rankedSuspects()[0];

    return highestRisk?.risk.score ? `${highestRisk.name} (${highestRisk.risk.score})` : 'No elevated risk';
  });
}
