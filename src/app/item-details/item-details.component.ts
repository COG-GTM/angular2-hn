import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLinkActive, RouterLink } from '@angular/router';
import { Location, NgStyle, DatePipe } from '@angular/common';

import { HackerNewsAPIService } from '../shared/services/hackernews-api.service';
import { SettingsService } from '../shared/services/settings.service';

import { Story } from '../shared/models/story';
import { Settings } from '../shared/models/settings';
import { LoaderComponent } from '../shared/components/loader/loader.component';
import { ErrorMessageComponent } from '../shared/components/error-message/error-message.component';
import { CommentComponent } from './comment/comment.component';
import { CommentPipe } from '../shared/pipes/comment.pipe';

@Component({
    selector: 'app-item-details',
    templateUrl: './item-details.component.html',
    styleUrls: ['./item-details.component.scss'],
    imports: [LoaderComponent, ErrorMessageComponent, RouterLinkActive, RouterLink, NgStyle, CommentComponent, DatePipe, CommentPipe]
})
export class ItemDetailsComponent implements OnInit {
  private _hackerNewsAPIService = inject(HackerNewsAPIService);
  private _settingsService = inject(SettingsService);
  private route = inject(ActivatedRoute);
  private _location = inject(Location);

  readonly item = signal<Story | undefined>(undefined);
  readonly errorMessage = signal('');
  readonly hasUrl = computed(() => this.item()?.url.indexOf('http') === 0);
  settings: Settings = this._settingsService.settings;

  constructor() {
    this.route.params.pipe(takeUntilDestroyed()).subscribe(params => {
      const itemID = +params['id'];
      this._hackerNewsAPIService.fetchItemContent(itemID).subscribe({
        next: item => this.item.set(item),
        error: () => this.errorMessage.set('Could not load item comments.'),
      });
    });
  }

  ngOnInit() {
    window.scrollTo(0, 0);
  }

  goBack() {
    this._location.back();
  }
}
