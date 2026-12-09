import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { HackerNewsAPIService } from '../shared/services/hackernews-api.service';
import { User } from '../shared/models/user';
import { LoaderComponent } from '../shared/components/loader/loader.component';
import { ErrorMessageComponent } from '../shared/components/error-message/error-message.component';

@Component({
  selector: 'app-user',
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LoaderComponent, ErrorMessageComponent],
})
export class UserComponent {
  private readonly hackerNewsAPIService = inject(HackerNewsAPIService);
  private readonly location = inject(Location);

  readonly user = signal<User | undefined>(undefined);
  readonly errorMessage = signal('');

  constructor() {
    inject(ActivatedRoute)
      .params.pipe(takeUntilDestroyed())
      .subscribe(params => {
        const userID = params['id'];
        this.hackerNewsAPIService.fetchUser(userID).subscribe({
          next: user => this.user.set(user),
          error: () => this.errorMessage.set('Could not load user ' + userID + '.'),
        });
      });
  }

  goBack() {
    this.location.back();
  }
}
