import { Component, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'app-loader',
  template: `
    <div class="hn-loader">
      <div class="loading-section">
        <div class="loader">Loading...</div>
      </div>
    </div>
  `,
  styleUrl: './loader.scss',
  encapsulation: ViewEncapsulation.None,
})
export class Loader {}
