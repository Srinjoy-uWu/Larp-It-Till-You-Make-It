/**
 * Reusable interactive mission challenge overlay.
 * Supports non-quiz hands-on challenge formats:
 *   html-builder, css-arrange, code-fix, match-pairs, sequence-order,
 *   circuit-puzzle, terminal-sim, password-audit, cipher-decoder,
 *   vuln-hunter, timing-meter, sprint-mash, reflex-grid, pattern-memory.
 */
export class ChallengeOverlay {
  constructor(parent) {
    this.isOpen = false;
    this.activeCleanup = null;

    this.element = document.createElement('div');
    this.element.className = 'challenge-overlay is-hidden';
    this.element.innerHTML = `
      <div class="challenge-card" role="dialog" aria-modal="true">
        <div class="challenge-header">
          <div>
            <span class="challenge-badge" data-badge>MISSION</span>
            <h2 data-title>Challenge</h2>
          </div>
          <button type="button" class="ui-btn ui-btn-sm" data-close>Close</button>
        </div>
        <div class="challenge-lesson" data-lesson></div>
        <div class="challenge-prompt" data-prompt></div>
        <div class="challenge-body" data-body></div>
        <div class="challenge-feedback is-hidden" data-feedback></div>
        <div class="challenge-footer" data-footer></div>
      </div>
    `;

    this.badgeEl = this.element.querySelector('[data-badge]');
    this.titleEl = this.element.querySelector('[data-title]');
    this.lessonEl = this.element.querySelector('[data-lesson]');
    this.promptEl = this.element.querySelector('[data-prompt]');
    this.bodyEl = this.element.querySelector('[data-body]');
    this.feedbackEl = this.element.querySelector('[data-feedback]');
    this.footerEl = this.element.querySelector('[data-footer]');

    this.element.querySelector('[data-close]').addEventListener('click', () => {
      this.close(false);
    });

    parent.appendChild(this.element);
  }

  open({ mission, domainName = '', domainColor = '#38bdf8', onPass, onFail, onClose }) {
    this.cleanupActive();
    this.onCloseCallback = onClose || null;
    this.isOpen = true;

    this.badgeEl.textContent = `${domainName || mission.domainId} · ${mission.difficulty || 'Mission'}`;
    this.badgeEl.style.color = domainColor;
    this.badgeEl.style.borderColor = domainColor;
    this.titleEl.textContent = mission.title;

    if (mission.lesson) {
      const bulletList = Array.isArray(mission.lesson.bullets)
        ? mission.lesson.bullets
        : [
            ...(mission.lesson.summary ? [mission.lesson.summary] : []),
            ...(Array.isArray(mission.lesson.tips) ? mission.lesson.tips : [])
          ];
      const bullets = bulletList.map((b) => `<li>${formatInlineCode(b)}</li>`).join('');
      this.lessonEl.innerHTML = `<strong>Learn: ${escapeHtml(mission.lesson.title)}</strong><ul>${bullets}</ul>`;
      this.lessonEl.classList.remove('is-hidden');
    } else {
      this.lessonEl.classList.add('is-hidden');
    }

    this.promptEl.textContent = mission.challenge?.prompt || '';
    this.bodyEl.innerHTML = '';
    this.footerEl.innerHTML = '';
    this.setFeedback('', '');

    const complete = (passed, extraMsg = '') => {
      this.cleanupActive();
      if (passed) {
        this.setFeedback(extraMsg || mission.successLine || 'Challenge passed!', 'success');
        this.footerEl.innerHTML = '';
        const claimBtn = document.createElement('button');
        claimBtn.type = 'button';
        claimBtn.className = 'ui-btn ui-btn-primary';
        claimBtn.textContent = 'Claim Rewards ▸';
        claimBtn.addEventListener('click', () => {
          this.hideOnly();
          onPass?.();
        });
        this.footerEl.appendChild(claimBtn);
      } else {
        this.setFeedback(extraMsg || mission.failLine || 'Not quite yet — review the lesson and try again!', 'error');
        onFail?.();
        this.footerEl.innerHTML = '';
        const retryBtn = document.createElement('button');
        retryBtn.type = 'button';
        retryBtn.className = 'ui-btn ui-btn-primary';
        retryBtn.textContent = 'Try Again';
        retryBtn.addEventListener('click', () => {
          this.open({ mission, domainName, domainColor, onPass, onFail, onClose });
        });
        this.footerEl.appendChild(retryBtn);
      }
    };

    const ch = mission.challenge;
    if (ch.type === 'multi-step' && Array.isArray(ch.steps) && ch.steps.length > 0) {
      this.renderMultiStep(ch, complete, { mission, domainName, domainColor, onPass, onFail, onClose });
      this.element.classList.remove('is-hidden');
      return;
    }

    this.dispatchChallenge(ch, complete);
    this.element.classList.remove('is-hidden');
  }

