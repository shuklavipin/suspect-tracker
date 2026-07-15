import { SuspectStatus } from './suspect.model';

export interface InvestigationFilters {
  readonly suspectId: string | null;
  readonly dateFrom: string | null;
  readonly dateTo: string | null;
  readonly crimeType: string | null;
  readonly status: SuspectStatus | null;
  readonly mobile: string;
}

export const DEFAULT_INVESTIGATION_FILTERS: InvestigationFilters = {
  suspectId: null,
  dateFrom: null,
  dateTo: null,
  crimeType: null,
  status: null,
  mobile: ''
};
