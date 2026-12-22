/**
 * Reusable dialogue box supporting optional choice buttons.
 */
export class DialogueBox {
  constructor(parent) {
    this.element = document.createElement('div');
    this.element.className = 'dialogue-box is-hidden';
    this.element.innerHTML = `
      <div class="dialogue-speaker" data-speaker></div>
      <p class="dialogue-text" data-text></p>
      <div class="dialogue-actions" data-actions></div>
    `;

    this.speakerEl = this.element.querySelector('[data-speaker]');
    this.textEl = this.element.querySelector('[data-text]');
    this.actionsEl = this.element.querySelector('[data-actions]');
    parent.appendChild(this.element);
  }

  show({ speaker = '', text = '', choices = null, onContinue = null }) {
    this.speakerEl.textContent = speaker;
    this.speakerEl.classList.toggle('is-hidden', !speaker);
    this.textEl.textContent = text;
    this.actionsEl.innerHTML = '';

    if (Array.isArray(choices) && choices.length > 0) {
      for (const choice of choices) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ui-btn ui-btn-sm';
        btn.textContent = choice.label;
        btn.addEventListener('click', () => {
          this.hide();
          choice.onSelect?.();
        });
        this.actionsEl.appendChild(btn);
      }
    } else {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ui-btn ui-btn-sm';
      btn.textContent = 'Continue';
      btn.addEventListener('click', () => {
        this.hide();
        onContinue?.();
      });
      this.actionsEl.appendChild(btn);
    }

    this.element.classList.remove('is-hidden');
  }

  hide() {
    this.element.classList.add('is-hidden');
  }

  destroy() {
    this.element.remove();
  }
}
