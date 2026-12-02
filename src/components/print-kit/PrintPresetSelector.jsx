import { cn } from '@/lib/utils';
import { Button } from '../ui/button.jsx';

export function PrintPresetSelector({ choices, selectedIndex, onSelect, label, className }) {
  return <div role="group" aria-label={label} className={cn('print-preset-selector', className)}>
    {choices.map((choice, index) => <Button
      key={choice.label}
      type="button"
      variant="outline"
      aria-pressed={selectedIndex === index}
      onClick={() => { if (selectedIndex !== index) onSelect(index); }}
    >{choice.label}</Button>)}
  </div>;
}
