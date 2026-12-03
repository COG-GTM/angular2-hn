import { Component, ViewEncapsulation, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Story } from '../../api/types';
import { SettingsService } from '../../settings/settings.service';
import { CommentLabelPipe } from '../../utils/comment-label';
import { ExternalLink } from '../../utils/external-link';
import { hasUrl } from '../../utils/has-url';

/** One feed row. */
@Component({
  selector: 'app-item',
  imports: [RouterLink, CommentLabelPipe, ExternalLink],
  templateUrl: './item.html',
  styleUrl: './item.scss',
  encapsulation: ViewEncapsulation.None,
})
export class Item {
  readonly item = input.required<Story>();

  protected readonly settings = inject(SettingsService);
  protected readonly isJob = computed(() => this.item().type === 'job');
  protected readonly external = computed(() => hasUrl(this.item().url));
}
