import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import { GeofenceService } from '../../core/services/geofence.service';
import { InvestigationFacade } from '../../core/state/investigation.facade';
import { LocationHistory } from '../../models/location-history.model';

interface TimelineEvent {
  readonly id: string;
  readonly timestamp: string;
  readonly area: string;
  readonly city: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly insideGeofence: boolean;
  readonly distanceFromCrimeScene: number;
}

@Component({
  selector: 'app-timeline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, DecimalPipe],
  templateUrl: './timeline.component.html',
  styleUrl: './timeline.component.scss'
})
export class TimelineComponent {
  private readonly investigation = inject(InvestigationFacade);
  private readonly geofenceService = inject(GeofenceService);
  readonly events = computed<readonly TimelineEvent[]>(() => this.investigation.filteredLocationHistory()
    .map((location) => this.toTimelineEvent(location))
    .sort((first, second) => second.timestamp.localeCompare(first.timestamp)));

  formatDistance(distanceInMetres: number): string {
    return distanceInMetres < 1_000
      ? `${Math.round(distanceInMetres)} m`
      : `${(distanceInMetres / 1_000).toFixed(2)} km`;
  }

  private toTimelineEvent(location: LocationHistory): TimelineEvent {
    const crimeLocations = this.investigation.filteredCrimeLocations();
    const closestDistance = this.geofenceService.closestDistanceInMetres(location, crimeLocations);

    return {
      ...location,
      insideGeofence: this.geofenceService.isInsideAnyGeofence(location, crimeLocations),
      distanceFromCrimeScene: closestDistance ?? 0
    };
  }
}
