import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLinkActive, RouterLink } from '@angular/router';
import { EMPTY, catchError, map, switchMap, tap } from 'rxjs';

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

  readonly items = signal<Story[] | undefined>(undefined);
  readonly feedType = signal<string>('');
  readonly pageNum = signal(1);
  readonly listStart = signal<number | undefined>(undefined);
  readonly errorMessage = signal('');

  constructor() {
    this.route.data
      .pipe(takeUntilDestroyed())
      .subscribe(data => this.feedType.set(data['feedType']));

    this.route.params.pipe(
      map(params => params['page'] ? +params['page'] : 1),
      tap(pageNum => this.pageNum.set(pageNum)),
      switchMap(pageNum => this._hackerNewsAPIService.fetchFeed(this.feedType(), pageNum).pipe(
        tap({
          next: items => this.items.set(items),
          complete: () => {
            this.listStart.set(((pageNum - 1) * 30) + 1);
            window.scrollTo(0, 0);
          },
        }),
        catchError(() => {
          this.errorMessage.set('Could not load ' + this.feedType() + ' stories.');
          return EMPTY;
        }),
      )),
      takeUntilDestroyed(),
    ).subscribe();
  }
}
