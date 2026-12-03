import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ItemComponent } from './item.component';
import { Story } from '../../shared/models/story';

describe('ItemComponent', () => {
  let fixture: ComponentFixture<ItemComponent>;

  function render(item: Partial<Story>): HTMLElement {
    fixture = TestBed.createComponent(ItemComponent);
    fixture.componentInstance.item = item as Story;
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ItemComponent],
      providers: [provideRouter([])],
    });
  });

  it('links external stories to their URL and shows the domain', () => {
    const el = render({
      id: 1, title: 'External', url: 'https://example.com/a', domain: 'example.com',
      user: 'alice', points: 10, comments_count: 3, type: 'story',
    });
    const title = el.querySelector<HTMLAnchorElement>('a.title')!;
    expect(title.href).toBe('https://example.com/a');
    expect(title.textContent!.trim()).toBe('External');
    expect(el.querySelector('.domain')!.textContent).toBe('(example.com)');
    expect(el.querySelector('.subtext-laptop')!.textContent).toContain('3 comments');
  });

  it('links internal stories to the item page', () => {
    const el = render({ id: 7, title: 'Ask HN', url: 'item?id=7', user: 'bob', points: 1, comments_count: 0, type: 'story' });
    expect(el.querySelector<HTMLAnchorElement>('a.title')!.getAttribute('href')).toBe('/item/7');
    expect(el.querySelector('.domain')).toBeNull();
    expect(el.querySelector('.subtext-laptop')!.textContent).toContain('discuss');
  });
});
