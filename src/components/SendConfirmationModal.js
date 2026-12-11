// Safety Send Confirmation Gate Modal (§17)
// Ensures emails are NEVER automatically dispatched without explicit user consent

import confetti from 'canvas-confetti';
import { stateManager } from '../services/stateManager.js';

let modalContainer = null;

export function openSendModal(draftRecord) {
  if (!modalContainer) {
    modalContainer = document.createElement('div');
    modalContainer.id = 'send-modal-root';
    document.body.appendChild(modalContainer);
  }

  const thread = stateManager.threads.find(t => t.id === draftRecord.threadId);
  const recipient = thread ? `${thread.sender} (${thread.senderEmail})` : draftRecord.recipient;

  modalContainer.innerHTML = `
    <div class="modal-backdrop">
      <div class="modal-content">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 34px; height: 34px; border-radius: var(--radius-sm); background: rgba(99, 102, 241, 0.2); color: #818CF8; display: flex; align-items: center; justify-content: center;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
            </div>
            <div>
              <h2 style="font-family: var(--font-display); font-size: 16px; font-weight: 700; color: #FFF;">Review & Send Confirmation</h2>
              <div style="font-size: 11px; color: var(--text-muted);">Strict User-Confirmation Safety Gate (§17)</div>
            </div>
          </div>

          <button id="modal-close-btn" class="btn btn-secondary btn-icon" style="width: 28px; height: 28px;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <div style="background: rgba(11, 15, 25, 0.6); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 14px; display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px;">
          <div style="font-size: 12px; color: var(--text-secondary);">
            <strong style="color: var(--text-muted);">To:</strong> <span style="color: #FFF;">${recipient}</span>
          </div>
          <div style="font-size: 12px; color: var(--text-secondary);">
            <strong style="color: var(--text-muted);">Subject:</strong> <span style="color: #FFF;">${draftRecord.subject}</span>
          </div>
          <div style="font-size: 12px; color: var(--text-secondary);">
            <strong style="color: var(--text-muted);">Tone Profile:</strong> <span class="badge badge-medium" style="font-size: 10px;">${draftRecord.tone || 'Formal'}</span>
            <strong style="color: var(--text-muted); margin-left: 8px;">Origin:</strong> <span class="badge" style="background: rgba(99,102,241,0.2); color:#C7D2FE; font-size: 10px;">${draftRecord.origin.toUpperCase()}</span>
          </div>
        </div>

        <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); margin-bottom: 6px;">Message Content:</div>
        <div style="background: rgba(14, 19, 32, 0.9); border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); padding: 14px; font-size: 13px; line-height: 1.6; color: #F1F5F9; max-height: 160px; overflow-y: auto; white-space: pre-line; margin-bottom: 20px;">
          ${draftRecord.content}
        </div>

        <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3); border-radius: var(--radius-sm); padding: 10px 14px; display: flex; align-items: center; gap: 10px; margin-bottom: 20px;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
          <div style="font-size: 11.5px; color: #A7F3D0;">
            <strong>Human Authorization Verified:</strong> You are explicitly dispatching this message via Gmail API.
          </div>
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 10px;">
          <button id="modal-cancel-btn" class="btn btn-secondary">Cancel</button>
          <button id="modal-confirm-send-btn" class="btn btn-primary">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
            <span>Confirm & Send Now</span>
          </button>
        </div>
      </div>
    </div>
  `;

  // Close handlers
  const closeModal = () => {
    modalContainer.innerHTML = '';
  };

  modalContainer.querySelector('#modal-close-btn')?.addEventListener('click', closeModal);
  modalContainer.querySelector('#modal-cancel-btn')?.addEventListener('click', closeModal);

  // Confirm Send handler
  modalContainer.querySelector('#modal-confirm-send-btn')?.addEventListener('click', () => {
    const success = stateManager.sendDraft(draftRecord.id);
    closeModal();

    if (success) {
      // Trigger festive celebration confetti
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {
        // Fallback
      }

      showToast("Email dispatched successfully via Gmail API!");
    }
  });
}

function showToast(message) {
  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed;
    bottom: 30px;
    left: 50%;
    transform: translateX(-50%);
    background: linear-gradient(135deg, #10B981 0%, #059669 100%);
    color: #FFF;
    padding: 12px 24px;
    border-radius: 9999px;
    font-family: var(--font-display);
    font-size: 13px;
    font-weight: 600;
    box-shadow: 0 10px 30px rgba(16, 185, 129, 0.4);
    z-index: 2000;
    display: flex;
    align-items: center;
    gap: 8px;
    animation: popIn 0.3s ease-out;
  `;
  toast.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
    <span>${message}</span>
  `;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.transition = 'opacity 0.4s ease';
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 400);
  }, 3500);
}
