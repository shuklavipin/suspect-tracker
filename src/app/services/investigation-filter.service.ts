import { Injectable, computed, signal } from '@angular/core';

import { CrimeLocation } from '../models/crime-location.model';
import { DEFAULT_INVESTIGATION_FILTERS, InvestigationFilters } from '../models/investigation-filters.model';
import { LocationHistory } from '../models/location-history.model';
import { Suspect } from '../models/suspect.model';

@Injectable({ providedIn: 'root' })
export class InvestigationFilterService {
  private readonly filtersState = signal<InvestigationFilters>(DEFAULT_INVESTIGATION_FILTERS);

  readonly filters = this.filtersState.asReadonly();
  readonly hasActiveFilters = computed(() => {
    const filters = this.filtersState();
    return Boolean(
      filters.suspectId || filters.dateFrom || filters.dateTo || filters.crimeType || filters.status || filters.mobile
    );
  });

  setFilters(filters: InvestigationFilters): void {
    this.filtersState.set({ ...filters, mobile: filters.mobile.trim() });
  }

  reset(): void {
    this.filtersState.set(DEFAULT_INVESTIGATION_FILTERS);
  }

  filterSuspects(
    suspects: readonly Suspect[],
    history: readonly LocationHistory[] = [],
    crimeLocations: readonly CrimeLocation[] = []
  ): readonly Suspect[] {
    const filters = this.filtersState();
    const normalizedMobile = filters.mobile.replace(/\s/g, '');

    const matchingSuspects = suspects.filter((suspect) =>
      (!filters.suspectId || suspect.id === filters.suspectId) &&
      (!filters.status || suspect.status === filters.status) &&
      (!normalizedMobile || suspect.mobile.includes(normalizedMobile))
    );

    if ((!filters.dateFrom && !filters.dateTo && !filters.crimeType) || history.length === 0) {
      return matchingSuspects;
    }

    const suspectIdsWithMatchingMovement = new Set(
      this.filterLocationHistory(history, matchingSuspects, crimeLocations).map((location) => location.suspectId)
    );
    return matchingSuspects.filter((suspect) => suspectIdsWithMatchingMovement.has(suspect.id));
  }

  filterLocationHistory(
    history: readonly LocationHistory[],
    suspects: readonly Suspect[],
    crimeLocations: readonly CrimeLocation[] = []
  ): readonly LocationHistory[] {
    const selectedSuspectIds = new Set(this.filterBaseSuspects(suspects).map((suspect) => suspect.id));
    const filters = this.filtersState();
    const from = filters.dateFrom ? new Date(`${filters.dateFrom}T00:00:00+05:30`).getTime() : null;
    const to = filters.dateTo ? new Date(`${filters.dateTo}T23:59:59.999+05:30`).getTime() : null;
    const matchingCrimeLocations = filters.crimeType
      ? crimeLocations.filter((crime) => crime.crimeType === filters.crimeType)
      : [];

    return history.filter((location) => {
      const timestamp = new Date(location.timestamp).getTime();
      return selectedSuspectIds.has(location.suspectId) &&
        (!from || timestamp >= from) &&
        (!to || timestamp <= to) &&
        (!filters.crimeType || matchingCrimeLocations.some((crime) => this.isInsideCrimeZone(location, crime)));
    });
  }

  filterCrimeLocations(crimeLocations: readonly CrimeLocation[]): readonly CrimeLocation[] {
    const { crimeType } = this.filtersState();
    return crimeLocations.filter((crime) => !crimeType || crime.crimeType === crimeType);
  }

  private filterBaseSuspects(suspects: readonly Suspect[]): readonly Suspect[] {
    const filters = this.filtersState();
    const normalizedMobile = filters.mobile.replace(/\s/g, '');

    return suspects.filter((suspect) =>
      (!filters.suspectId || suspect.id === filters.suspectId) &&
      (!filters.status || suspect.status === filters.status) &&
      (!normalizedMobile || suspect.mobile.includes(normalizedMobile))
    );
  }

  private isInsideCrimeZone(location: LocationHistory, crime: CrimeLocation): boolean {
    const earthRadiusMetres = 6_371_000;
    const latitudeDelta = this.toRadians(crime.latitude - location.latitude);
    const longitudeDelta = this.toRadians(crime.longitude - location.longitude);
    const latitudeOne = this.toRadians(location.latitude);
    const latitudeTwo = this.toRadians(crime.latitude);
    const haversine = Math.sin(latitudeDelta / 2) ** 2 +
      Math.cos(latitudeOne) * Math.cos(latitudeTwo) * Math.sin(longitudeDelta / 2) ** 2;

    return earthRadiusMetres * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine)) <= crime.radius;
  }

  private toRadians(degrees: number): number {
    return degrees * Math.PI / 180;
  }
}
