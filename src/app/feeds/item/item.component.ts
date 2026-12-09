import { Component, ChangeDetectionStrategy, computed, inject, input } from '@angular/core';
import { NgStyle } from '@angular/common';
import { RouterLinkActive, RouterLink } from '@angular/router';

import { Story } from '../../shared/models/story';
import { SettingsService } from '../../shared/services/settings.service';
import { CommentPipe } from '../../shared/pipes/comment.pipe';

@Component({
  selector: 'app-item',
  templateUrl: './item.component.html',
  styleUrls: ['./item.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgStyle, RouterLinkActive, RouterLink, CommentPipe],
})
export class ItemComponent {
  readonly item = input.required<Story>();
  readonly settings = inject(SettingsService).settings;
  readonly hasUrl = computed(() => this.item().url.indexOf('http') === 0);
}
