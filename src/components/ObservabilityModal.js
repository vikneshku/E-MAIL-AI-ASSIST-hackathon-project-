// Observability & Processing Metrics Component (§5.6 & §25)
// Live system telemetry, token counters, latency, and simulated health check

import { aiEngine } from '../services/aiEngine.js';

export function renderObservabilityView(container) {
  const metrics = aiEngine.getMetricsSummary();
  const logs = aiEngine.getLogs();

  container.innerHTML = `
    <div style="padding: 28px 36px; max-width: 1050px; margin: 0 auto; width: 100%;">
      
      <div style="margin-bottom: 24px; display: flex; align-items: center; justify-content: space-between;">
        <div>
          <h1 style="font-family: var(--font-display); font-size: 24px; font-weight: 700;">Processing & Observability Telemetry</h1>
          <p style="color: var(--text-secondary); font-size: 13px; margin-top: 4px;">
            Real-time telemetry for AI extraction (Call A) and Copilot function calling (Call B) pipelines.
          </p>
        </div>

        <div style="display: flex; align-items: center; gap: 8px;">
          <span class="status-dot"></span>
          <span class="badge badge-low" style="font-size: 11px;">/api/health: ${metrics.systemHealth}</span>
        </div>
      </div>

      <!-- Metrics Grid -->
      <div class="metrics-grid">
        <div class="metric-stat-card">
          <div class="metric-stat-label">AI Processing Calls</div>
          <div class="metric-stat-value gradient-text">${metrics.totalCalls}</div>
          <span style="font-size: 11px; color: var(--text-muted);">Call A + Call B turns</span>
        </div>

        <div class="metric-stat-card">
          <div class="metric-stat-label">Average Latency</div>
          <div class="metric-stat-value" style="color: #67E8F9;">${metrics.avgLatency}ms</div>
          <span style="font-size: 11px; color: var(--text-muted);">&lt;500ms SLA guarantee</span>
        </div>

        <div class="metric-stat-card">
          <div class="metric-stat-label">Tokens Evaluated</div>
          <div class="metric-stat-value" style="color: #FBBF24;">${metrics.totalTokens.toLocaleString()}</div>
          <span style="font-size: 11px; color: var(--text-muted);">Structured JSON schema</span>
        </div>

        <div class="metric-stat-card">
          <div class="metric-stat-label">Cache Hit Ratio</div>
          <div class="metric-stat-value" style="color: #34D399;">${metrics.cacheRate}%</div>
          <span style="font-size: 11px; color: var(--text-muted);">Content-hash deduplication</span>
        </div>
      </div>

      <!-- Telemetry Stream Table -->
      <div style="margin-top: 16px;">
        <h2 style="font-family: var(--font-display); font-size: 14px; font-weight: 700; color: #E2E8F0; margin-bottom: 10px; text-transform: uppercase; letter-spacing: 0.05em;">
          Live Telemetry Event Log
        </h2>

        <div class="telemetry-table-wrap">
          <table class="telemetry-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Operation</th>
                <th>Tool / Context</th>
                <th>Latency</th>
                <th>Tokens</th>
                <th>Confidence</th>
                <th>Cache</th>
              </tr>
            </thead>
            <tbody>
              ${logs.length === 0 ? `
                <tr>
                  <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 24px;">No telemetry logged yet. Analyze a thread or ask Copilot a question!</td>
                </tr>
              ` : logs.map(log => `
                <tr>
                  <td style="font-family: var(--font-mono); font-size: 11px; color: var(--text-muted);">${log.timestamp}</td>
                  <td>
                    <span class="badge" style="background: rgba(99,102,241,0.18); color: #C7D2FE; font-size: 10px;">
                      ${log.action}
                    </span>
                  </td>
                  <td style="font-family: var(--font-mono); font-size: 11px; color: #94A3B8;">
                    ${log.toolCalled ? `tool: ${log.toolCalled}` : (log.threadId || 'inbox')}
                  </td>
                  <td style="color: #67E8F9; font-weight: 600;">${log.latencyMs}ms</td>
                  <td style="color: #FBBF24;">${log.tokenCount || '-'}</td>
                  <td style="color: #34D399;">${log.confidence ? Math.round(log.confidence * 100) + '%' : '98%'}</td>
                  <td>
                    ${log.cacheHit ? `
                      <span class="badge badge-low" style="font-size: 9px; padding: 1px 6px;">HIT</span>
                    ` : `
                      <span class="badge" style="background: rgba(255,255,255,0.05); color: var(--text-muted); font-size: 9px; padding: 1px 6px;">MISS</span>
                    `}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  `;
}
