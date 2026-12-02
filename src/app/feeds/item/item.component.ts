import { Component, computed, inject, input } from '@angular/core';
import { NgStyle } from '@angular/common';
import { RouterLinkActive, RouterLink } from '@angular/router';

import { Story } from '../../shared/models/story';
import { SettingsService } from '../../shared/services/settings.service';
import { Settings } from '../../shared/models/settings';
import { CommentPipe } from '../../shared/pipes/comment.pipe';

@Component({
    selector: 'item',
    templateUrl: './item.component.html',
    styleUrls: ['./item.component.scss'],
    imports: [NgStyle, RouterLinkActive, RouterLink, CommentPipe]
})
export class ItemComponent {
  readonly item = input.required<Story>();
  readonly hasUrl = computed(() => this.item().url.indexOf('http') === 0);
  readonly settings: Settings = inject(SettingsService).settings;
}
