import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FooterComponent } from './footer.component';

describe('FooterComponent', () => {
  let fixture: ComponentFixture<FooterComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({ declarations: [FooterComponent] });
    fixture = TestBed.createComponent(FooterComponent);
    fixture.detectChanges();
  });

  it('lists the S&P Global divisions', () => {
    const divisions = Array.from(fixture.nativeElement.querySelectorAll('.division')).map((el: HTMLElement) => el.textContent.trim());
    expect(divisions).toEqual([
      'S&P Global Market Intelligence',
      'S&P Global Ratings',
      'S&P Global Energy',
      'S&P Dow Jones Indices',
      'S&P Global Mobility',
    ]);
  });

  it('lists flagship products under the divisions', () => {
    const text = fixture.nativeElement.textContent;
    for (const product of ['Capital IQ Pro', 'Platts price assessments', 'S&P 500']) {
      expect(text).toContain(product);
    }
  });

  it('shows the Essential Intelligence line and the demo disclaimer', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('© 2026 S&P Global. Essential Intelligence.');
    expect(text).toContain('Demo only, not affiliated with S&P Global.');
  });
});
