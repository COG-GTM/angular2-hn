import { Component, OnInit, ViewEncapsulation, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Location, NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EMPTY, Observable, catchError, concat, map, merge, of, scan, switchMap } from 'rxjs';
import { HackerNewsApiService, pollVotes } from '../../api/hn-api.service';
import { Story } from '../../api/types';
import { ErrorMessage } from '../../shared/error-message/error-message';
import { Loader } from '../../shared/loader/loader';
import { CommentLabelPipe } from '../../utils/comment-label';
import { ExternalLink } from '../../utils/external-link';
import { hasUrl } from '../../utils/has-url';
import { LOADING, loadState } from '../../utils/load-state';
import { SanitizeHtmlPipe } from '../../utils/sanitize-html';
import { Comment } from './comment/comment';

@Component({
  selector: 'app-item-details',
  imports: [RouterLink, NgTemplateOutlet, Loader, ErrorMessage, Comment, CommentLabelPipe, ExternalLink, SanitizeHtmlPipe],
  templateUrl: './item-details.html',
  styleUrl: './item-details.scss',
  encapsulation: ViewEncapsulation.None,
})
export class ItemDetails implements OnInit {
  readonly id = input.required<string>();

  private readonly api = inject(HackerNewsApiService);
  private readonly location = inject(Location);
  protected readonly hasUrl = hasUrl;
  protected readonly pollVotes = pollVotes;
  protected readonly state = toSignal(
    toObservable(this.id).pipe(switchMap((id) => loadState(this.api.fetchItemContent(Number(id)).pipe(switchMap((item) => this.withPoll(item)))))),
    { initialValue: LOADING },
  );

  ngOnInit(): void {
    window.scrollTo(0, 0);
  }

  protected goBack(): void {
    this.location.back();
  }

  /** The discussion renders right away; each poll option then replaces its feed entry as it loads, and one that fails keeps it. */
  private withPoll(item: Story): Observable<Story> {
    if (!item.poll) return of(item);
    const options = item.poll.map((_, i) =>
      this.api.fetchPollContent(item.id + i + 1).pipe(
        map((option) => ({ i, option })),
        catchError(() => EMPTY),
      ),
    );
    return concat(
      of(item),
      merge(...options).pipe(
        scan((poll, { i, option }) => poll.map((o, j) => (j === i ? option : o)), item.poll),
        map((poll) => ({ ...item, poll })),
      ),
    );
  }
}
