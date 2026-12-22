/**
 * Reusable Pause Menu wired to SaveSystem and GameManager.
 */
export class PauseMenu {
  constructor(parent, gameManager, { onNotify } = {}) {
    this.gameManager = gameManager;
    this.onNotify = onNotify;

    this.element = document.createElement('div');
    this.element.className = 'pause-overlay is-hidden';
    this.element.innerHTML = `
      <div class="pause-card">
        <h2>Paused</h2>
        <p class="pause-subtitle">Progress is stored locally in your browser.</p>
        <div class="pause-buttons">
          <button type="button" class="ui-btn ui-btn-primary" data-action="resume">Resume</button>
          <button type="button" class="ui-btn" data-action="save">Save Game</button>
          <button type="button" class="ui-btn" data-action="load">Load Save</button>
          <button type="button" class="ui-btn ui-btn-danger" data-action="reset">Reset Progress</button>
        </div>
      </div>
    `;

    this.element.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-action]');
      if (!btn) return;
      this.handleAction(btn.dataset.action);
    });

    this.unsubscribe = this.gameManager.events.on('game:pauseChanged', ({ isPaused }) => {
      this.element.classList.toggle('is-hidden', !isPaused);
    });

    parent.appendChild(this.element);
  }

  handleAction(action) {
    if (action === 'resume') {
      this.gameManager.setPaused(false);
    } else if (action === 'save') {
      const res = this.gameManager.saveGame();
      this.onNotify?.(
        res.ok ? 'Game saved to LocalStorage.' : `Save failed: ${res.error}`,
        { type: res.ok ? 'success' : 'error', title: 'Save' }
      );
    } else if (action === 'load') {
      const res = this.gameManager.loadGame();
      this.onNotify?.(
        res.ok ? 'Saved game loaded.' : res.error,
        { type: res.ok ? 'success' : 'warning', title: 'Load' }
      );
    } else if (action === 'reset') {
      this.gameManager.resetGame({ clearSave: true });
      this.onNotify?.('Player state and local save reset.', {
        type: 'warning',
        title: 'Reset'
      });
    }
  }

  destroy() {
    this.unsubscribe?.();
    this.element.remove();
  }
}
