import { Component, inject } from '@angular/core';

import { SettingsService } from '../../shared/services/settings.service';

@Component({
    selector: 'app-settings',
    templateUrl: './settings.component.html',
    styleUrls: ['./settings.component.scss']
})
export class SettingsComponent {
  private _settingsService = inject(SettingsService);

  readonly settings = this._settingsService.settings;

  closeSettings() {
    this._settingsService.toggleSettings();
  }

  toggleOpenLinksInNewTab() {
    this._settingsService.toggleOpenLinksInNewTab();
  }

  selectTheme(theme: string) {
    this._settingsService.setTheme(theme);
  }

  changeTitleFont(val: string) {
    this._settingsService.setFont(val);
  }

  changeSpacing(val: string) {
    this._settingsService.setSpacing(val);
  }
}
