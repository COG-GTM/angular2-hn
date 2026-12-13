import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ErrorMessageComponent } from './error-message.component';

describe('ErrorMessageComponent', () => {
  let fixture: ComponentFixture<ErrorMessageComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({ declarations: [ErrorMessageComponent] });
    fixture = TestBed.createComponent(ErrorMessageComponent);
  });

  it('shows the message it is given', () => {
    fixture.componentInstance.message = 'Could not load Big Picture Outlook 2027.';
    fixture.detectChanges();
    const strong: HTMLElement = fixture.nativeElement.querySelector('p.strong');
    expect(strong.textContent).toBe('Could not load Big Picture Outlook 2027.');
  });
});
