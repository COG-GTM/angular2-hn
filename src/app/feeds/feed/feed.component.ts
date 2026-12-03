import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLinkActive, RouterLink } from '@angular/router';
import { EMPTY } from 'rxjs';
import { catchError, map, switchMap, tap } from 'rxjs/operators';

import { HackerNewsAPIService } from '../../shared/services/hackernews-api.service';
import { Story } from '../../shared/models/story';
import { LoaderComponent } from '../../shared/components/loader/loader.component';
import { ErrorMessageComponent } from '../../shared/components/error-message/error-message.component';
import { ItemComponent } from '../item/item.component';

@Component({
    selector: 'app-feed',
    templateUrl: './feed.component.html',
    styleUrls: ['./feed.component.scss'],
    imports: [LoaderComponent, ErrorMessageComponent, ItemComponent, RouterLinkActive, RouterLink]
})
export class FeedComponent {
  private _hackerNewsAPIService = inject(HackerNewsAPIService);
  private route = inject(ActivatedRoute);

  readonly feedType = toSignal(this.route.data.pipe(map(data => data['feedType'] as string)), { requireSync: true });
  readonly pageNum = toSignal(this.route.params.pipe(map(params => params['page'] ? +params['page'] : 1)), { requireSync: true });
  readonly items = signal<Story[] | undefined>(undefined);
  readonly listStart = signal<number | undefined>(undefined);
  readonly errorMessage = signal('');

  constructor() {
    this.route.params.pipe(
      switchMap(() => this._hackerNewsAPIService.fetchFeed(this.feedType(), this.pageNum()).pipe(
        tap({
          next: items => this.items.set(items),
          error: () => this.errorMessage.set('Could not load ' + this.feedType() + ' stories.'),
          complete: () => {
            this.listStart.set(((this.pageNum() - 1) * 30) + 1);
            window.scrollTo(0, 0);
          }
        }),
        catchError(() => EMPTY)
      )),
      takeUntilDestroyed()
    ).subscribe();
  }
}
