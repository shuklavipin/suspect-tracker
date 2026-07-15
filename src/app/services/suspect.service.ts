import { Injectable, computed, signal } from '@angular/core';

import { Suspect } from '../models/suspect.model';
import { MOCK_SUSPECTS } from '../shared/mock-data';

@Injectable({ providedIn: 'root' })
export class SuspectService {
  private readonly suspectsState = signal<readonly Suspect[]>(MOCK_SUSPECTS);
  private readonly selectedSuspectIdState = signal<string | null>(null);

  readonly suspects = this.suspectsState.asReadonly();
  readonly selectedSuspectId = this.selectedSuspectIdState.asReadonly();
  readonly selectedSuspect = computed(() => {
    const selectedId = this.selectedSuspectIdState();
    return this.suspectsState().find((suspect) => suspect.id === selectedId) ?? null;
  });

  selectSuspect(suspectId: string | null): void {
    this.selectedSuspectIdState.set(suspectId);
  }
}
