import { Injectable } from '@angular/core';

import { CrimeLocation } from '../../models/crime-location.model';
import { LocationHistory } from '../../models/location-history.model';

@Injectable({ providedIn: 'root' })
export class GeofenceService {
  distanceInMetres(
    latitudeOne: number, longitudeOne: number, latitudeTwo: number, longitudeTwo: number
  ): number {
    const earthRadiusMetres = 6_371_000;
    const latitudeDelta = this.toRadians(latitudeTwo - latitudeOne);
    const longitudeDelta = this.toRadians(longitudeTwo - longitudeOne);
    const haversine = Math.sin(latitudeDelta / 2) ** 2 +
      Math.cos(this.toRadians(latitudeOne)) * Math.cos(this.toRadians(latitudeTwo)) *
      Math.sin(longitudeDelta / 2) ** 2;

    return earthRadiusMetres * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
  }

  isInsideAnyGeofence(location: LocationHistory, crimeLocations: readonly CrimeLocation[]): boolean {
    return crimeLocations.some((crime) =>
      this.distanceInMetres(location.latitude, location.longitude, crime.latitude, crime.longitude) <= crime.radius
    );
  }

  closestDistanceInMetres(location: LocationHistory, crimeLocations: readonly CrimeLocation[]): number | null {
    if (crimeLocations.length === 0) {
      return null;
    }

    return Math.min(...crimeLocations.map((crime) =>
      this.distanceInMetres(location.latitude, location.longitude, crime.latitude, crime.longitude)
    ));
  }

  private toRadians(degrees: number): number {
    return degrees * Math.PI / 180;
  }
}
