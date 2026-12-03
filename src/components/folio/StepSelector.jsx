import { cn } from '@/lib/utils';
import { Button } from '../ui/button.jsx';

export function StepSelector({ choices, selectedIndex, onSelect, label, className }) {
  return <div role="group" aria-label={label} className={cn('folio-steps', className)}>
    {choices.map(({ label: choiceLabel }, index) => <Button
      key={choiceLabel}
      type="button"
      variant="outline"
      aria-pressed={selectedIndex === index}
      onClick={() => { if (selectedIndex !== index) onSelect(index); }}
    >{choiceLabel}</Button>)}
  </div>;
}
