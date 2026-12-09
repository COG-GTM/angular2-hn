import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { HackerNewsAPIService } from '../../shared/services/hackernews-api.service';
import { Story } from '../../shared/models/story';
import { LoaderComponent } from '../../shared/components/loader/loader.component';
import { ErrorMessageComponent } from '../../shared/components/error-message/error-message.component';
import { ItemComponent } from '../item/item.component';

@Component({
  selector: 'app-feed',
  templateUrl: './feed.component.html',
  styleUrls: ['./feed.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LoaderComponent, ErrorMessageComponent, ItemComponent, RouterLink, RouterLinkActive],
})
export class FeedComponent {
  private readonly hackerNewsAPIService = inject(HackerNewsAPIService);
  private readonly route = inject(ActivatedRoute);

  readonly items = signal<Story[] | undefined>(undefined);
  readonly feedType = signal('');
  readonly pageNum = signal(1);
  readonly listStart = signal<number | undefined>(undefined);
  readonly errorMessage = signal('');

  constructor() {
    this.route.data.pipe(takeUntilDestroyed()).subscribe(data => this.feedType.set(data['feedType']));

    this.route.params.pipe(takeUntilDestroyed()).subscribe(params => {
      this.pageNum.set(params['page'] ? +params['page'] : 1);
      this.hackerNewsAPIService.fetchFeed(this.feedType(), this.pageNum()).subscribe({
        next: items => this.items.set(items),
        error: () => this.errorMessage.set('Could not load ' + this.feedType() + ' stories.'),
        complete: () => {
          this.listStart.set((this.pageNum() - 1) * 30 + 1);
          window.scrollTo(0, 0);
        },
      });
    });
  }
}
