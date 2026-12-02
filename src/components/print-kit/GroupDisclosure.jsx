import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button.jsx';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../ui/collapsible.jsx';
import { Icon } from '../Icon.jsx';

export function GroupDisclosure({ items, renderItem, label = '', initialCount = 4, className }) {
  const [open, setOpen] = useState(false);
  const visible = items.slice(0, initialCount);
  const remaining = items.slice(initialCount);
  const disclosureLabel = label || `其余 ${remaining.length} 项`;
  const countHint = label ? `（另 ${remaining.length} 项）` : '';
  const renderList = (list, offset) => <ul className="parameter-list" role="list">
    {list.map((item, index) => <li key={item.id ?? offset + index}>{renderItem(item, offset + index)}</li>)}
  </ul>;

  return <Collapsible open={open} onOpenChange={setOpen} className={cn('group-disclosure', className)}>
    {visible.length > 0 && renderList(visible, 0)}
    {remaining.length > 0 && <>
      <CollapsibleTrigger asChild>
        <Button type="button" variant="outline" className="group-disclosure-trigger">
          {open ? `收起${disclosureLabel}` : `展开${disclosureLabel}${countHint}`}
          <Icon name="next"/>
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>{renderList(remaining, visible.length)}</CollapsibleContent>
    </>}
  </Collapsible>;
}
