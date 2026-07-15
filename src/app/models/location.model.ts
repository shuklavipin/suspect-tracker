/** A geospatial point associated with an observed suspect movement. */
export interface Location {
  readonly id: string;
  readonly suspectId: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly observedAt: string;
  readonly source: LocationSource;
  readonly confidence: number;
  readonly address?: string;
}

export type LocationSource = 'cctv' | 'anpr' | 'cell-site' | 'witness';
