import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';

import { ItemComponent } from './item.component';
import { PipesModule } from '../../shared/pipes/pipes.module';
import { SettingsService } from '../../shared/services/settings.service';
import { Story } from '../../shared/models/story';

const ratingsStory = {
  id: 2027001,
  title: 'S&P Global Ratings affirms BBB+ / Stable outlook on European utilities',
  points: 184,
  user: 'credit-research-head',
  time: 1796724000,
  time_ago: '3 hours ago',
  type: 'link',
  url: 'https://www.spglobal.com/ratings/en/research/big-picture-outlook-2027',
  domain: 'spglobal.com',
  comments_count: 42,
} as unknown as Story;

describe('ItemComponent', () => {
  let fixture: ComponentFixture<ItemComponent>;
  let element: HTMLElement;

  function render(story: Story) {
    fixture = TestBed.createComponent(ItemComponent);
    fixture.componentInstance.item = story;
    fixture.detectChanges();
    element = fixture.nativeElement;
  }

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [RouterModule.forRoot([], { relativeLinkResolution: 'legacy' }), PipesModule],
      declarations: [ItemComponent],
      providers: [SettingsService],
    });
  });

  afterEach(() => localStorage.clear());

  it('renders an external research link with S&P meta', () => {
    render(ratingsStory);
    const title = element.querySelector('a.title') as HTMLAnchorElement;
    expect(title.textContent.trim()).toBe(ratingsStory.title);
    expect(title.getAttribute('href')).toBe(ratingsStory.url);
    expect(element.querySelector('.eyebrow').textContent).toBe('spglobal.com');
    expect(element.querySelector('.meta-line').textContent).toBe('8 Dec 2026 — spglobal.com');
    expect(element.querySelector('.subtext-laptop').textContent).toContain('184 points by');
    expect(element.querySelector('.subtext-laptop').textContent).toContain('42 comments');
  });

  it('links internal posts to the article page', () => {
    render({ ...ratingsStory, url: 'item?id=2027001', domain: undefined } as Story);
    const title = element.querySelector('a.title') as HTMLAnchorElement;
    expect(title.getAttribute('href')).toBe('/item/2027001');
    expect(element.querySelector('.eyebrow').textContent).toBe('Research & Insights');
  });

  it('hides points and discussion for careers posts', () => {
    render({ ...ratingsStory, type: 'job', title: 'Head of Credit Research, S&P Global Ratings' } as Story);
    expect(element.querySelector('.eyebrow').textContent).toBe('Careers');
    expect(element.querySelector('.subtext-laptop').textContent).not.toContain('points');
  });

  it('opens research in a new tab when the setting is on', () => {
    TestBed.inject(SettingsService).settings.openLinkInNewTab = true;
    render(ratingsStory);
    const title = element.querySelector('a.title') as HTMLAnchorElement;
    expect(title.getAttribute('target')).toBe('_blank');
    expect(title.getAttribute('rel')).toBe('noopener');
  });
});
