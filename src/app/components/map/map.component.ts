import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, computed, effect, inject, signal, viewChild } from '@angular/core';
import * as L from 'leaflet';

import { InvestigationFacade } from '../../core/state/investigation.facade';
import { CrimeLocation } from '../../models/crime-location.model';
import { LocationHistory } from '../../models/location-history.model';
import { Suspect } from '../../models/suspect.model';
import { InvestigationFilterService } from '../../services/investigation-filter.service';
import { DEFAULT_MAP_VIEWPORT } from '../../shared/constants';

interface SuspectMapStyle {
  readonly markerColor: string;
}

const SUSPECT_STYLES: Record<string, SuspectMapStyle> = {
  'sus-001': { markerColor: '#155eef' },
  'sus-002': { markerColor: '#12b76a' },
  'sus-003': { markerColor: '#f79009' },
  'sus-004': { markerColor: '#9e77ed' }
};

const FALLBACK_STYLE: SuspectMapStyle = { markerColor: '#344054' };

@Component({
  selector: 'app-map',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './map.component.html',
  styleUrl: './map.component.scss'
})
export class MapComponent implements AfterViewInit, OnDestroy {
  private readonly investigation = inject(InvestigationFacade);
  private readonly mapHost = viewChild.required<ElementRef<HTMLDivElement>>('mapHost');
  private readonly layers = L.layerGroup();
  private readonly filterService = inject(InvestigationFilterService);
  readonly suspects = this.investigation.suspects;
  readonly locationHistory = this.investigation.locationHistory;
  readonly crimeLocations = this.investigation.crimeLocations;
  readonly selectedSuspect = computed<Suspect | null>(() => this.suspects()[0] ?? null);
  readonly isLoading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  private map: L.Map | null = null;

  constructor() {
    effect(() => {
      this.suspects();
      this.locationHistory();
      this.crimeLocations();
      this.selectedSuspect();
      this.filterService.filters();

      if (this.map) {
        this.renderMapData();
      }
    });
  }

  ngAfterViewInit(): void {
    try {
      this.map = L.map(this.mapHost().nativeElement, {
        center: [DEFAULT_MAP_VIEWPORT.latitude, DEFAULT_MAP_VIEWPORT.longitude],
        zoom: DEFAULT_MAP_VIEWPORT.zoom,
        zoomControl: true
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
      }).addTo(this.map);

      this.layers.addTo(this.map);
      this.renderMapData();
    } catch {
      this.errorMessage.set('The investigation map could not be initialized.');
    } finally {
      this.isLoading.set(false);
    }
  }

  ngOnDestroy(): void {
    this.map?.remove();
    this.map = null;
  }

  private renderMapData(): void {
    if (!this.map) {
      return;
    }

    this.layers.clearLayers();
    const filteredSuspects = this.filterService.filterSuspects(
      this.suspects(), this.locationHistory(), this.crimeLocations()
    );
    const filteredHistory = this.filterService.filterLocationHistory(
      this.locationHistory(), this.suspects(), this.crimeLocations()
    );
    const filteredCrimes = this.filterService.filterCrimeLocations(this.crimeLocations());

    this.addCrimeMarkers(filteredCrimes);
    this.addSuspectMovementLayers(filteredSuspects, filteredHistory, filteredCrimes);
    this.fitMapToSelectedSuspect();
  }

  private addCrimeMarkers(crimeLocations: readonly CrimeLocation[]): void {
    crimeLocations.forEach((crime) => {
      L.marker([crime.latitude, crime.longitude], { icon: this.createMarkerIcon('#d92d20', 'crime') })
        .bindPopup(`
          <strong>${crime.title}</strong><br>
          ${crime.crimeType} · ${crime.severity} severity<br>
          Geofence radius: ${crime.radius} m
        `)
        .addTo(this.layers);

      L.circle([crime.latitude, crime.longitude], {
        radius: crime.radius,
        color: '#d92d20',
        fillColor: '#d92d20',
        fillOpacity: 0.12,
        weight: 1.5
      })
        .bindPopup(`<strong>${crime.title}</strong><br>Crime zone: ${crime.radius} m radius`)
        .addTo(this.layers);
    });
  }

