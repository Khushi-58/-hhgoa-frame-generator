import { useEffect, useRef, useCallback, forwardRef, useImperativeHandle } from 'react';
import { renderFrame, FRAME_SIZE } from '../lib/renderFrame.js';
import { renderCard, CARD_W, CARD_H } from '../lib/renderCard.js';

function PreviewCanvas({ format, img, transform, setTransform, name, stack, onRendered }, forwardedRef) {
  const canvasRef = useRef(null);
  const dragRef = useRef(null);
  useImperativeHandle(forwardedRef, () => canvasRef.current, []);

  const size = format === 'A' ? { w: FRAME_SIZE, h: FRAME_SIZE } : { w: CARD_W, h: CARD_H };

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    if (format === 'A') {
      renderFrame(ctx, { img, ...transform });
      onRendered?.();
    } else {
      const meta = renderCard(ctx, { img, ...transform, name, stack });
      onRendered?.(meta);
    }
  }, [format, img, transform, name, stack, onRendered]);

  useEffect(() => { draw(); }, [draw]);

  // Drag to reposition.
  const onPointerDown = (e) => {
    dragRef.current = {
      startX: e.clientX, startY: e.clientY,
      offsetX: transform.offsetX, offsetY: transform.offsetY,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (!dragRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - dragRef.current.startX) / rect.width;
    const dy = (e.clientY - dragRef.current.startY) / rect.height;
    setTransform((t) => ({
      ...t,
      offsetX: clamp(dragRef.current.offsetX - dx * 2.2, -1, 1),
      offsetY: clamp(dragRef.current.offsetY - dy * 2.2, -1, 1),
    }));
  };
  const onPointerUp = () => { dragRef.current = null; };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <div
        style={{
          width: '100%', maxWidth: format === 'A' ? 340 : 300,
          aspectRatio: `${size.w} / ${size.h}`,
          borderRadius: format === 'A' ? '50%' : 18,
          overflow: 'hidden', touchAction: 'none', cursor: 'grab',
          boxShadow: '0 20px 50px rgba(0,0,0,0.45)', border: '1px solid var(--border)',
          background: '#000',
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
      >
        <canvas
          ref={canvasRef}
          width={size.w}
          height={size.h}
          style={{ width: '100%', height: '100%', display: 'block' }}
        />
      </div>
      <p className="mono" style={{ fontSize: 12, color: 'var(--sand-dim)', margin: 0 }}>
        drag photo to reposition
      </p>
    </div>
  );
}

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

export default forwardRef(PreviewCanvas);
