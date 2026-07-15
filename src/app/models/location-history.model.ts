/** A timestamped observation in a suspect's movement history. */
export interface LocationHistory {
  readonly id: string;
  readonly suspectId: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly timestamp: string;
  readonly area: string;
  readonly city: string;
}
