import { Component, ViewEncapsulation, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Comment as CommentModel } from '../../../api/types';
import { SanitizeHtmlPipe } from '../../../utils/sanitize-html';

@Component({
  selector: 'app-comment',
  imports: [RouterLink, SanitizeHtmlPipe],
  templateUrl: './comment.html',
  styleUrl: './comment.scss',
  encapsulation: ViewEncapsulation.None,
})
export class Comment {
  readonly comment = input.required<CommentModel>();
  protected readonly collapse = signal(false);

  protected toggle(event?: Event): void {
    event?.preventDefault();
    this.collapse.update((collapse) => !collapse);
  }
}
