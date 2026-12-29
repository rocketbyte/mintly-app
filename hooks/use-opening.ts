import { useState } from 'react';

/** How many times something has been opened. As a `key`, it makes a form start again each time. */
export function useOpening(isOpen: boolean): number {
  const [count, setCount] = useState(isOpen ? 1 : 0);
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) setCount(count + 1);
  }
  return count;
}
