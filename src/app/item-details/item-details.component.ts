import { Component, ChangeDetectionStrategy, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';
import { Location, NgStyle } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';

import { HackerNewsAPIService } from '../shared/services/hackernews-api.service';
import { SettingsService } from '../shared/services/settings.service';
import { Story } from '../shared/models/story';
import { LoaderComponent } from '../shared/components/loader/loader.component';
import { ErrorMessageComponent } from '../shared/components/error-message/error-message.component';
import { CommentComponent } from './comment/comment.component';
import { CommentPipe } from '../shared/pipes/comment.pipe';

@Component({
  selector: 'app-item-details',
  templateUrl: './item-details.component.html',
  styleUrls: ['./item-details.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LoaderComponent, ErrorMessageComponent, RouterLink, RouterLinkActive, NgStyle, CommentComponent, CommentPipe],
})
export class ItemDetailsComponent {
  private readonly hackerNewsAPIService = inject(HackerNewsAPIService);
  private readonly location = inject(Location);

  readonly settings = inject(SettingsService).settings;
  readonly item = signal<Story | undefined>(undefined);
  readonly errorMessage = signal('');
  readonly hasUrl = computed(() => this.item()!.url.indexOf('http') === 0);

  constructor() {
    inject(ActivatedRoute)
      .params.pipe(
        switchMap(params =>
          this.hackerNewsAPIService.fetchItemContent(+params['id']).pipe(
            catchError(() => {
              this.errorMessage.set('Could not load item comments.');
              return EMPTY;
            })
          )
        ),
        takeUntilDestroyed()
      )
      .subscribe(item => this.item.set(item));
    window.scrollTo(0, 0);
  }

  goBack() {
    this.location.back();
  }
}