  dispatchChallenge(ch, complete) {
    this.bodyEl.innerHTML = '';
    this.footerEl.innerHTML = '';
    this.promptEl.textContent = ch?.prompt || '';
    switch (ch.type) {
      case 'html-builder':
        this.renderHtmlBuilder(ch, complete);
        break;
      case 'css-arrange':
        this.renderCssArrange(ch, complete);
        break;
      case 'code-fix':
        this.renderCodeFix(ch, complete);
        break;
      case 'match-pairs':
        this.renderMatchPairs(ch, complete);
        break;
      case 'sequence-order':
        this.renderSequenceOrder(ch, complete);
        break;
      case 'circuit-puzzle':
        this.renderCircuitPuzzle(ch, complete);
        break;
      case 'terminal-sim':
        this.renderTerminalSim(ch, complete);
        break;
      case 'password-audit':
        this.renderPasswordAudit(ch, complete);
        break;
      case 'cipher-decoder':
        this.renderCipherDecoder(ch, complete);
        break;
      case 'vuln-hunter':
        this.renderVulnHunter(ch, complete);
        break;
      case 'timing-meter':
        this.renderTimingMeter(ch, complete);
        break;
      case 'sprint-mash':
        this.renderSprintMash(ch, complete);
        break;
      case 'reflex-grid':
        this.renderReflexGrid(ch, complete);
        break;
      case 'pattern-memory':
        this.renderPatternMemory(ch, complete);
        break;
      case 'quiz':
        this.renderQuiz(ch, complete);
        break;
      default:
        this.bodyEl.textContent = `Unsupported challenge type: ${ch.type}`;
    }
  }

  /**
   * Renders a sequential chain of mini-tasks that must ALL be passed
   * to complete a single LARP mission or National event.
   */
  renderMultiStep(ch, finalComplete) {
    const steps = ch.steps;
    let current = 0;

    const runStep = () => {
      this.cleanupActive();
      const step = steps[current];
      this.badgeEl.textContent = `TASK ${current + 1} / ${steps.length}${step.label ? ` · ${step.label}` : ''}`;
      this.setFeedback('', '');

      const stepComplete = (passed, extraMsg = '') => {
        this.cleanupActive();
        if (!passed) {
          this.setFeedback(extraMsg || 'Not quite — retry this mini-task!', 'error');
          this.footerEl.innerHTML = '';
          const retryBtn = document.createElement('button');
          retryBtn.type = 'button';
          retryBtn.className = 'ui-btn ui-btn-primary';
          retryBtn.textContent = 'Retry Mini-Task';
          retryBtn.addEventListener('click', runStep);
          this.footerEl.appendChild(retryBtn);
          return;
        }

        if (current + 1 < steps.length) {
          this.setFeedback(extraMsg || `Mini-task ${current + 1}/${steps.length} cleared!`, 'success');
          this.footerEl.innerHTML = '';
          const nextBtn = document.createElement('button');
          nextBtn.type = 'button';
          nextBtn.className = 'ui-btn ui-btn-primary';
          nextBtn.textContent = `Next Task (${current + 2}/${steps.length}) ▸`;
          nextBtn.addEventListener('click', () => {
            current += 1;
            runStep();
          });
          this.footerEl.appendChild(nextBtn);
        } else {
          finalComplete(true, extraMsg || `All ${steps.length} mini-tasks completed!`);
        }
      };

      this.dispatchChallenge(step, stepComplete);
    };

    runStep();
  }

  /**
   * Clean interactive multiple-choice challenge fallback.
   */
  renderQuiz(ch, complete) {
    const list = document.createElement('div');
    list.className = 'ch-options-list';
    list.style.cssText = 'display:flex;flex-direction:column;gap:8px;margin-top:8px;';

    for (const opt of shuffle([...(ch.options || [])])) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ui-btn';
      btn.style.cssText = 'text-align:left;padding:11px 14px;line-height:1.35;';
      btn.textContent = opt.label;
      btn.addEventListener('click', () => {
        if (opt.correct) {
          complete(true, opt.feedback || 'Correct! Solid engineering judgement.');
        } else {
          complete(false, opt.feedback || 'Not quite — review the lesson brief and try again.');
        }
      });
      list.appendChild(btn);
    }

