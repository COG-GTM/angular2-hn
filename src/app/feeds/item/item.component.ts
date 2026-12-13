import { Component, computed, inject, input } from '@angular/core';
import { Story } from '../../shared/models/story';

import { SettingsService } from '../../shared/services/settings.service';
import { Settings } from '../../shared/models/settings';
import { NgStyle, DatePipe } from '@angular/common';
import { RouterLinkActive, RouterLink } from '@angular/router';
import { CommentPipe } from '../../shared/pipes/comment.pipe';

@Component({
    selector: 'item',
    templateUrl: './item.component.html',
    styleUrls: ['./item.component.scss'],
    imports: [NgStyle, RouterLinkActive, RouterLink, DatePipe, CommentPipe]
})
export class ItemComponent {
  private _settingsService = inject(SettingsService);

  readonly item = input.required<Story>();
  readonly hasUrl = computed(() => this.item().url.indexOf('http') === 0);
  settings: Settings = this._settingsService.settings;
}
