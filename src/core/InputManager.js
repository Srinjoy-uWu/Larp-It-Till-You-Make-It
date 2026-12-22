/**
 * Centralized keyboard input helper for UI shortcuts (e.g. Escape pause toggle)
 * and clean event forwarding. Phaser scenes still use their own input plugin
 * for 2D movement and interactions.
 */
export class InputManager {
  constructor(eventBus) {
    this.events = eventBus;
    this.keyDownHandler = this.handleKeyDown.bind(this);
    this.attached = false;
  }

  attach() {
    if (this.attached) return;
    window.addEventListener('keydown', this.keyDownHandler);
    this.attached = true;
  }

  detach() {
    if (!this.attached) return;
    window.removeEventListener('keydown', this.keyDownHandler);
    this.attached = false;
  }

  handleKeyDown(event) {
    const targetTag = event.target?.tagName?.toLowerCase();
    const isTyping = targetTag === 'input' || targetTag === 'textarea' || event.target?.isContentEditable;
    if (isTyping) return;

    if (event.key === 'Escape') {
      this.events.emit('input:escape', { event });
    } else if (event.key === 'e' || event.key === 'E') {
      this.events.emit('input:interact', { event });
    }
  }
}
