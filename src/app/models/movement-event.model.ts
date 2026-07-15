import { GeoCoordinate } from './geo-coordinate.model';

export interface MovementEvent {
  readonly id: string;
  readonly suspectId: string;
  readonly observedAt: string;
  readonly location: GeoCoordinate;
  readonly source: 'cctv' | 'anpr' | 'cell-site' | 'witness';
  readonly confidence: number;
}
