import { useEffect, type RefObject } from "react";

export function useDragToScroll(
    ref: RefObject<HTMLElement | null>,
    deps: unknown[] = []
) {
    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        let isPointerDown = false;
        let hasDragged = false;
        let startX = 0;
        let scrollLeftStart = 0;

        const isInteractiveOrDraggable = (target: HTMLElement | null): boolean => {
            if (!target) return false;
            return Boolean(
                target.closest(
                    'button, a, input, textarea, select, [role="button"], [draggable="true"], .ant-select, .ant-dropdown'
                )
            );
        };

        const handleMouseDown = (e: MouseEvent) => {
            if (e.button !== 0 || isInteractiveOrDraggable(e.target as HTMLElement)) {
                return;
            }

            isPointerDown = true;
            hasDragged = false;
            startX = e.pageX - el.offsetLeft;
            scrollLeftStart = el.scrollLeft;
        };

        const handleMouseMove = (e: MouseEvent) => {
            if (!isPointerDown) return;

            const x = e.pageX - el.offsetLeft;
            const walk = x - startX;

            if (!hasDragged && Math.abs(walk) > 5) {
                hasDragged = true;
                el.style.cursor = 'grabbing';
                el.style.userSelect = 'none';
            }

            if (hasDragged) {
                e.preventDefault();
                el.scrollLeft = scrollLeftStart - walk;
            }
        };

        const handleMouseUpOrLeave = () => {
            if (!isPointerDown) return;
            isPointerDown = false;
            el.style.cursor = 'grab';
            el.style.removeProperty('user-select');
        };

        const handleClickCapture = (e: MouseEvent) => {
            if (hasDragged) {
                e.stopPropagation();
                e.preventDefault();
                hasDragged = false;
            }
        };

        el.style.cursor = 'grab';
        el.addEventListener('mousedown', handleMouseDown);
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUpOrLeave);
        el.addEventListener('click', handleClickCapture, true);

        return () => {
            el.style.removeProperty('cursor');
            el.style.removeProperty('user-select');
            el.removeEventListener('mousedown', handleMouseDown);
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUpOrLeave);
            el.removeEventListener('click', handleClickCapture, true);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ref, ...deps]);
}
