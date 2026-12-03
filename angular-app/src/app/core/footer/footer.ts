import { Component, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'app-footer',
  template: `
    <div class="hn-footer">
      <div id="footer">
        <p>Show this project some ❤ on <a href="https://github.com/hdjirdeh/angular2-hn" target="_blank" rel="noopener">GitHub</a></p>
      </div>
    </div>
  `,
  styleUrl: './footer.scss',
  encapsulation: ViewEncapsulation.None,
})
export class Footer {}
