import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { DEFAULT_INVESTIGATION_FILTERS, InvestigationFilters } from '../../models/investigation-filters.model';
import { SuspectStatus } from '../../models/suspect.model';
import { InvestigationFilterService } from '../../services/investigation-filter.service';
import { InvestigationFacade } from '../../core/state/investigation.facade';

@Component({
  selector: 'app-filters',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],
  templateUrl: './filters.component.html',
  styleUrl: './filters.component.scss'
})
export class FiltersComponent {
  readonly statuses: readonly SuspectStatus[] = ['active', 'inactive', 'wanted', 'detained'];

  private readonly formBuilder = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly filterService = inject(InvestigationFilterService);
  private readonly investigation = inject(InvestigationFacade);
  readonly suspects = this.investigation.suspects;
  readonly crimeTypes = [...new Set(this.investigation.crimeLocations().map((crime) => crime.crimeType))];

  readonly form = this.formBuilder.nonNullable.group({
    suspectId: this.filterService.filters().suspectId ?? '',
    dateFrom: this.filterService.filters().dateFrom ?? '',
    dateTo: this.filterService.filters().dateTo ?? '',
    crimeType: this.filterService.filters().crimeType ?? '',
    status: this.filterService.filters().status ?? '',
    mobile: this.filterService.filters().mobile
  });

  constructor() {
    this.form.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.apply());
  }

  apply(): void {
    const value = this.form.getRawValue();
    this.filterService.setFilters({
      suspectId: value.suspectId || null,
      dateFrom: value.dateFrom || null,
      dateTo: value.dateTo || null,
      crimeType: value.crimeType || null,
      status: (value.status || null) as SuspectStatus | null,
      mobile: value.mobile
    } satisfies InvestigationFilters);
  }

  reset(): void {
    this.form.reset({
      suspectId: '',
      dateFrom: '',
      dateTo: '',
      crimeType: '',
      status: '',
      mobile: ''
    }, { emitEvent: false });
    this.filterService.setFilters(DEFAULT_INVESTIGATION_FILTERS);
  }
}
