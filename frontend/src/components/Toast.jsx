import { useEffect, useRef } from 'react';
import { toast } from 'sonner';

export default function Toast({ message, type = 'success', onClose }) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!message) return;
    if (type === 'error') toast.error(message);
    else if (type === 'warning') toast.warning(message);
    else toast.success(message);
    //delay pendek supaya parent bisa reset state `toast`
    const t = setTimeout(() => onCloseRef.current?.(), 100);
    return () => clearTimeout(t);
  }, [message, type]);

  return null;
  
}