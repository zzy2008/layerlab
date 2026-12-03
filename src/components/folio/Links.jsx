import { useId } from 'react';
import { cn } from '@/lib/utils';
import { Icon } from '../Icon.jsx';

export function FolioLink({ href, children, className, ...anchorProps }) {
  return <a {...anchorProps} href={href} className={cn('folio-link', className)}>
    <span>{children}</span><Icon name="next"/>
  </a>;
}

export function ParameterRow({
  href, children, description, className, 'aria-describedby': describedBy, ...anchorProps
}) {
  const id = useId();
  const descriptionRefs = [describedBy, description && id].filter(Boolean).join(' ') || undefined;

  return <a {...anchorProps} href={href} aria-describedby={descriptionRefs} className={cn('folio-parameter', className)}>
    <span className="folio-parameter-copy">
      <span className="folio-parameter-name">{children}</span>
      {description && <span id={id} className="folio-parameter-description" aria-hidden="true">{description}</span>}
    </span>
    <Icon name="next"/>
  </a>;
}
