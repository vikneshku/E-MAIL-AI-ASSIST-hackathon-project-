// Thread Detail Component: Conversation stream, explainability strip, evolving timeline scrubber, and AI reply composer

import { stateManager } from '../services/stateManager.js';
import { aiEngine } from '../services/aiEngine.js';
import { openSendModal } from './SendConfirmationModal.js';

export function renderThreadDetail(container) {
  const state = stateManager;
  const thread = state.getSelectedThread();

  if (!thread) {
    container.innerHTML = `
      <div style="padding: 60px 20px; text-align: center; color: var(--text-muted);">
        <h3>No thread selected</h3>
      </div>
    `;
    return;
  }

  const priorityBadge = thread.priority === 'HIGH' ? 'badge-high' : (thread.priority === 'MEDIUM' ? 'badge-medium' : 'badge-low');
  const confidencePct = Math.round((thread.confidence || 0.95) * 100);

  container.innerHTML = `
    <div class="thread-view-container">
      
      <!-- Thread Header -->
      <div class="thread-header">
        <div class="thread-title-row">
          <div>
            <h1 class="thread-main-subject">${thread.subject}</h1>
            <div class="thread-header-meta" style="margin-top: 6px;">
              <span class="badge ${priorityBadge}">${thread.priority} PRIORITY</span>
              <span class="tone-profile-chip">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                Tone Mirror: ${thread.toneProfile || 'Professional'}
              </span>
              <span style="font-size: 12px; color: var(--text-muted);">
                Participants: ${thread.participants.join(', ')}
              </span>
            </div>
          </div>

          <div style="display: flex; gap: 8px;">
            <button id="btn-reanalyze" class="btn btn-secondary btn-sm ${state.isAnalyzing ? 'shimmering' : ''}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
              <span>${state.isAnalyzing ? 'Analyzing AI...' : 'Re-analyze Thread'}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Evolving Thread Timeline Scrubber (§15) -->
      ${thread.isEvolving ? `
        <div class="timeline-scrubber-card">
          <div class="timeline-header">
            <div class="timeline-title">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              <span>The Evolving Thread — Live AI Diff Scrubber (Hackathon Demo §15)</span>
            </div>
            <span class="brand-badge">Interactive Timeline</span>
          </div>

          <div class="timeline-steps-track">
            ${thread.evolutionSteps.map(step => `
              <button class="timeline-step-btn ${thread.currentStep === step.step ? 'active' : ''}" data-step="${step.step}">
                <span class="step-num">STAGE 0${step.step}</span>
                <span class="step-name">${step.stepLabel}</span>
              </button>
            `).join('')}
          </div>

          ${(() => {
            const currentStepData = thread.evolutionSteps[thread.currentStep - 1] || thread.evolutionSteps[0];
            return `
              <div class="timeline-diff-banner">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
                <span><strong>AI Diff Detection:</strong> ${currentStepData.diffNotes}</span>
              </div>
            `;
          })()}
        </div>
      ` : ''}

      <!-- Conflict Radar Banner (§5.4) -->
      ${(thread.hasConflict || (thread.conflicts && thread.conflicts.length > 0)) ? `
        <div class="conflict-radar-banner">
          <div class="conflict-icon-box">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
          </div>
          <div class="conflict-content">
            <div class="conflict-title">Conflict Radar Alert: Contradictory Requirements Detected</div>
            <div class="conflict-desc">
              ${thread.conflicts && thread.conflicts[0] ? thread.conflicts[0].description : 'Contradicting timelines between senders.'}
            </div>
            <div style="margin-top: 6px;">
              <button id="btn-resolve-conflict" class="btn btn-primary btn-sm">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z"></path></svg>
                <span>Draft Clarification Reply</span>
              </button>
            </div>
          </div>
        </div>
      ` : ''}

      <!-- Confidence Gating Banner (§5.7) -->
      ${(thread.needsConfirmation || thread.confidence < 0.8) ? `
        <div class="confidence-gating-banner">
          <div class="gating-text">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
            <span><strong>Confidence Gating:</strong> Low-confidence extraction (${confidencePct}%). Requires human verification before committing to task backlog.</span>
          </div>
          <div style="display: flex; gap: 8px;">
            <button id="btn-approve-gated" class="btn btn-primary btn-sm">Approve Tasks</button>
            <button id="btn-discard-gated" class="btn btn-secondary btn-sm">Discard</button>
          </div>
        </div>
      ` : ''}

      <!-- AI Insights: Summary & Tasks Grid (§10) -->
      <div class="ai-insights-container">
        
        <!-- Summary Card -->
        <div class="glass-card ai-summary-card">
          <div class="card-title-row">
            <div class="section-heading">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
              <span>AI Thread Summary</span>
            </div>
            <div class="confidence-indicator">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
              <span>${confidencePct}% Confidence</span>
            </div>
          </div>
          <div class="summary-text">${thread.summary || 'Summary unavailable.'}</div>
        </div>

        <!-- Actionable Tasks Panel (§13 & §14) -->
        <div class="glass-card tasks-panel">
          <div class="card-title-row">
            <div class="section-heading">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 11 12 14 22 4"></polyline><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>
              <span>Actionable Tasks (${thread.tasks ? thread.tasks.length : 0})</span>
            </div>
            <span style="font-size: 11px; color: var(--text-muted);">Hover to locate source</span>
          </div>

          ${(!thread.tasks || thread.tasks.length === 0) ? `
            <div style="color: var(--text-muted); font-size: 12px; padding: 8px 0;">No actionable tasks identified in this conversation.</div>
          ` : thread.tasks.map(task => {
            const isDone = task.status === 'COMPLETED';
            return `
              <div class="task-item ${isDone ? 'completed' : ''}" data-task-id="${task.id}" data-span="${task.sourceSpan || ''}">
                <input type="checkbox" class="task-checkbox" ${isDone ? 'checked' : ''} />
                <div class="task-body">
                  <div class="task-title">${task.title}</div>
                  <div class="task-meta-row">
                    ${task.deadline ? `
                      <span class="task-deadline">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                        ${task.deadline}
                      </span>
                    ` : ''}
                    <span class="task-explain-link" title="Click to highlight exact sentence in email body">Highlight Source ↗</span>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Full Email Conversation Stream -->
      <div class="conversation-stream">
        <div class="section-heading" style="margin-bottom: -4px;">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
          <span>Conversation History (${thread.messages.length} messages)</span>
        </div>

        ${thread.messages.map(msg => {
          const isFromUser = msg.sender === 'You';
          return `
            <div class="message-card ${isFromUser ? 'from-user' : ''}" id="${msg.id}">
              <div class="message-header">
                <div class="message-author">
                  <img class="avatar" src="${isFromUser ? 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80' : (thread.senderAvatar || '')}" alt="${msg.sender}" />
                  <div>
                    <span class="sender-name">${msg.sender}</span>
                    <span style="font-size: 11px; color: var(--text-muted); margin-left: 6px;">&lt;${msg.senderEmail}&gt;</span>
                  </div>
                </div>
                <span class="time-stamp">${msg.timestamp}</span>
              </div>

              <div class="message-body">${formatMessageBody(msg.body, msg.spans || [], state.activeHighlightSpan)}</div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- AI Suggested Reply Composer (§17 & §19) -->
      <div class="reply-composer-card">
        <div class="composer-header">
          <div class="section-heading" style="color: #E9D5FF;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
            <span>AI Suggested Reply (Tone-Matched to Sender)</span>
          </div>

          <div class="tone-selector-strip">
            <span style="font-size: 11px; color: var(--text-muted); margin-right: 4px;">Tone:</span>
            <button class="tone-btn active" data-tone="Formal & Direct">Formal</button>
            <button class="tone-btn" data-tone="Casual & Collaborative">Casual</button>
            <button class="tone-btn" data-tone="Concise & Action-Oriented">Concise</button>
            <button class="tone-btn" data-tone="Firm & Polite">Firm</button>
          </div>
        </div>

        <textarea id="reply-draft-input" class="reply-textarea" placeholder="AI context-aware draft will appear here...">${thread.suggestedReply || ''}</textarea>

        <div class="composer-footer">
          <div class="safety-notice">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
            <span>Safety Gate: Review response before sending. AI never auto-sends.</span>
          </div>

          <div style="display: flex; gap: 8px;">
            <button id="btn-regenerate-draft" class="btn btn-secondary btn-sm">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path></svg>
              <span>Regenerate</span>
            </button>

            <button id="btn-send-reply" class="btn btn-primary btn-sm">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
              <span>Send via Gmail</span>
            </button>
          </div>
        </div>
      </div>

    </div>
  `;

  // Attach event listeners:

  // 1. Evolving thread step scrubber (§15)
  container.querySelectorAll('.timeline-step-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const step = parseInt(btn.dataset.step, 10);
      stateManager.setEvolvingStep(thread.id, step);
    });
  });

  // 2. Re-analyze button
  container.querySelector('#btn-reanalyze')?.addEventListener('click', () => {
    stateManager.reanalyzeCurrentThread();
  });

  // 3. Task checkbox toggle & explainability highlight (§5.3 & §14)
  container.querySelectorAll('.task-item').forEach(item => {
    const taskId = item.dataset.taskId;
    const spanText = item.dataset.span;

    // Checkbox toggle
    const checkbox = item.querySelector('.task-checkbox');
    checkbox?.addEventListener('change', (e) => {
      const newStatus = e.target.checked ? 'COMPLETED' : 'PENDING';
      stateManager.updateTaskStatus(taskId, newStatus);
    });

    // Hover or click to highlight source sentence
    item.addEventListener('mouseenter', () => {
      if (spanText) stateManager.setHighlightSpan(spanText);
    });

    item.addEventListener('mouseleave', () => {
      stateManager.setHighlightSpan(null);
    });

    item.querySelector('.task-explain-link')?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (spanText) {
        stateManager.setHighlightSpan(spanText);
        // Scroll to highlighted sentence
        const matchEl = container.querySelector('.source-highlight.active-glow');
        matchEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  });

  // 4. Tone switcher
  container.querySelectorAll('.tone-btn').forEach(toneBtn => {
    toneBtn.addEventListener('click', async () => {
      container.querySelectorAll('.tone-btn').forEach(b => b.classList.remove('active'));
      toneBtn.classList.add('active');
      const tone = toneBtn.dataset.tone;
      
      const textarea = container.querySelector('#reply-draft-input');
      if (textarea) {
        textarea.classList.add('shimmering');
        const newDraft = await aiEngine.regenerateDraft(thread, tone);
        textarea.value = newDraft;
        textarea.classList.remove('shimmering');
        stateManager.saveDraft(thread.id, newDraft, tone, "thread");
      }
    });
  });

  // 5. Regenerate draft button
  container.querySelector('#btn-regenerate-draft')?.addEventListener('click', async () => {
    const textarea = container.querySelector('#reply-draft-input');
    const activeTone = container.querySelector('.tone-btn.active')?.dataset.tone || 'Formal & Direct';
    if (textarea) {
      textarea.classList.add('shimmering');
      const newDraft = await aiEngine.regenerateDraft(thread, activeTone);
      textarea.value = newDraft;
      textarea.classList.remove('shimmering');
      stateManager.saveDraft(thread.id, newDraft, activeTone, "thread");
    }
  });

  // 6. Send button triggers safety confirmation modal (§17)
  container.querySelector('#btn-send-reply')?.addEventListener('click', () => {
    const textarea = container.querySelector('#reply-draft-input');
    const content = textarea ? textarea.value : thread.suggestedReply;
    const activeTone = container.querySelector('.tone-btn.active')?.dataset.tone || 'Formal & Direct';

    const draftRecord = stateManager.saveDraft(thread.id, content, activeTone, "thread");
    openSendModal(draftRecord);
  });

  // 7. Resolve conflict shortcut
  container.querySelector('#btn-resolve-conflict')?.addEventListener('click', () => {
    const textarea = container.querySelector('#reply-draft-input');
    if (textarea && thread.suggestedReply) {
      textarea.value = thread.suggestedReply;
      textarea.scrollIntoView({ behavior: 'smooth', block: 'center' });
      textarea.focus();
    }
  });

  // 8. Confidence Gating approve/discard buttons (§5.7)
  container.querySelector('#btn-approve-gated')?.addEventListener('click', () => {
    thread.needsConfirmation = false;
    thread.confidence = 0.92;
    if (thread.tasks) {
      thread.tasks.forEach(t => t.status = 'PENDING');
    }
    stateManager.notify();
  });

  container.querySelector('#btn-discard-gated')?.addEventListener('click', () => {
    thread.tasks = [];
    thread.needsConfirmation = false;
    stateManager.notify();
  });
}

// Helper to highlight sentences in email message body (§5.3)
function formatMessageBody(bodyText, spans, activeHighlightSpan) {
  if (!spans || spans.length === 0) {
    return escapeHtml(bodyText);
  }

  let formatted = escapeHtml(bodyText);

  for (const span of spans) {
    const escapedSpan = escapeHtml(span.text);
    const isActivelyHighlighted = activeHighlightSpan && span.text.includes(activeHighlightSpan);
    const highlightClass = `source-highlight type-${span.type} ${isActivelyHighlighted ? 'active-glow' : ''}`;

    if (formatted.includes(escapedSpan)) {
      formatted = formatted.replace(
        escapedSpan,
        `<span class="${highlightClass}" data-type="${span.type}">${escapedSpan}</span>`
      );
    }
  }

  return formatted;
}

function escapeHtml(string) {
  return String(string)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
