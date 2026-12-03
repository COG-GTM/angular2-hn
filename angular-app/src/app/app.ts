import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Footer } from './core/footer/footer';
import { Header } from './core/header/header';
import { SettingsService } from './settings/settings.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer],
  template: `
    <div [class]="settings.theme()">
      <div class="body-cover"></div>
      <div class="wrapper">
        <app-header />
        <router-outlet />
        <app-footer />
      </div>
    </div>
  `,
})
export class App {
  protected readonly settings = inject(SettingsService);
}
