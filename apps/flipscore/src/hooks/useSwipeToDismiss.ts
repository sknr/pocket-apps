import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  useRef,
  useState,
} from 'react';

interface SwipeToDismissOptions {
  distanceThreshold?: number;
  velocityThreshold?: number;
  minVelocityDistance?: number;
  baseBackdropOpacity?: number;
}

export function useSwipeToDismiss(
  onClose: () => void,
  options: SwipeToDismissOptions = {}
) {
  const {
    distanceThreshold = 90,
    velocityThreshold = 0.45,
    minVelocityDistance = 40,
    baseBackdropOpacity = 0.55,
  } = options;

  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const dragStartYRef = useRef(0);
  const dragStartTimeRef = useRef(0);
  const activePointerIdRef = useRef<number | null>(null);

  function onPointerDown(e: ReactPointerEvent<HTMLElement>) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button, a')) return;
    activePointerIdRef.current = e.pointerId;
    dragStartYRef.current = e.clientY;
    dragStartTimeRef.current = performance.now();
    setHasEntered(true);
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: ReactPointerEvent<HTMLElement>) {
    if (activePointerIdRef.current !== e.pointerId) return;
    const delta = e.clientY - dragStartYRef.current;
    setDragY(Math.max(0, delta));
  }

  function onPointerUp(e: ReactPointerEvent<HTMLElement>) {
    if (activePointerIdRef.current !== e.pointerId) return;
    const delta = Math.max(0, e.clientY - dragStartYRef.current);
    const elapsed = Math.max(1, performance.now() - dragStartTimeRef.current);
    const velocity = delta / elapsed;
    activePointerIdRef.current = null;
    setIsDragging(false);

    if (
      delta >= distanceThreshold ||
      (delta >= minVelocityDistance && velocity >= velocityThreshold)
    ) {
      onClose();
      return;
    }
    setDragY(0);
  }

  function onPointerCancel(e: ReactPointerEvent<HTMLElement>) {
    if (activePointerIdRef.current !== e.pointerId) return;
    activePointerIdRef.current = null;
    setIsDragging(false);
    setDragY(0);
  }

  const useTransform = hasEntered || isDragging || dragY > 0;

  const sheetStyle: CSSProperties | undefined = useTransform
    ? {
        transform: `translateY(${dragY}px)`,
        transition: isDragging
          ? 'none'
          : 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)',
      }
    : undefined;

  const backdropStyle: CSSProperties | undefined =
    dragY > 0
      ? {
          backgroundColor: `rgba(19, 78, 74, ${Math.max(
            0.1,
            baseBackdropOpacity - dragY / 600
          )})`,
        }
      : undefined;

  return {
    dragHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
    },
    sheetStyle,
    sheetAnimationClass: useTransform ? '' : 'animate-sheet-up',
    onSheetAnimationEnd: () => setHasEntered(true),
    backdropStyle,
  };
}
