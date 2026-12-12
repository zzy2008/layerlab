import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Icon } from '../Icon.jsx';
import { Button } from '../ui/button.jsx';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../ui/collapsible.jsx';

export function FoldoutIndex({ items, renderItem, heading, label, initialCount = 4, className, initialOpen = false, onOpenChange }) {
  const [open, setOpen] = useState(initialOpen);
  const featured = items.slice(0, initialCount);
  const remaining = items.slice(initialCount);
  const title = label || `其余 ${remaining.length} 项`;
  const countHint = label && !open ? `（另 ${remaining.length} 项）` : '';
  const renderList = (rows, offset) => <ul className="folio-parameter-list" role="list">
    {rows.map((item, index) => <li key={item.id ?? offset + index}>{renderItem(item, offset + index)}</li>)}
  </ul>;

  const trigger = remaining.length > 0 && <CollapsibleTrigger asChild>
    <Button type="button" variant="ghost" className="folio-foldout-trigger">
      <span className="folio-foldout-label">{open ? '收起' : '展开'}{title}{countHint}</span>
      {heading && <span className="folio-foldout-compact" aria-hidden="true">{open ? '−' : '+'}{remaining.length}</span>}
      <Icon name="next"/>
    </Button>
  </CollapsibleTrigger>;

  return <Collapsible open={open} onOpenChange={value => {
    setOpen(value);
    onOpenChange?.(value);
  }} className={cn('folio-foldout', className)}>
    {heading && <div className="folio-foldout-heading">{heading}{trigger}</div>}
    {featured.length > 0 && renderList(featured, 0)}
    {!heading && trigger}
    {remaining.length > 0 && <CollapsibleContent className="folio-foldout-content" inert={!open}>
      {renderList(remaining, featured.length)}
    </CollapsibleContent>}
  </Collapsible>;
}
