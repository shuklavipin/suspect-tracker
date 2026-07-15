/** A crime scene location used for movement correlation and proximity analysis. */
export interface CrimeLocation {
  readonly id: string;
  readonly title: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly radius: number;
  readonly crimeType: string;
  readonly severity: CrimeSeverity;
  readonly crimeTime: string;
}

export type CrimeSeverity = 'low' | 'medium' | 'high' | 'critical';
