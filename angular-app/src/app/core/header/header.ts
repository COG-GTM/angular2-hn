import { Component, ViewEncapsulation, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { SettingsService } from '../../settings/settings.service';
import { Settings } from '../settings/settings';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, Settings],
  templateUrl: './header.html',
  styleUrl: './header.scss',
  encapsulation: ViewEncapsulation.None,
})
export class Header {
  protected readonly settings = inject(SettingsService);
  protected readonly navLinks = [
    { to: '/newest/1', label: 'new' },
    { to: '/show/1', label: 'show' },
    { to: '/ask/1', label: 'ask' },
    { to: '/jobs/1', label: 'jobs' },
  ];

  protected scrollTop(): void {
    window.scrollTo(0, 0);
  }
}
