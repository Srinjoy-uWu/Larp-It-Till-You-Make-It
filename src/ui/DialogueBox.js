/**
 * Reusable dialogue box supporting optional choice buttons.
 */
export class DialogueBox {
  constructor(parent) {
    this.isOpen = false;
    this.element = document.createElement('div');
    this.element.className = 'dialogue-box is-hidden';
    this.element.innerHTML = `
      <div class="dialogue-header">
        <div class="dialogue-speaker-wrap">
          <div class="dialogue-speaker" data-speaker></div>
          <div class="dialogue-role is-hidden" data-role></div>
        </div>
        <span class="dialogue-page is-hidden" data-page></span>
      </div>
      <p class="dialogue-text" data-text></p>
      <div class="dialogue-actions" data-actions></div>
    `;

    this.speakerEl = this.element.querySelector('[data-speaker]');
    this.roleEl = this.element.querySelector('[data-role]');
    this.pageEl = this.element.querySelector('[data-page]');
    this.textEl = this.element.querySelector('[data-text]');
    this.actionsEl = this.element.querySelector('[data-actions]');
    parent.appendChild(this.element);
  }

  show({ speaker = '', role = '', text = '', pages = null, choices = null, onContinue = null }) {
    this.speakerEl.textContent = speaker;
    this.speakerEl.classList.toggle('is-hidden', !speaker);
    this.roleEl.textContent = role;
    this.roleEl.classList.toggle('is-hidden', !role);

    const queue = Array.isArray(pages) && pages.length > 0 ? pages : [text];
    let index = 0;

    const renderPage = () => {
      const hasMultiple = queue.length > 1;
      const isLast = index >= queue.length - 1;
      this.pageEl.textContent = `${index + 1} / ${queue.length}`;
      this.pageEl.classList.toggle('is-hidden', !hasMultiple);
      this.textEl.textContent = queue[index] ?? '';
      this.actionsEl.innerHTML = '';

      if (!isLast) {
        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'ui-btn ui-btn-sm ui-btn-primary';
        nextBtn.textContent = 'Next ▸';
        nextBtn.addEventListener('click', () => {
          index += 1;
          renderPage();
        });
        this.actionsEl.appendChild(nextBtn);
        return;
      }

      if (Array.isArray(choices) && choices.length > 0) {
        for (const choice of choices) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = choice.primary
            ? 'ui-btn ui-btn-sm ui-btn-primary'
            : choice.danger
              ? 'ui-btn ui-btn-sm ui-btn-danger'
              : 'ui-btn ui-btn-sm';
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
        btn.className = 'ui-btn ui-btn-sm ui-btn-primary';
        btn.textContent = 'Continue';
        btn.addEventListener('click', () => {
          this.hide();
          onContinue?.();
        });
        this.actionsEl.appendChild(btn);
      }
    };

    renderPage();
    this.isOpen = true;
    this.element.classList.remove('is-hidden');
  }

  hide() {
    this.isOpen = false;
    this.element.classList.add('is-hidden');
  }

  destroy() {
    this.element.remove();
  }
}