    this.bodyEl.appendChild(list);
  }

  setFeedback(msg, type) {
    if (!msg) {
      this.feedbackEl.classList.add('is-hidden');
      this.feedbackEl.textContent = '';
      this.feedbackEl.className = 'challenge-feedback is-hidden';
      return;
    }
    this.feedbackEl.textContent = msg;
    this.feedbackEl.className = `challenge-feedback is-${type || 'info'}`;
  }

  cleanupActive() {
    if (typeof this.activeCleanup === 'function') {
      this.activeCleanup();
      this.activeCleanup = null;
    }
  }

  hideOnly() {
    this.cleanupActive();
    this.isOpen = false;
    this.element.classList.add('is-hidden');
  }

  close() {
    const cb = this.onCloseCallback;
    this.onCloseCallback = null;
    this.hideOnly();
    cb?.();
  }

  // ── 1. HTML Builder with Live Preview ──────────────────────────
  renderHtmlBuilder(ch, done) {
    const selections = ch.templateLines.map((l) => l.options[0]);
    const wrap = document.createElement('div');
    wrap.className = 'ch-split';

    const editor = document.createElement('div');
    editor.className = 'ch-code-box';
    const preview = document.createElement('div');
    preview.className = 'ch-html-preview';

    const renderPreview = () => {
      preview.innerHTML = `<div class="ch-preview-label">LIVE PREVIEW</div>`;
      ch.templateLines.forEach((line, idx) => {
        const tag = selections[idx];
        const el = document.createElement('div');
        el.className = `ch-preview-line tag-${tag.replace(/[^a-z0-9]/gi, '').toLowerCase()}`;
        el.textContent = line.after;
        preview.appendChild(el);
      });
    };

    ch.templateLines.forEach((line, idx) => {
      const row = document.createElement('div');
      row.className = 'ch-code-row';
      const select = document.createElement('select');
      select.className = 'ch-select';
      line.options.forEach((opt) => {
        const o = document.createElement('option');
        o.value = opt;
        o.textContent = opt;
        select.appendChild(o);
      });
      select.addEventListener('change', () => {
        selections[idx] = select.value;
        renderPreview();
      });
      row.appendChild(select);
      const rest = document.createElement('span');
      rest.textContent = ` ${line.after} ${line.end}`;
      row.appendChild(rest);
      editor.appendChild(row);
    });

    renderPreview();
    wrap.append(editor, preview);
    this.bodyEl.appendChild(wrap);

    const submit = this.makePrimaryBtn('Check HTML', () => {
      const ok = ch.templateLines.every((line, i) => selections[i] === line.answer);
      done(ok);
    });
    this.footerEl.appendChild(submit);
  }

  // ── 2. CSS Flexbox Live Arrange ────────────────────────────────
  renderCssArrange(ch, done) {
    const active = new Set();
    const wrap = document.createElement('div');
    wrap.className = 'ch-split';

    const controls = document.createElement('div');
    controls.className = 'ch-chip-col';

    const stage = document.createElement('div');
    stage.className = 'ch-css-stage';
    const card = document.createElement('div');
    card.className = 'ch-css-card';
    card.textContent = ch.previewLabel || 'CARD';
    stage.appendChild(card);

    const applyPreview = () => {
      stage.style.display = '';
      stage.style.justifyContent = '';
      stage.style.alignItems = '';
      stage.style.padding = '12px';
      ch.options.forEach((opt, idx) => {
        if (active.has(idx)) {
          stage.style[toCamel(opt.prop)] = opt.value;
        }
      });
    };

    ch.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ch-toggle-chip';
      btn.textContent = `${opt.prop}: ${opt.value};`;
      btn.addEventListener('click', () => {
        if (active.has(idx)) {
          active.delete(idx);
          btn.classList.remove('is-selected');
        } else {
          active.add(idx);
          btn.classList.add('is-selected');
        }
        applyPreview();
      });
      controls.appendChild(btn);
    });

    wrap.append(controls, stage);
    this.bodyEl.appendChild(wrap);

    this.footerEl.appendChild(
      this.makePrimaryBtn('Apply Styles', () => {
        const ok = ch.options.every((opt, idx) => active.has(idx) === Boolean(opt.correct));
        done(ok);
      })
    );
  }

  // ── 3. Code Fix / Logic Completion ─────────────────────────────
  renderCodeFix(ch, done) {
    const chosen = new Map();
    const box = document.createElement('div');
    box.className = 'ch-code-box';

    ch.lines.forEach((line, idx) => {
      const row = document.createElement('div');
      row.className = 'ch-code-row';
      if (!line.editable) {
        row.textContent = line.code;
      } else {
        const select = document.createElement('select');
        select.className = 'ch-select is-wide';
        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.textContent = '-- select correct line --';
        select.appendChild(placeholder);
        line.options.forEach((opt) => {
          const o = document.createElement('option');
          o.value = opt;
          o.textContent = opt;
          select.appendChild(o);
        });
        select.addEventListener('change', () => chosen.set(idx, select.value));
        row.appendChild(select);
      }
      box.appendChild(row);
    });

    this.bodyEl.appendChild(box);
    this.footerEl.appendChild(
      this.makePrimaryBtn('Run Code', () => {
        const ok = ch.lines.every((l, i) => !l.editable || chosen.get(i) === l.answer);
        done(ok);
      })
    );
  }

  // ── 4. Match Pairs (Click-to-Pair) ─────────────────────────────
  renderMatchPairs(ch, done) {
    const grid = document.createElement('div');
    grid.className = 'ch-match-grid';
    const leftCol = document.createElement('div');
    leftCol.className = 'ch-match-col';
    const rightCol = document.createElement('div');
    rightCol.className = 'ch-match-col';

    const shuffledRight = shuffle(ch.pairs.map((p) => p.right));
    let selectedLeft = null;
    const matchedLeft = new Set();
    const matchedRight = new Set();
    let mistakes = 0;

    const leftButtons = new Map();
    const rightButtons = new Map();

    ch.pairs.forEach((pair) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ch-match-item';
      btn.textContent = pair.left;
      btn.addEventListener('click', () => {
        if (matchedLeft.has(pair.left)) return;
        leftButtons.forEach((b) => b.classList.remove('is-selected'));
        selectedLeft = pair.left;
        btn.classList.add('is-selected');
      });
      leftButtons.set(pair.left, btn);
      leftCol.appendChild(btn);
    });

    shuffledRight.forEach((rightText) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ch-match-item';
      btn.textContent = rightText;
      btn.addEventListener('click', () => {
        if (!selectedLeft || matchedRight.has(rightText)) return;
        const expected = ch.pairs.find((p) => p.left === selectedLeft)?.right;
        if (expected === rightText) {
          matchedLeft.add(selectedLeft);
          matchedRight.add(rightText);
          leftButtons.get(selectedLeft)?.classList.remove('is-selected');
          leftButtons.get(selectedLeft)?.classList.add('is-matched');
          btn.classList.add('is-matched');
          selectedLeft = null;
          if (matchedLeft.size === ch.pairs.length) {
            done(true, mistakes === 0 ? 'Perfect match on the first pass!' : `All matched! (${mistakes} retries along the way)`);
          }
        } else {
          mistakes += 1;
          btn.classList.add('is-wrong');
          window.setTimeout(() => btn.classList.remove('is-wrong'), 350);
          this.setFeedback('Not that pair — try another connection!', 'error');
        }
      });
      rightButtons.set(rightText, btn);
      rightCol.appendChild(btn);
    });

    grid.append(leftCol, rightCol);
    this.bodyEl.appendChild(grid);
  }

  // ── 5. Sequence Order (Git / Workout / Workflow) ───────────────
  renderSequenceOrder(ch, done) {
    const picked = [];
    const pool = shuffle([...ch.steps]);

    const selectedBox = document.createElement('div');
    selectedBox.className = 'ch-seq-selected';
    const poolBox = document.createElement('div');
    poolBox.className = 'ch-seq-pool';

    const render = () => {
      selectedBox.innerHTML = picked.length
        ? picked.map((s, i) => `<span class="ch-seq-pill">${i + 1}. ${escapeHtml(s)}</span>`).join('')
        : '<span class="ch-muted">Click steps below in order...</span>';
      poolBox.innerHTML = '';
      pool.forEach((step) => {
        const used = picked.includes(step);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `ch-toggle-chip ${used ? 'is-matched' : ''}`;
        btn.disabled = used;
        btn.textContent = step;
        btn.addEventListener('click', () => {
          picked.push(step);
          render();
        });
        poolBox.appendChild(btn);
      });
    };

    render();
    this.bodyEl.append(selectedBox, poolBox);

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'ui-btn ui-btn-sm';
    resetBtn.textContent = 'Clear';
    resetBtn.addEventListener('click', () => {
      picked.length = 0;
      render();
    });

    const submitBtn = this.makePrimaryBtn('Verify Order', () => {
      const ok = picked.length === ch.steps.length && ch.steps.every((s, i) => picked[i] === s);
      done(ok);
    });
    this.footerEl.append(resetBtn, submitBtn);
  }

  // ── 6. Interactive Circuit Puzzle (SVG Breadboard) ─────────────
  renderCircuitPuzzle(ch, done) {
    const slots = ch.slots.map(() => null);
    let selectedPart = null;
    let powerOn = false;

    const board = document.createElement('div');
    board.className = 'ch-circuit-board';
    const rail = document.createElement('div');
    rail.className = 'ch-circuit-rail';
    const partsRow = document.createElement('div');
    partsRow.className = 'ch-parts-row';

    const render = () => {
      const isValid = ch.slots.every((s, i) => slots[i] === s.answer);
      const ledLit = powerOn && isValid;

      rail.innerHTML = '';
      const bat = document.createElement('div');
      bat.className = 'ch-node is-battery';
      bat.textContent = '5V +';
      rail.appendChild(bat);

      ch.slots.forEach((slotDef, idx) => {
        const wire = document.createElement('div');
        wire.className = `ch-wire ${ledLit ? 'is-live' : ''}`;
        rail.appendChild(wire);

        const slotEl = document.createElement('button');
        slotEl.type = 'button';
        slotEl.className = `ch-slot ${slots[idx] ? 'is-filled' : ''} ${ledLit && slotDef.answer === 'LED' ? 'is-lit' : ''}`;
        slotEl.innerHTML = `<small>${escapeHtml(slotDef.label)}</small><strong>${escapeHtml(slots[idx] || '[empty]')}</strong>`;
        slotEl.addEventListener('click', () => {
          if (selectedPart) {
            // Remove part from any other slot first
            for (let j = 0; j < slots.length; j += 1) {
              if (slots[j] === selectedPart) slots[j] = null;
            }
            slots[idx] = selectedPart;
            selectedPart = null;
            powerOn = false;
            render();
          } else if (slots[idx]) {
            slots[idx] = null;
            powerOn = false;
            render();
          }
        });
        rail.appendChild(slotEl);
      });

      const wireEnd = document.createElement('div');
      wireEnd.className = `ch-wire ${ledLit ? 'is-live' : ''}`;
      rail.appendChild(wireEnd);

      const gnd = document.createElement('div');
      gnd.className = 'ch-node is-gnd';
      gnd.textContent = 'GND -';
      rail.appendChild(gnd);

      partsRow.innerHTML = '';
      ch.parts.forEach((part) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `ch-toggle-chip ${selectedPart === part ? 'is-selected' : ''} ${slots.includes(part) ? 'is-used' : ''}`;
        btn.textContent = part;
        btn.addEventListener('click', () => {
          selectedPart = part;
          render();
        });
        partsRow.appendChild(btn);
      });
    };

    board.append(rail, partsRow);
    const hint = document.createElement('p');
    hint.className = 'ch-hint';
    hint.textContent = 'Tip: Select a component chip below, click a board slot to wire it, then press Test Power.';
    this.bodyEl.append(board, hint);

    this.footerEl.appendChild(
      this.makePrimaryBtn('Test Power ⚡', () => {
        powerOn = true;
        render();
        const isValid = ch.slots.every((s, i) => slots[i] === s.answer);
        if (isValid) {
          this.setFeedback('LED glowing bright! Safe current-limited loop confirmed.', 'success');
          window.setTimeout(() => done(true), 550);
        } else {
          done(false);
        }
      })
    );

    render();
  }

  // ── 7. Virtual Sandbox Linux Terminal ──────────────────────────
  renderTerminalSim(ch, done) {
    const term = document.createElement('div');
    term.className = 'ch-terminal';
    const out = document.createElement('pre');
    out.className = 'ch-terminal-out';
    out.textContent = 'student@cyber-sandbox:~$ # Simulated safe terminal. Try: ls, pwd, cat <file>, help\n';

    const form = document.createElement('form');
    form.className = 'ch-terminal-form';
    form.innerHTML = `<span class="ch-terminal-prompt">$</span>`;
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'ch-terminal-input';
    input.placeholder = 'type command (e.g. ls)';
    input.autocomplete = 'off';
    form.appendChild(input);

    const runCmd = (raw) => {
      const cmd = raw.trim();
      if (!cmd) return;
      out.textContent += `\nstudent@cyber-sandbox:~$ ${cmd}\n`;
      if (cmd === 'help') {
        out.textContent += 'Available commands: ls, pwd, whoami, cat <filename>, clear\n';
      } else if (cmd === 'pwd') {
        out.textContent += '/home/student/sandbox\n';
      } else if (cmd === 'whoami') {
        out.textContent += 'student-whitehat\n';
      } else if (cmd === 'ls' || cmd === 'ls -la') {
        out.textContent += `${Object.keys(ch.files).join('   ')}\n`;
      } else if (cmd === 'clear') {
        out.textContent = '';
      } else if (cmd.startsWith('cat ')) {
        const fname = cmd.slice(4).trim();
        if (ch.files[fname]) {
          out.textContent += `${ch.files[fname]}\n`;
          if (ch.files[fname].includes(ch.goalContains)) {
            done(true, `Flag found: ${ch.goalContains}`);
          }
        } else {
          out.textContent += `cat: ${fname}: No such file\n`;
        }
      } else {
        out.textContent += `bash: ${cmd.split(' ')[0]}: command not found (try 'help')\n`;
      }
      out.scrollTop = out.scrollHeight;
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = input.value;
      input.value = '';
      runCmd(val);
    });

    term.append(out, form);
    this.bodyEl.appendChild(term);
    window.setTimeout(() => input.focus(), 60);
  }

  // ── 8. Password Strength Auditor ───────────────────────────────
  renderPasswordAudit(ch, done) {
    const wrap = document.createElement('div');
    wrap.className = 'ch-password-lab';

    const bad = document.createElement('div');
    bad.className = 'ch-weak-box';
    bad.innerHTML = `Weak example on campus: <code>${escapeHtml(ch.weakExample || '123456')}</code> (cracked in &lt; 1 sec)`;

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'ch-text-input';
    input.placeholder = 'Forge a strong fictional password...';

    const list = document.createElement('ul');
    list.className = 'ch-criteria';

    const checks = [
      { label: 'At least 12 characters', test: (v) => v.length >= 12 },
      { label: 'Contains uppercase letter (A-Z)', test: (v) => /[A-Z]/.test(v) },
      { label: 'Contains lowercase letter (a-z)', test: (v) => /[a-z]/.test(v) },
      { label: 'Contains a number (0-9)', test: (v) => /\d/.test(v) },
      { label: 'Contains a symbol (!@#$%...)', test: (v) => /[^A-Za-z0-9]/.test(v) }
    ];

    const render = () => {
      const val = input.value;
      list.innerHTML = checks
        .map((c) => `<li class="${c.test(val) ? 'is-ok' : ''}">${c.test(val) ? '✓' : '○'} ${c.label}</li>`)
        .join('');
    };
    input.addEventListener('input', render);
    render();

    wrap.append(bad, input, list);
    this.bodyEl.appendChild(wrap);
    this.footerEl.appendChild(
      this.makePrimaryBtn('Audit Password', () => {
        const ok = checks.every((c) => c.test(input.value));
        done(ok);
      })
    );
  }

  // ── 9. Caesar Cipher Decoder ───────────────────────────────────
  renderCipherDecoder(ch, done) {
    const wrap = document.createElement('div');
    wrap.className = 'ch-cipher-box';

    const cipherEl = document.createElement('div');
    cipherEl.className = 'ch-cipher-line';
    cipherEl.innerHTML = `<small>ENCRYPTED:</small> <code>${escapeHtml(ch.ciphertext)}</code>`;

    const decodedEl = document.createElement('div');
    decodedEl.className = 'ch-cipher-line is-decoded';

    const sliderWrap = document.createElement('label');
    sliderWrap.className = 'ch-slider-row';
    sliderWrap.innerHTML = `<span>Shift key: <strong data-shift>0</strong></span>`;
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '10';
    slider.value = '0';
    sliderWrap.appendChild(slider);

    const decode = (text, shift) =>
      text.replace(/[A-Z]/g, (c) => {
        const code = ((c.charCodeAt(0) - 65 - shift) % 26 + 26) % 26;
        return String.fromCharCode(65 + code);
      });

    const update = () => {
      const shift = Number(slider.value);
      sliderWrap.querySelector('[data-shift]').textContent = String(shift);
      decodedEl.innerHTML = `<small>DECODED:</small> <code>${escapeHtml(decode(ch.ciphertext, shift))}</code>`;
    };
    slider.addEventListener('input', update);
    update();

    wrap.append(cipherEl, sliderWrap, decodedEl);
    this.bodyEl.appendChild(wrap);
    this.footerEl.appendChild(
      this.makePrimaryBtn('Submit Plaintext', () => {
        done(decode(ch.ciphertext, Number(slider.value)) === ch.plaintext);
      })
    );
  }

  // ── 10. Safe Mock Vulnerability Hunter ─────────────────────────
  renderVulnHunter(ch, done) {
    const selected = new Set();
    const list = document.createElement('div');
    list.className = 'ch-vuln-list';

    ch.items.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ch-vuln-item';
      btn.textContent = item.label;
      btn.addEventListener('click', () => {
        if (selected.has(item.id)) {
          selected.delete(item.id);
          btn.classList.remove('is-selected');
        } else {
          selected.add(item.id);
          btn.classList.add('is-selected');
        }
      });
      list.appendChild(btn);
    });

    this.bodyEl.appendChild(list);
    this.footerEl.appendChild(
      this.makePrimaryBtn('Submit Audit Report', () => {
        const expected = ch.items.filter((i) => i.vuln).map((i) => i.id);
        const ok = expected.length === selected.size && expected.every((id) => selected.has(id));
        done(ok);
      })
    );
  }

  // ── 11. Timing Meter Mini-Game (Gym / Football / Basketball) ──
  renderTimingMeter(ch, done) {
    const targetHits = ch.targetHits || 4;
    const speed = ch.speed || 1;
    const zoneWidth = ch.zoneWidth || 24;
    let hits = 0;
    let misses = 0;
    let pos = 0;
    let dir = 1;
    let zoneStart = 38;
    let rafId = 0;
    let stopped = false;

    const wrap = document.createElement('div');
    wrap.className = 'ch-game-box';
    const score = document.createElement('div');
    score.className = 'ch-game-score';
    const track = document.createElement('div');
    track.className = 'ch-meter-track';
    const zone = document.createElement('div');
    zone.className = 'ch-meter-zone';
    const needle = document.createElement('div');
    needle.className = 'ch-meter-needle';
    track.append(zone, needle);

    const actionBtn = document.createElement('button');
    actionBtn.type = 'button';
    actionBtn.className = 'ui-btn ui-btn-primary ch-big-btn';
    actionBtn.textContent = ch.actionLabel || 'HIT!';

    const updateScore = () => {
      score.textContent = `Hits: ${hits} / ${targetHits}  ·  Misses: ${misses} / 3`;
      zone.style.left = `${zoneStart}%`;
      zone.style.width = `${zoneWidth}%`;
    };

    const triggerHit = () => {
      if (stopped) return;
      if (pos >= zoneStart && pos <= zoneStart + zoneWidth) {
        hits += 1;
        this.setFeedback(`Clean hit! (${hits}/${targetHits})`, 'success');
        zoneStart = 18 + Math.random() * (64 - zoneWidth);
        if (hits >= targetHits) {
          stopped = true;
          done(true);
        }
      } else {
        misses += 1;
        this.setFeedback('Missed the sweet spot — breathe and watch the bar!', 'error');
        if (misses >= 3) {
          stopped = true;
          done(false);
        }
      }
      updateScore();
    };

    const onKey = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        triggerHit();
      }
    };
    window.addEventListener('keydown', onKey);
    actionBtn.addEventListener('click', triggerHit);

    const tick = () => {
      if (stopped) return;
      pos += dir * speed * 1.45;
      if (pos >= 98) {
        pos = 98;
        dir = -1;
      } else if (pos <= 0) {
        pos = 0;
        dir = 1;
      }
      needle.style.left = `${pos}%`;
      rafId = requestAnimationFrame(tick);
    };

    updateScore();
    wrap.append(score, track, actionBtn);
    this.bodyEl.appendChild(wrap);
    rafId = requestAnimationFrame(tick);

    this.activeCleanup = () => {
      stopped = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKey);
    };
  }

  // ── 12. Sprint Mash Mini-Game (100m Running) ───────────────────
  renderSprintMash(ch, done) {
    const goal = ch.goalTaps || 20;
    let taps = 0;
    let remaining = ch.seconds || 9;
    let stopped = false;

    const wrap = document.createElement('div');
    wrap.className = 'ch-game-box';
    const score = document.createElement('div');
    score.className = 'ch-game-score';
    const lane = document.createElement('div');
    lane.className = 'ch-sprint-lane';
    const runner = document.createElement('div');
    runner.className = 'ch-runner';
    runner.textContent = 'RUN';
    lane.appendChild(runner);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ui-btn ui-btn-primary ch-big-btn';
    btn.textContent = 'RUN! (SPACE)';

    const render = () => {
      const pct = Math.min(100, (taps / goal) * 100);
      score.textContent = `Distance: ${Math.round(pct)}m / 100m  ·  Time: ${remaining.toFixed(1)}s`;
      runner.style.left = `${Math.min(86, pct * 0.86)}%`;
    };

    const stride = () => {
      if (stopped) return;
      taps += 1;
      render();
      if (taps >= goal) {
        stopped = true;
        done(true, `Finished 100m with ${remaining.toFixed(1)}s to spare!`);
      }
    };

    const onKey = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        stride();
      }
    };
    window.addEventListener('keydown', onKey);
    btn.addEventListener('click', stride);

    const timer = window.setInterval(() => {
      if (stopped) return;
      remaining -= 0.1;
      if (remaining <= 0) {
        remaining = 0;
        stopped = true;
        render();
        done(false);
        return;
      }
      render();
    }, 100);

    render();
    wrap.append(score, lane, btn);
    this.bodyEl.appendChild(wrap);

    this.activeCleanup = () => {
      stopped = true;
      window.clearInterval(timer);
      window.removeEventListener('keydown', onKey);
    };
  }

  // ── 13. Reflex Grid Mini-Game ──────────────────────────────────
  renderReflexGrid(ch, done) {
    const goal = ch.targetHits || 8;
    let hits = 0;
    let activeIdx = -1;
    let remaining = ch.seconds || 12;
    let stopped = false;

    const wrap = document.createElement('div');
    wrap.className = 'ch-game-box';
    const score = document.createElement('div');
    score.className = 'ch-game-score';
    const grid = document.createElement('div');
    grid.className = 'ch-reflex-grid';
    const tiles = [];

    const pickNext = () => {
      let next = Math.floor(Math.random() * 9);
      if (next === activeIdx) next = (next + 1) % 9;
      activeIdx = next;
      tiles.forEach((t, i) => t.classList.toggle('is-hot', i === activeIdx));
    };

    for (let i = 0; i < 9; i += 1) {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'ch-reflex-tile';
      tile.addEventListener('click', () => {
        if (stopped || i !== activeIdx) return;
        hits += 1;
        score.textContent = `Hits: ${hits} / ${goal}  ·  Time: ${remaining.toFixed(1)}s`;
        if (hits >= goal) {
          stopped = true;
          done(true);
        } else {
          pickNext();
        }
      });
      tiles.push(tile);
      grid.appendChild(tile);
    }

    const timer = window.setInterval(() => {
      if (stopped) return;
      remaining -= 0.1;
      if (remaining <= 0) {
        remaining = 0;
        stopped = true;
        score.textContent = `Hits: ${hits} / ${goal}  ·  Time: 0.0s`;
        done(false);
        return;
      }
      score.textContent = `Hits: ${hits} / ${goal}  ·  Time: ${remaining.toFixed(1)}s`;
    }, 100);

    pickNext();
    score.textContent = `Hits: 0 / ${goal}  ·  Time: ${remaining.toFixed(1)}s`;
    wrap.append(score, grid);
    this.bodyEl.appendChild(wrap);

    this.activeCleanup = () => {
      stopped = true;
      window.clearInterval(timer);
    };
  }

  // ── 14. Pattern Memory Mini-Game (Coordination) ────────────────
  renderPatternMemory(ch, done) {
    const rounds = ch.rounds || [3, 4];
    let roundIdx = 0;
    let sequence = [];
    let playerIdx = 0;
    let accepting = false;
    let alive = true;

    const colors = [
      { label: 'North', color: '#38bdf8' },
      { label: 'East', color: '#fb923c' },
      { label: 'South', color: '#4ade80' },
      { label: 'West', color: '#a78bfa' }
    ];

    const wrap = document.createElement('div');
    wrap.className = 'ch-game-box';
    const status = document.createElement('div');
    status.className = 'ch-game-score';
    const grid = document.createElement('div');
    grid.className = 'ch-pattern-grid';
    const pads = [];

    const flash = (idx) => {
      pads[idx]?.classList.add('is-flash');
      window.setTimeout(() => pads[idx]?.classList.remove('is-flash'), 340);
    };

    const playRound = () => {
      accepting = false;
      playerIdx = 0;
      const len = rounds[roundIdx];
      sequence = Array.from({ length: len }, () => Math.floor(Math.random() * 4));
      status.textContent = `Round ${roundIdx + 1}/${rounds.length}: Watch carefully...`;

      sequence.forEach((padIdx, step) => {
        window.setTimeout(() => {
          if (!alive) return;
          flash(padIdx);
          if (step === sequence.length - 1) {
            window.setTimeout(() => {
              if (!alive) return;
              accepting = true;
              status.textContent = `Round ${roundIdx + 1}/${rounds.length}: Repeat the pattern!`;
            }, 420);
          }
        }, 520 * (step + 1));
      });
    };

    colors.forEach((c, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ch-pattern-pad';
      btn.style.setProperty('--pad-color', c.color);
      btn.textContent = c.label;
      btn.addEventListener('click', () => {
        if (!accepting || !alive) return;
        flash(idx);
        if (idx === sequence[playerIdx]) {
          playerIdx += 1;
          if (playerIdx >= sequence.length) {
            roundIdx += 1;
            if (roundIdx >= rounds.length) {
              alive = false;
              done(true);
            } else {
              playRound();
            }
          }
        } else {
          alive = false;
          done(false);
        }
      });
      pads.push(btn);
      grid.appendChild(btn);
    });

    wrap.append(status, grid);
    this.bodyEl.appendChild(wrap);
    playRound();

    this.activeCleanup = () => {
      alive = false;
    };
  }

  makePrimaryBtn(label, onClick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ui-btn ui-btn-primary';
    btn.textContent = label;
    btn.addEventListener('click', onClick);
    return btn;
  }
}

function shuffle(arr) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function toCamel(prop) {
  return prop.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatInlineCode(str) {
  return escapeHtml(str).replace(/`([^`]+)`/g, '<code class="ch-inline-code">$1</code>');
}
