import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { InvestigationFacade } from '../../core/state/investigation.facade';

@Component({
  selector: 'app-suspect-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './suspect-list.component.html',
  styleUrl: './suspect-list.component.scss'
})
export class SuspectListComponent {
  private readonly investigation = inject(InvestigationFacade);
  readonly suspects = this.investigation.rankedSuspects;
}
