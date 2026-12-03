import { cn } from '@/lib/utils';
import { Icon } from '../Icon.jsx';

export function ChapterIndex({ chapters, label, className }) {
  return <nav aria-label={label} className={cn('folio-chapters', className)}>
    <ul role="list">
      {chapters.map(({ id, href, title, description, count }) => <li key={id ?? href}>
        <a href={href} className="folio-chapter">
          <span className="folio-chapter-copy">
            <strong>{title}</strong>
            {description && <span>{description}</span>}
          </span>
          <span className="folio-chapter-meta">
            {count != null && <span>{typeof count === 'number' ? `${count} 项参数` : count}</span>}
            <Icon name="next"/>
          </span>
        </a>
      </li>)}
    </ul>
  </nav>;
}
