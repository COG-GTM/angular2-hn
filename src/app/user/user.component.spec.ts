import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of, throwError } from 'rxjs';

import { UserComponent } from './user.component';
import { HackerNewsAPIService } from '../shared/services/hackernews-api.service';
import { SharedComponentsModule } from '../shared/components/shared-components.module';

describe('UserComponent', () => {
  let fixture: ComponentFixture<UserComponent>;

  function setup(result: any) {
    const api = jasmine.createSpyObj('HackerNewsAPIService', ['fetchUser']);
    api.fetchUser.and.returnValue(result);
    TestBed.configureTestingModule({
      imports: [SharedComponentsModule],
      declarations: [UserComponent],
      providers: [
        { provide: HackerNewsAPIService, useValue: api },
        { provide: ActivatedRoute, useValue: { params: of({ id: 'pg' }) } },
      ],
    });
    fixture = TestBed.createComponent(UserComponent);
    fixture.detectChanges();
  }

  it('renders the profile', () => {
    setup(of({ id: 'pg', karma: 1000, created: '19 years ago', about: 'Bug fixer.' }));
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.name').textContent).toBe('pg');
    expect(el.querySelector('.right').textContent).toContain('1000');
    expect(el.querySelector('.age').textContent).toContain('Created 19 years ago');
    expect(el.querySelector('.other-details').textContent).toContain('Bug fixer.');
  });

  it('shows an error for an unknown user', () => {
    setup(throwError(new Error('404')));
    expect(fixture.nativeElement.querySelector('app-error-message').textContent).toContain('Could not load user pg.');
  });
});
