import { Component, ViewEncapsulation, input } from '@angular/core';

@Component({
  selector: 'app-error-message',
  template: `
    <div class="hn-error-message">
      <div class="error-section">
        <div class="skull">
          <div class="head">
            <div class="crack"></div>
          </div>
          <div class="mouth">
            <div class="teeth"></div>
          </div>
        </div>
        <p class="strong">{{ message() }}</p>
        <p>If you are offline viewing, you'll need to visit this page with a network connection first before it can work offline.</p>
      </div>
    </div>
  `,
  styleUrl: './error-message.scss',
  encapsulation: ViewEncapsulation.None,
})
export class ErrorMessage {
  readonly message = input.required<string>();
}
