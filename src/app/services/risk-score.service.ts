import { Injectable, inject } from '@angular/core';

import { GeofenceService } from '../core/services/geofence.service';
import { CrimeLocation } from '../models/crime-location.model';
import { LocationHistory } from '../models/location-history.model';

export type RiskLevel = 'low' | 'medium' | 'high';

export interface RiskAssessment {
  readonly score: number;
  readonly level: RiskLevel;
  readonly geofenceEntries: number;
  readonly midnightVisits: number;
  readonly repeatedVisits: number;
  readonly minutesInsideGeofence: number;
}

@Injectable({ providedIn: 'root' })
export class RiskScoreService {
  private readonly geofenceService = inject(GeofenceService);

  assess(
    suspectId: string,
    movements: readonly LocationHistory[],
    crimeLocations: readonly CrimeLocation[]
  ): RiskAssessment {
    const suspectMovements = movements
      .filter((movement) => movement.suspectId === suspectId)
      .sort((first, second) => first.timestamp.localeCompare(second.timestamp));
    let geofenceEntries = 0;
    let midnightVisits = 0;
    let minutesInsideGeofence = 0;
    let wasInside = false;

    suspectMovements.forEach((movement, index) => {
      const isInside = this.geofenceService.isInsideAnyGeofence(movement, crimeLocations);
      if (isInside && !wasInside) {
        geofenceEntries++;
        if (this.isMidnightVisit(movement.timestamp)) {
          midnightVisits++;
        }
      }

      const nextMovement = suspectMovements[index + 1];
      if (isInside && nextMovement && this.geofenceService.isInsideAnyGeofence(nextMovement, crimeLocations)) {
        const intervalMinutes = (new Date(nextMovement.timestamp).getTime() - new Date(movement.timestamp).getTime()) / 60_000;
        if (intervalMinutes > 0 && intervalMinutes <= 60) {
          minutesInsideGeofence += intervalMinutes;
        }
      }

      wasInside = isInside;
    });

    const repeatedVisits = Math.max(0, geofenceEntries - 1);
    const score = Math.min(100,
      geofenceEntries * 20 +
      midnightVisits * 15 +
      repeatedVisits * 10 +
      Math.min(25, Math.round(minutesInsideGeofence / 5))
    );

    return {
      score,
      level: score >= 67 ? 'high' : score >= 34 ? 'medium' : 'low',
      geofenceEntries,
      midnightVisits,
      repeatedVisits,
      minutesInsideGeofence: Math.round(minutesInsideGeofence)
    };
  }

  private isMidnightVisit(timestamp: string): boolean {
    const hour = Number(new Intl.DateTimeFormat('en-IN', {
      hour: 'numeric',
      hourCycle: 'h23',
      timeZone: 'Asia/Kolkata'
    }).format(new Date(timestamp)));
    return hour >= 0 && hour < 4;
  }

}
