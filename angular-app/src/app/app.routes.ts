import { Routes } from '@angular/router';
import { FEED_TYPES } from './api/types';
import { Feed } from './features/feeds/feed';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'news/1' },
  ...FEED_TYPES.map((feedType) => ({ path: `${feedType}/:page`, component: Feed, data: { feedType } })),
  { path: 'item/:id', loadComponent: () => import('./features/item/item-details').then((m) => m.ItemDetails) },
  { path: 'user/:id', loadComponent: () => import('./features/user/user').then((m) => m.User) },
];
