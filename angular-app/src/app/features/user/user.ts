import { Component, ViewEncapsulation, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Location } from '@angular/common';
import { map, switchMap } from 'rxjs';
import { HackerNewsApiService } from '../../api/hn-api.service';
import { ErrorMessage } from '../../shared/error-message/error-message';
import { Loader } from '../../shared/loader/loader';
import { LOADING, loadState } from '../../utils/load-state';
import { SanitizeHtmlPipe } from '../../utils/sanitize-html';

@Component({
  selector: 'app-user',
  imports: [Loader, ErrorMessage, SanitizeHtmlPipe],
  templateUrl: './user.html',
  styleUrl: './user.scss',
  encapsulation: ViewEncapsulation.None,
})
export class User {
  readonly id = input.required<string>();

  private readonly api = inject(HackerNewsApiService);
  private readonly location = inject(Location);
  // The state carries its id so a previous profile (or its error) never renders under a new id.
  protected readonly state = toSignal(
    toObservable(this.id).pipe(switchMap((id) => loadState(this.api.fetchUser(id)).pipe(map((state) => ({ ...state, id }))))),
    { initialValue: { ...LOADING, id: '' } },
  );

  protected goBack(): void {
    this.location.back();
  }
}
