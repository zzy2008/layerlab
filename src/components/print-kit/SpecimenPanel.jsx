import { useId } from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader } from '../ui/card.jsx';

export function SpecimenPanel({
  title, description, count, figure, tone = 'process', id, headingLevel = 2, children, className, ...sectionProps
}) {
  const titleId = useId();
  const Heading = `h${headingLevel}`;

  return <section
    {...sectionProps}
    id={id}
    aria-labelledby={titleId}
    tabIndex={-1}
    className={cn('specimen-panel', className)}
    data-tone={tone}
  >
    <Card className="specimen-card">
      <CardHeader className="specimen-heading">
        <div className="specimen-heading-line">
          <Heading id={titleId} className="specimen-title">{title}</Heading>
          {count != null && <span className="specimen-count">{typeof count === 'number' ? `${count} 项参数` : count}</span>}
        </div>
        {description && <p className="specimen-description">{description}</p>}
      </CardHeader>
      {figure && <div className="specimen-drawing">{figure}</div>}
      {children && <CardContent className="specimen-content">{children}</CardContent>}
    </Card>
  </section>;
}
