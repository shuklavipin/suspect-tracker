import { Injectable, computed, inject, signal } from '@angular/core';

import { CrimeLocation } from '../../models/crime-location.model';
import { LocationHistory } from '../../models/location-history.model';
import { Suspect } from '../../models/suspect.model';
import { InvestigationFilterService } from '../../services/investigation-filter.service';
import { RiskAssessment, RiskScoreService } from '../../services/risk-score.service';
import { MOCK_CRIME_LOCATIONS, MOCK_LOCATION_HISTORY, MOCK_SUSPECTS } from '../../shared/mock-data';

export interface RankedSuspect extends Suspect {
  readonly risk: RiskAssessment;
}

@Injectable({ providedIn: 'root' })
export class InvestigationFacade {
  private readonly filterService = inject(InvestigationFilterService);
  private readonly riskScoreService = inject(RiskScoreService);

  private readonly suspectsState = signal<readonly Suspect[]>(MOCK_SUSPECTS);
  private readonly locationHistoryState = signal<readonly LocationHistory[]>(MOCK_LOCATION_HISTORY);
  private readonly crimeLocationsState = signal<readonly CrimeLocation[]>(MOCK_CRIME_LOCATIONS);

  readonly suspects = this.suspectsState.asReadonly();
  readonly locationHistory = this.locationHistoryState.asReadonly();
  readonly crimeLocations = this.crimeLocationsState.asReadonly();
  readonly filteredSuspects = computed(() => this.filterService
    .filterSuspects(this.suspects(), this.locationHistory(), this.crimeLocations()));
  readonly filteredLocationHistory = computed(() => this.filterService
    .filterLocationHistory(this.locationHistory(), this.suspects(), this.crimeLocations()));
  readonly filteredCrimeLocations = computed(() => this.filterService.filterCrimeLocations(this.crimeLocations()));
  readonly rankedSuspects = computed<readonly RankedSuspect[]>(() => this.filteredSuspects()
    .map((suspect) => ({
      ...suspect,
      risk: this.riskScoreService.assess(suspect.id, this.locationHistory(), this.crimeLocations())
    }))
    .sort((first, second) => second.risk.score - first.risk.score));
}
