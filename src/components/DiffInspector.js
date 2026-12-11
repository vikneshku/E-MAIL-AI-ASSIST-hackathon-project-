// Thread Diff Inspector Component (§5.2 & §108)
// Visual Git-diff style timeline of AI understanding across message iterations

import { stateManager } from '../services/stateManager.js';

export function renderDiffInspector(container) {
  const evolvingThread = stateManager.threads.find(t => t.isEvolving) || stateManager.threads[0];
  const steps = evolvingThread.evolutionSteps || [];

  container.innerHTML = `
    <div class="diff-view-container">
      <div style="margin-bottom: 8px;">
        <h1 style="font-family: var(--font-display); font-size: 24px; font-weight: 700;">Thread Understanding Diff Log</h1>
        <p style="color: var(--text-secondary); font-size: 13px; margin-top: 4px;">
          Versioned analysis trace showing exact state deltas as new messages arrived in <strong>${evolvingThread.subject}</strong>.
        </p>
      </div>

      <div style="display: flex; flex-direction: column; gap: 16px;">
        ${steps.map((step, idx) => {
          const prevStep = idx > 0 ? steps[idx - 1] : null;
          return `
            <div class="diff-card">
              <div style="display: flex; align-items: center; justify-content: space-between; padding-bottom: 10px; border-bottom: 1px solid var(--border-subtle);">
                <div style="display: flex; align-items: center; gap: 10px;">
                  <span class="badge" style="background: rgba(99,102,241,0.2); color: #C7D2FE;">Version ${step.step}.0</span>
                  <span style="font-family: var(--font-display); font-weight: 700; font-size: 14px; color: #FFF;">${step.stepLabel}</span>
                </div>
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span class="badge ${step.priority === 'HIGH' ? 'badge-high' : 'badge-medium'}">${step.priority}</span>
                  <span style="font-size: 11px; color: var(--text-muted);">Confidence: ${Math.round(step.confidence * 100)}%</span>
                </div>
              </div>

              <!-- Diff lines -->
              <div style="display: flex; flex-direction: column; gap: 6px;">
                ${step.diffNotes ? `
                  <div class="diff-line modified">
                    <strong>Δ DELTA:</strong> ${step.diffNotes}
                  </div>
                ` : ''}

                ${step.addedTasks && step.addedTasks.length > 0 ? step.addedTasks.map(t => `
                  <div class="diff-line added">
                    <span>+ [TASK ADDED]</span> "${t}"
                  </div>
                `).join('') : ''}

                ${step.priorityChange ? `
                  <div class="diff-line modified">
                    <span>~ [PRIORITY UPGRADE]</span> ${step.priorityChange}
                  </div>
                ` : ''}

                ${step.deadlineChange ? `
                  <div class="diff-line modified">
                    <span>~ [DEADLINE ASSIGNED]</span> ${step.deadlineChange}
                  </div>
                ` : ''}

                <div class="diff-line unchanged">
                  <span>= [ACTIVE TASKS TOTAL]</span> ${step.tasks.length} task(s) tracked
                </div>
              </div>

              <div style="margin-top: 6px; font-size: 12px; color: var(--text-muted); background: rgba(0,0,0,0.2); padding: 8px 12px; border-radius: 4px;">
                <strong>Generated Summary:</strong> ${step.summary}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}
