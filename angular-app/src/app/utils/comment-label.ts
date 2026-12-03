import { Pipe, PipeTransform } from '@angular/core';

export function commentLabel(count: number): string {
  if (count > 0) return `${count} ${count === 1 ? 'comment' : 'comments'}`;
  return 'discuss';
}

@Pipe({ name: 'commentLabel' })
export class CommentLabelPipe implements PipeTransform {
  transform(count: number): string {
    return commentLabel(count);
  }
}
