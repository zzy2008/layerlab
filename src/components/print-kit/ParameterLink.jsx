import { useId } from 'react';
import { cn } from '@/lib/utils';
import { Icon } from '../Icon.jsx';

export function ParameterLink({ href, children, description, className, 'aria-describedby': describedBy, ...anchorProps }) {
  const descriptionId = useId();
  const descriptionRefs = [describedBy, description && descriptionId].filter(Boolean).join(' ') || undefined;

  return <a {...anchorProps} href={href} aria-describedby={descriptionRefs} className={cn('parameter-link', className)}>
    <span className="parameter-link-copy">
      <span className="parameter-link-name">{children}</span>
      {description && <span className="parameter-link-description" id={descriptionId} aria-hidden="true">{description}</span>}
    </span>
    <Icon name="next"/>
  </a>;
}
