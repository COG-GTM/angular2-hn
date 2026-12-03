import { Observable, catchError, map, of, startWith } from 'rxjs';

export interface LoadState<T> {
  data: T | null;
  error: boolean;
}

export const LOADING: LoadState<never> = { data: null, error: false };

/** Emits loading, then the data or an error flag. */
export function loadState<T>(source: Observable<T>): Observable<LoadState<T>> {
  return source.pipe(
    map((data): LoadState<T> => ({ data, error: false })),
    catchError(() => of<LoadState<T>>({ data: null, error: true })),
    startWith<LoadState<T>>(LOADING),
  );
}
