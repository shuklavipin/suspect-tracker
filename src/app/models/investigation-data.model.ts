import { CrimeLocation } from './crime-location.model';
import { MovementEvent } from './movement-event.model';
import { Suspect } from './suspect.model';

export interface InvestigationData {
  readonly suspects: readonly Suspect[];
  readonly movementEvents: readonly MovementEvent[];
  readonly crimeLocations: readonly CrimeLocation[];
}
