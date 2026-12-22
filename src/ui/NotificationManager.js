/**
 * Reusable toast notification manager for progression updates,
 * mission alerts, and system feedback.
 */
export class NotificationManager {
  constructor(parent) {
    this.element = document.createElement('div');
    this.element.className = 'notification-stack';
    this.element.setAttribute('aria-live', 'polite');
    parent.appendChild(this.element);
  }

  show(message, { title = '', type = 'info', duration = 3200 } = {}) {
    const toast = document.createElement('div');
    toast.className = `notification-toast is-${type}`;

    if (title) {
      const heading = document.createElement('div');
      heading.className = 'notification-title';
      heading.textContent = title;
      toast.appendChild(heading);
    }

    const body = document.createElement('div');
    body.className = 'notification-body';
    body.textContent = message;
    toast.appendChild(body);

    this.element.appendChild(toast);

    window.setTimeout(() => {
      toast.classList.add('is-leaving');
      window.setTimeout(() => toast.remove(), 260);
    }, duration);
  }

  destroy() {
    this.element.remove();
  }
}
