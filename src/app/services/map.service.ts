import { Injectable, signal } from '@angular/core';

export interface MapViewport {
  readonly latitude: number;
  readonly longitude: number;
  readonly zoom: number;
}

@Injectable({ providedIn: 'root' })
export class MapService {
  private readonly viewportState = signal<MapViewport | null>(null);

  readonly viewport = this.viewportState.asReadonly();

  setViewport(viewport: MapViewport): void {
    this.viewportState.set(viewport);
  }
}
