import { useState } from 'react';
import { ContextMenu } from 'glisse';
import { MoreHorizontal } from 'lucide-react';

// Use one menu for the pointer position and the visible keyboard/touch trigger.
// ContextMenu positions its portaled popup against the actual viewport.
export default function ResultActions({label, items, className = '', children}) {
  const [open, setOpen] = useState(false);
  function showFromButton(event) {
    const button = event.currentTarget;
    button.focus({preventScroll:true});
    // A newly focused trigger may have just scrolled into view; its pending
    // scroll event would otherwise immediately dismiss the floating menu.
    requestAnimationFrame(() => {
      if (button.isConnected) button.dispatchEvent(new MouseEvent('contextmenu', {
        bubbles: true, cancelable: true, button: 0
      }));
    });
  }
  const trigger = <button type="button" className="ra-context-trigger" aria-label={label}
    aria-haspopup="menu" aria-expanded={open} onClick={showFromButton}
    onKeyDown={event => {
      if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
        event.preventDefault();
        showFromButton(event);
      }
    }}><MoreHorizontal size={20} aria-hidden="true"/></button>;
  return <ContextMenu aria-label={label} className={'ra-action-surface ' + className}
    items={items.map(item=>({...item, label:<span className="ra-context-label">{item.label}</span>}))}
    onOpenChange={setOpen}>{children(trigger)}</ContextMenu>;
}
