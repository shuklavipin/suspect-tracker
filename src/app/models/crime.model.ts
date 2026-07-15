/** A reported crime location used to correlate suspect movements. */
export interface Crime {
  readonly id: string;
  readonly caseReference: string;
  readonly offenceType: string;
  readonly occurredAt: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly address?: string;
  readonly severity: CrimeSeverity;
}

export type CrimeSeverity = 'low' | 'medium' | 'high' | 'critical';
