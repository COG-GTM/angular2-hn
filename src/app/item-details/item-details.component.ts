import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLinkActive, RouterLink } from '@angular/router';
import { Location, NgStyle } from '@angular/common';
import { EMPTY, catchError, switchMap } from 'rxjs';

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
    imports: [LoaderComponent, ErrorMessageComponent, RouterLinkActive, RouterLink, NgStyle, CommentComponent, CommentPipe]
})
export class ItemDetailsComponent {
  private _hackerNewsAPIService = inject(HackerNewsAPIService);
  private route = inject(ActivatedRoute);
  private _location = inject(Location);

  readonly item = signal<Story | undefined>(undefined);
  readonly errorMessage = signal('');
  readonly settings = inject(SettingsService).settings;
  readonly hasUrl = computed(() => this.item()?.url.indexOf('http') === 0);

  constructor() {
    this.route.params.pipe(
      switchMap(params => this._hackerNewsAPIService.fetchItemContent(+params['id']).pipe(
        catchError(() => {
          this.errorMessage.set('Could not load item comments.');
          return EMPTY;
        }),
      )),
      takeUntilDestroyed(),
    ).subscribe(item => this.item.set(item));
    window.scrollTo(0, 0);
  }

  goBack() {
    this._location.back();
  }
}
