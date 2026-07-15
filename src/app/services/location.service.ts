import { Injectable, computed, signal } from '@angular/core';

import { Location } from '../models/location.model';
import { MOCK_LOCATIONS } from '../shared/mock-data';

@Injectable({ providedIn: 'root' })
export class LocationService {
  private readonly locationsState = signal<readonly Location[]>(MOCK_LOCATIONS);

  readonly locations = this.locationsState.asReadonly();
  readonly latestObservedAt = computed(() =>
    this.locationsState().reduce<string | null>(
      (latest, location) => (!latest || location.observedAt > latest ? location.observedAt : latest),
      null
    )
  );

  getBySuspectId(suspectId: string): readonly Location[] {
    return this.locationsState().filter((location) => location.suspectId === suspectId);
  }
}
