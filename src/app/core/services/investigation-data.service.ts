import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, of, tap } from 'rxjs';

import { InvestigationData } from '../../models/investigation-data.model';

const EMPTY_DATA: InvestigationData = {
  suspects: [],
  movementEvents: [],
  crimeLocations: []
};

@Injectable({ providedIn: 'root' })
export class InvestigationDataService {
  private readonly http = inject(HttpClient);
  private readonly dataState = signal<InvestigationData>(EMPTY_DATA);
  private readonly loadingState = signal(false);
  private readonly errorState = signal<string | null>(null);

  readonly data = this.dataState.asReadonly();
  readonly isLoading = this.loadingState.asReadonly();
  readonly error = this.errorState.asReadonly();
  readonly hasData = computed(() => this.dataState().suspects.length > 0);

  load(): Observable<InvestigationData> {
    this.loadingState.set(true);
    this.errorState.set(null);

    return this.http.get<InvestigationData>('mock-data/investigation-data.json').pipe(
      tap((data) => this.dataState.set(data)),
      catchError(() => {
        this.errorState.set('Investigation data could not be loaded.');
        this.dataState.set(EMPTY_DATA);
        return of(EMPTY_DATA);
      }),
      finalize(() => this.loadingState.set(false))
    );
  }
}
