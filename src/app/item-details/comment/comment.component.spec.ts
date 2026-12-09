import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { CommentComponent } from './comment.component';

describe('CommentComponent', () => {
  const comment = { id: 1, level: 0, user: 'pg', time: 0, time_ago: '1 hour ago', content: '<p>hello</p>', deleted: false, comments: [] };

  it('collapses and expands the comment body', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(CommentComponent);
    fixture.componentRef.setInput('comment', comment);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const toggle = el.querySelector<HTMLElement>('.collapse')!;
    expect(toggle.textContent).toBe('[-]');

    toggle.click();
    fixture.detectChanges();
    expect(toggle.textContent).toBe('[+]');
    expect(el.querySelector<HTMLElement>('.comment-tree > div')!.hidden).toBe(true);
  });

  it('renders deleted comments as a placeholder', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(CommentComponent);
    fixture.componentRef.setInput('comment', { ...comment, deleted: true });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Comment Deleted');
  });
});
