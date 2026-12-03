import { Component, ViewEncapsulation, computed, effect, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { HackerNewsApiService } from '../../api/hn-api.service';
import { FeedType } from '../../api/types';
import { ErrorMessage } from '../../shared/error-message/error-message';
import { Loader } from '../../shared/loader/loader';
import { LOADING, loadState } from '../../utils/load-state';
import { Item } from './item';

export const PAGE_SIZE = 30;

/** A feed page, routed at /:feedType/:page. */
@Component({
  selector: 'app-feed',
  imports: [RouterLink, Item, Loader, ErrorMessage],
  templateUrl: './feed.html',
  styleUrl: './feed.scss',
  encapsulation: ViewEncapsulation.None,
})
export class Feed {
  readonly feedType = input.required<FeedType>();
  readonly page = input<string>();

  private readonly api = inject(HackerNewsApiService);
  protected readonly pageSize = PAGE_SIZE;
  protected readonly pageNum = computed(() => {
    const page = this.page();
    return page ? +page : 1;
  });
  protected readonly listStart = computed(() => (this.pageNum() - 1) * PAGE_SIZE + 1);

  private readonly request = computed(() => ({ feedType: this.feedType(), page: this.pageNum() }), {
    equal: (a, b) => a.feedType === b.feedType && a.page === b.page,
  });
  protected readonly state = toSignal(
    toObservable(this.request).pipe(switchMap(({ feedType, page }) => loadState(this.api.fetchFeed(feedType, page)))),
    { initialValue: LOADING },
  );

  constructor() {
    effect(() => {
      if (this.state().data) window.scrollTo(0, 0);
    });
  }
}
