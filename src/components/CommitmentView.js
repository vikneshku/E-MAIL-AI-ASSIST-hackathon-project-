// Commitment Tracker View (§5.1 & §105)
// Tracks promises the user made in their own sent replies and flags at-risk ones

import { stateManager } from '../services/stateManager.js';

export function renderCommitmentView(container) {
  const state = stateManager;
  const commitments = state.getAllCommitments();
  const atRisk = commitments.filter(c => c.atRisk);
  const pending = commitments.filter(c => !c.atRisk);

  container.innerHTML = `
    <div style="padding: 28px 36px; max-width: 1000px; margin: 0 auto; width: 100%;">
      
      <div style="margin-bottom: 24px;">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <div>
            <h1 style="font-family: var(--font-display); font-size: 24px; font-weight: 700;">Commitment Tracker</h1>
            <p style="color: var(--text-secondary); font-size: 13px; margin-top: 4px;">
              Automatically extracts promises you made in your own replies and flags commitments at risk of being broken.
            </p>
          </div>
          <span class="badge ${atRisk.length > 0 ? 'badge-high badge-pulse' : 'badge-low'}">
            ${atRisk.length} At-Risk Commitments
          </span>
        </div>
      </div>

      <!-- At Risk Section -->
      ${atRisk.length > 0 ? `
        <div style="margin-bottom: 30px;">
          <h2 style="font-family: var(--font-display); font-size: 14px; font-weight: 700; color: #FDA4AF; text-transform: uppercase; letter-spacing: 0.05em; display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
            <span>Urgent: Broken or Approaching Commitments</span>
          </h2>

          <div style="display: flex; flex-direction: column; gap: 12px;">
            ${atRisk.map(c => `
              <div class="glass-card" style="padding: 18px 22px; border-left: 4px solid var(--neon-rose); background: rgba(244, 63, 94, 0.06);">
                <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 16px;">
                  <div style="flex: 1;">
                    <div style="font-size: 15px; font-weight: 600; color: #FFF; margin-bottom: 6px;">
                      "${c.text}"
                    </div>
                    <div style="display: flex; align-items: center; gap: 12px; font-size: 12px; color: var(--text-secondary);">
                      <span>Thread: <strong>${c.threadSubject}</strong></span>
                      <span>•</span>
                      <span>Recipient: ${c.sender}</span>
                      <span>•</span>
                      <span style="color: #FDA4AF;">Deadline: ${c.deadline}</span>
                    </div>
                    ${c.riskReason ? `
                      <div style="margin-top: 8px; font-size: 11.5px; color: #FECDD3; background: rgba(244, 63, 94, 0.15); padding: 4px 10px; border-radius: 4px; display: inline-block;">
                        ⚠️ ${c.riskReason}
                      </div>
                    ` : ''}
                  </div>

                  <button class="btn btn-primary btn-sm btn-jump-thread" data-thread-id="${c.threadId}">
                    <span>Jump to Thread</span>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <!-- Active / Scheduled Commitments -->
      <div>
        <h2 style="font-family: var(--font-display); font-size: 14px; font-weight: 700; color: #A5B4FC; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 12px;">
          Active Commitments (${pending.length})
        </h2>

        ${pending.length === 0 ? `
          <div style="padding: 30px; text-align: center; color: var(--text-muted); background: rgba(255,255,255,0.02); border-radius: var(--radius-md);">
            No other active commitments recorded.
          </div>
        ` : `
          <div style="display: flex; flex-direction: column; gap: 10px;">
            ${pending.map(c => `
              <div class="glass-card" style="padding: 16px 20px; border-left: 4px solid var(--neon-emerald);">
                <div style="display: flex; align-items: center; justify-content: space-between;">
                  <div>
                    <div style="font-size: 14px; font-weight: 600; color: #FFF;">"${c.text}"</div>
                    <div style="display: flex; align-items: center; gap: 12px; font-size: 11.5px; color: var(--text-muted); margin-top: 4px;">
                      <span>Thread: ${c.threadSubject}</span>
                      <span>•</span>
                      <span>Deadline: ${c.deadline || 'Flexible'}</span>
                    </div>
                  </div>

                  <button class="btn btn-secondary btn-sm btn-jump-thread" data-thread-id="${c.threadId}">
                    <span>View Thread</span>
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>

    </div>
  `;

  // Attach thread jumps
  container.querySelectorAll('.btn-jump-thread').forEach(btn => {
    btn.addEventListener('click', () => {
      const threadId = btn.dataset.threadId;
      if (threadId) {
        stateManager.setSelectedThread(threadId);
        stateManager.setActiveTab('inbox');
      }
    });
  });
}
