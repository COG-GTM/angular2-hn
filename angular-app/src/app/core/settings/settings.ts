import { Component, ViewEncapsulation, inject } from '@angular/core';
import { SettingsService, Theme } from '../../settings/settings.service';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
  encapsulation: ViewEncapsulation.None,
})
export class Settings {
  protected readonly settings = inject(SettingsService);
  protected readonly themes: { value: Theme; label: string }[] = [
    { value: 'default', label: 'Default' },
    { value: 'night', label: 'Night' },
    { value: 'amoledblack', label: 'Black (AMOLED)' },
  ];

  protected valueOf(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }
}
