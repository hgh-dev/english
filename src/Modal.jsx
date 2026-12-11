import React, {useLayoutEffect, useRef} from 'react';

export default function Modal({open, onDismiss, className, label, children}) {
  const dialog = useRef(null);

  useLayoutEffect(() => {
    const element = dialog.current;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  return <dialog
    ref={dialog}
    className={className}
    aria-label={label}
    onCancel={event => {
      event.preventDefault();
      onDismiss();
    }}
  >
    {children}
  </dialog>;
}
