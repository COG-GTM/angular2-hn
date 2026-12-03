import { Directive, inject } from '@angular/core';
import { SettingsService } from '../settings/settings.service';

/** target/rel for external links, honoring the "open links in a new tab" setting. */
@Directive({
  selector: 'a[appExternalLink]',
  host: {
    '[attr.target]': 'settings.openLinkInNewTab() ? "_blank" : null',
    '[attr.rel]': 'settings.openLinkInNewTab() ? "noopener" : null',
  },
})
export class ExternalLink {
  protected readonly settings = inject(SettingsService);
}
