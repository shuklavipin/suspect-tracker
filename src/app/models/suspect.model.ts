export interface Suspect {
  readonly id: string;
  readonly name: string;
  readonly mobile: string;
  readonly imageUrl: string;
  readonly status: SuspectStatus;
  readonly age: number;
  readonly vehicleNumber: string | null;
  readonly occupation: string;
}

export type SuspectStatus = 'active' | 'inactive' | 'wanted' | 'detained';
