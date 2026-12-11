// Inbox Copilot Chat Component (Call B - Function Calling)
// Differentiator Headline Feature (§5.8 & §11)
// Non-negotiable rule: No send_email function exists in the copilot!

import { stateManager } from '../services/stateManager.js';
import { PRESET_CHAT_QUERIES } from '../data/cannedChatResponses.js';
import { openSendModal } from './SendConfirmationModal.js';

export function renderCopilotChat(container) {
  const state = stateManager;

  container.innerHTML = `
    <div class="copilot-drawer ${state.isChatOpen ? 'open' : ''}">
      
      <!-- Copilot Header -->
      <div class="copilot-header">
        <div class="copilot-title-group">
          <div class="copilot-avatar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"></path></svg>
          </div>
          <div>
            <div class="copilot-name">Inbox Copilot</div>
            <div style="display: flex; align-items: center; gap: 6px;">
              <span class="status-dot"></span>
              <span class="copilot-model-pill">Gemini 1.5 Flash (Function Calling)</span>
            </div>
          </div>
        </div>

        <button id="btn-close-copilot" class="btn btn-secondary btn-icon" title="Close Drawer">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      <!-- Suggested Quick Prompt Chips -->
      <div class="copilot-chips-bar">
        <div class="chips-label">Preset Demo Prompts (§9 & §11):</div>
        <div class="chips-list">
          ${PRESET_CHAT_QUERIES.map(q => `
            <button class="quick-chip" data-query="${q.query}">${q.label}</button>
          `).join('')}
        </div>
      </div>

      <!-- Messages History -->
      <div class="copilot-messages-container" id="copilot-msg-scroll">
        ${state.chatMessages.map(msg => {
          const isUser = msg.role === 'user';
          return `
            <div class="chat-bubble ${isUser ? 'user' : 'assistant'}">
              <div class="bubble-body">
                
                ${msg.toolCalled ? `
                  <div class="tool-call-banner">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>
                    <span>Executed: ${msg.toolCalled}(${msg.toolArgs ? JSON.stringify(msg.toolArgs) : ''})</span>
                  </div>
                ` : ''}

                <div class="message-markdown">${renderMarkdown(msg.content)}</div>

                <!-- Structured Interactive Card: Single Thread Card -->
                ${(msg.cardType === 'thread' && msg.threadId) ? `
                  <div class="chat-action-card card-jump" data-thread-id="${msg.threadId}">
                    <div class="card-clickable-header">
                      <div class="card-subject">📌 Open Thread View</div>
                      <span class="card-jump-btn">
                        <span>View Thread</span>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
                      </span>
                    </div>
                  </div>
                ` : ''}

                <!-- Structured Interactive Card: Overdue List -->
                ${(msg.cardType === 'overdue_list' && msg.items) ? `
                  <div class="chat-action-card" style="gap: 6px;">
                    <div style="font-size: 11px; font-weight: 700; color: #FDA4AF; text-transform: uppercase;">Action Items Requiring Attention:</div>
                    ${msg.items.map(item => `
                      <div class="chat-overdue-item card-jump" data-thread-id="${item.threadId}">
                        <div style="display: flex; align-items: center; justify-content: space-between;">
                          <span style="font-weight: 600; font-size: 12px; color: #F1F5F9;">${item.title}</span>
                          <span class="badge badge-${item.badgeColor || 'high'}" style="font-size: 9px; padding: 1px 6px;">${item.badge}</span>
                        </div>
                        <span style="font-size: 11px; color: var(--text-muted);">${item.meta}</span>
                      </div>
                    `).join('')}
                  </div>
                ` : ''}

                <!-- Structured Interactive Card: Draft Preview with Controls (§11 & §17) -->
                ${(msg.cardType === 'draft_preview') ? `
                  <div class="chat-action-card">
                    <div style="font-size: 11px; font-weight: 700; color: #C7D2FE;">Generated Draft Preview (Origin: Chat):</div>
                    <div class="chat-draft-box">${msg.draftContent}</div>
                    <div class="chat-draft-controls">
                      <button class="btn btn-secondary btn-sm btn-open-composer" data-thread-id="${msg.threadId}">Edit in Thread</button>
                      <button class="btn btn-primary btn-sm btn-chat-send" data-thread-id="${msg.threadId}" data-draft="${encodeURIComponent(msg.draftContent)}">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                        <span>Send via Gmail</span>
                      </button>
                    </div>
                  </div>
                ` : ''}

              </div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- Copilot Input Footer -->
      <div class="copilot-input-pane">
        <form id="copilot-form" class="copilot-input-form">
          <input type="text" id="copilot-input" class="copilot-input-field" placeholder="Ask copilot to find, summarize, or draft..." autocomplete="off" />
          <button type="submit" class="btn btn-primary btn-icon" title="Send Query">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
          </button>
        </form>
        <div class="copilot-safety-hint">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: inline; vertical-align: middle;"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
          <span>Guaranteed Safety: AI drafts replies but has zero ability to send automatically.</span>
        </div>
      </div>

    </div>
  `;

  // Auto scroll messages to bottom
  const scrollContainer = container.querySelector('#copilot-msg-scroll');
  if (scrollContainer) {
    scrollContainer.scrollTop = scrollContainer.scrollHeight;
  }

  // Close drawer
  container.querySelector('#btn-close-copilot')?.addEventListener('click', () => {
    stateManager.toggleChat(false);
  });

  // Submit form
  const form = container.querySelector('#copilot-form');
  const input = container.querySelector('#copilot-input');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value.trim();
    if (val) {
      stateManager.sendChatMessage(val);
      input.value = '';
    }
  });

  // Quick chips
  container.querySelectorAll('.quick-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const q = chip.dataset.query;
      stateManager.sendChatMessage(q);
    });
  });

  // Jump to thread from cards
  container.querySelectorAll('.card-jump').forEach(el => {
    el.addEventListener('click', () => {
      const threadId = el.dataset.threadId;
      if (threadId) {
        stateManager.setSelectedThread(threadId);
        stateManager.setActiveTab('inbox');
      }
    });
  });

  // Edit in Composer
  container.querySelectorAll('.btn-open-composer').forEach(btn => {
    btn.addEventListener('click', () => {
      const threadId = btn.dataset.threadId;
      if (threadId) {
        stateManager.setSelectedThread(threadId);
        stateManager.setActiveTab('inbox');
        stateManager.toggleChat(false);
      }
    });
  });

  // Send from chat card with safety confirmation gate (§17)
  container.querySelectorAll('.btn-chat-send').forEach(btn => {
    btn.addEventListener('click', () => {
      const threadId = btn.dataset.threadId;
      const draftContent = decodeURIComponent(btn.dataset.draft);
      const draftRecord = stateManager.saveDraft(threadId, draftContent, "Formal", "chat");
      openSendModal(draftRecord);
    });
  });
}

function renderMarkdown(text) {
  if (!text) return '';
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n\n/g, '<br/><br/>')
    .replace(/\n• /g, '<br/>• ')
    .replace(/\n/g, '<br/>');
}
