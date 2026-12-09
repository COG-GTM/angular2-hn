import { Component, ChangeDetectionStrategy, input, signal } from '@angular/core';
import { RouterLinkActive, RouterLink } from '@angular/router';

import { Comment } from '../../shared/models/comment';

@Component({
  selector: 'app-comment',
  templateUrl: './comment.component.html',
  styleUrls: ['./comment.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLinkActive, RouterLink],
})
export class CommentComponent {
  readonly comment = input.required<Comment>();
  readonly collapse = signal(false);
}