  private addSuspectMovementLayers(
    suspects: readonly Suspect[],
    history: readonly LocationHistory[],
    crimeLocations: readonly CrimeLocation[]
  ): void {
    suspects.forEach((suspect) => {
      const suspectHistory = history
        .filter((location) => location.suspectId === suspect.id)
        .sort((first, second) => first.timestamp.localeCompare(second.timestamp));

      if (suspectHistory.length === 0) {
        return;
      }

      const style = SUSPECT_STYLES[suspect.id] ?? FALLBACK_STYLE;
      const path = suspectHistory.map((location) => [location.latitude, location.longitude] as L.LatLngTuple);
      const entryLocation = suspectHistory.find((location) => this.isInsideAnyCrimeZone(location, crimeLocations));
      const routeColor = entryLocation ? '#d92d20' : '#12b76a';

      L.polyline(path, {
        color: routeColor,
        opacity: suspect.id === this.selectedSuspect()?.id ? 0.9 : 0.48,
        weight: suspect.id === this.selectedSuspect()?.id ? 4 : 2.5
      })
        .bindTooltip(entryLocation ? `${suspect.name}: Entered Crime Zone` : `${suspect.name}: No crime-zone entry`)
        .addTo(this.layers);

      if (entryLocation) {
        L.circleMarker([entryLocation.latitude, entryLocation.longitude], {
          radius: 7,
          color: '#ffffff',
          fillColor: '#d92d20',
          fillOpacity: 1,
          weight: 2
        })
          .bindPopup('<strong>Entered Crime Zone</strong>')
          .addTo(this.layers);
      }

      const latestLocation = suspectHistory.at(-1)!;
      L.marker([latestLocation.latitude, latestLocation.longitude], {
        icon: this.createMarkerIcon(style.markerColor, 'suspect')
      })
        .bindPopup(`
          <strong>${suspect.name}</strong><br>
          ${latestLocation.area}, ${latestLocation.city}<br>
          Last observed: ${new Date(latestLocation.timestamp).toLocaleString()}
        `)
        .addTo(this.layers);
    });
  }

  private fitMapToSelectedSuspect(): void {
    if (!this.map) {
      return;
    }

    const filterSelectedSuspectId = this.filterService.filters().suspectId;
    const selectedSuspect = filterSelectedSuspectId
      ? this.suspects().find((suspect) => suspect.id === filterSelectedSuspectId) ?? null
      : this.selectedSuspect();
    const selectedHistory = selectedSuspect
      ? this.filterService.filterLocationHistory(this.locationHistory(), this.suspects(), this.crimeLocations())
        .filter((location) => location.suspectId === selectedSuspect.id)
      : [];

    const locations = selectedHistory.length > 0
      ? selectedHistory
      : this.filterService.filterLocationHistory(this.locationHistory(), this.suspects(), this.crimeLocations());

    if (locations.length === 0) {
      return;
    }

    this.map.fitBounds(
      L.latLngBounds(locations.map((location) => [location.latitude, location.longitude] as L.LatLngTuple)),
      { padding: [48, 48], maxZoom: 14 }
    );
  }

  private isInsideAnyCrimeZone(location: LocationHistory, crimeLocations: readonly CrimeLocation[]): boolean {
    const movementPoint = L.latLng(location.latitude, location.longitude);
    return crimeLocations.some((crime) =>
      movementPoint.distanceTo(L.latLng(crime.latitude, crime.longitude)) <= crime.radius
    );
  }

  private createMarkerIcon(color: string, type: 'suspect' | 'crime'): L.DivIcon {
    const symbol = type === 'crime' ? '!' : '●';
    return L.divIcon({
      className: 'map-marker-container',
      html: `<span class="map-marker map-marker--${type}" style="--marker-color: ${color}">${symbol}</span>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      popupAnchor: [0, -15]
    });
  }
}
