/**
 * Mouse, Touch & Keyboard Input Handler for Switch Network (Puzzle G0020).
 * Translates scaled canvas coordinates to logical 1280x720 space and dispatches actions.
 */

export class InputHandler {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {Object} callbacks
   */
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.lastTouchTime = 0;

    this.onMouseMove = this.handleMouseMove.bind(this);
    this.onMouseDown = this.handleMouseDown.bind(this);
    this.onTouchStart = this.handleTouchStart.bind(this);
    this.onTouchMove = this.handleTouchMove.bind(this);
    this.onKeyDown = this.handleKeyDown.bind(this);

    this.canvas.addEventListener('mousemove', this.onMouseMove);
    this.canvas.addEventListener('mousedown', this.onMouseDown);
    this.canvas.addEventListener('touchstart', this.onTouchStart, { passive: false });
    this.canvas.addEventListener('touchmove', this.onTouchMove, { passive: false });
    window.addEventListener('keydown', this.onKeyDown);
  }

  toLogicalCoords(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const w = rect.width || this.canvas.width;
    const h = rect.height || this.canvas.height;
    const scaleX = this.canvas.width / w;
    const scaleY = this.canvas.height / h;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  handleMouseMove(e) {
    if (Date.now() - this.lastTouchTime < 500) return;
    const pos = this.toLogicalCoords(e.clientX, e.clientY);
    this.callbacks.onPointerMove?.(pos.x, pos.y);
  }

  handleMouseDown(e) {
    if (e.button !== 0) return;
    // Prevent synthetic mousedown immediately after touchstart
    if (Date.now() - this.lastTouchTime < 500) return;
    const pos = this.toLogicalCoords(e.clientX, e.clientY);
    this.callbacks.onPointerClick?.(pos.x, pos.y);
  }

  handleTouchStart(e) {
    if (e.touches.length === 0) return;
    e.preventDefault();
    this.lastTouchTime = Date.now();
    const touch = e.touches[0];
    const pos = this.toLogicalCoords(touch.clientX, touch.clientY);
    this.callbacks.onPointerMove?.(pos.x, pos.y);
    this.callbacks.onPointerClick?.(pos.x, pos.y);
  }

  handleTouchMove(e) {
    if (e.touches.length === 0) return;
    e.preventDefault();
    const touch = e.touches[0];
    const pos = this.toLogicalCoords(touch.clientX, touch.clientY);
    this.callbacks.onPointerMove?.(pos.x, pos.y);
  }

  handleKeyDown(e) {
    const key = e.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(key)) {
      e.preventDefault();
    }

    switch (key) {
      case 'ArrowUp':
        this.callbacks.onNavigate?.('up');
        break;
      case 'ArrowDown':
        this.callbacks.onNavigate?.('down');
        break;
      case 'ArrowLeft':
        this.callbacks.onNavigate?.('left');
        break;
      case 'ArrowRight':
        this.callbacks.onNavigate?.('right');
        break;
      case 'Enter':
      case ' ':
        this.callbacks.onActivateSelected?.();
        break;
      case 'h':
      case 'H':
        this.callbacks.onHint?.();
        break;
      case 'r':
      case 'R':
        this.callbacks.onRestart?.();
        break;
      case 'Escape':
        this.callbacks.onTogglePause?.();
        break;
      case 'm':
      case 'M':
        this.callbacks.onToggleMute?.();
        break;
      default:
        break;
    }
  }

  destroy() {
    this.canvas.removeEventListener('mousemove', this.onMouseMove);
    this.canvas.removeEventListener('mousedown', this.onMouseDown);
    this.canvas.removeEventListener('touchstart', this.onTouchStart);
    this.canvas.removeEventListener('touchmove', this.onTouchMove);
    window.removeEventListener('keydown', this.onKeyDown);
  }
}
