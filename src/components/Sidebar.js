// Sidebar Component: Navigation, Gmail Status, Actions

import { stateManager } from '../services/stateManager.js';

export function renderSidebar(container) {
  const state = stateManager;
  const threads = state.threads;
  
  // Calculate counts for badges
  const unreadCount = threads.filter(t => t.unread).length;
  const highCount = threads.filter(t => t.priority === "HIGH").length;
  const tasks = state.getAllTasks();
  const pendingTasksCount = tasks.filter(t => t.status === "PENDING" || t.status === "IN_PROGRESS").length;
  const commitments = state.getAllCommitments();
  const atRiskCount = commitments.filter(c => c.atRisk).length;
  const conflictsCount = state.getAllConflicts().length;

  container.innerHTML = `
    <div class="sidebar-nav">
      <div class="nav-item ${state.activeTab === 'inbox' ? 'active' : ''}" data-tab="inbox">
        <div class="nav-item-left">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
          <span>Inbox</span>
        </div>
        ${unreadCount > 0 ? `<span class="nav-counter alert">${unreadCount}</span>` : `<span class="nav-counter">${threads.length}</span>`}
      </div>

      <div class="nav-item ${state.activeTab === 'high' ? 'active' : ''}" data-tab="high">
        <div class="nav-item-left">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
          <span>High Priority</span>
        </div>
        <span class="nav-counter ${highCount > 0 ? 'alert' : ''}">${highCount}</span>
      </div>

      <div class="nav-item ${state.activeTab === 'tasks' ? 'active' : ''}" data-tab="tasks">
        <div class="nav-item-left">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
          <span>Action Tasks</span>
        </div>
        <span class="nav-counter">${pendingTasksCount}</span>
      </div>

      <div class="nav-item ${state.activeTab === 'commitments' ? 'active' : ''}" data-tab="commitments">
        <div class="nav-item-left">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
          <span>Commitments</span>
        </div>
        ${atRiskCount > 0 ? `<span class="nav-counter alert badge-pulse">${atRiskCount} Overdue</span>` : `<span class="nav-counter">${commitments.length}</span>`}
      </div>

      <div class="nav-item ${state.activeTab === 'conflicts' ? 'active' : ''}" data-tab="conflicts">
        <div class="nav-item-left">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
          <span>Conflict Radar</span>
        </div>
        ${conflictsCount > 0 ? `<span class="nav-counter alert">${conflictsCount}</span>` : `<span class="nav-counter">0</span>`}
      </div>

      <div class="nav-item ${state.activeTab === 'diff' ? 'active' : ''}" data-tab="diff">
        <div class="nav-item-left">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="18" r="3"></circle><circle cx="6" cy="6" r="3"></circle><path d="M6 9v12"></path><path d="M18 9a9 9 0 0 0-9 9"></path></svg>
          <span>Thread Diff Log</span>
        </div>
      </div>

      <div class="nav-item ${state.activeTab === 'observability' ? 'active' : ''}" data-tab="observability">
        <div class="nav-item-left">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><activity></activity><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg>
          <span>Observability</span>
        </div>
        <span class="brand-badge" style="font-size: 9px; padding: 1px 5px;">LIVE</span>
      </div>
    </div>

    <div class="sidebar-footer">
      <button id="btn-simulate-email" class="btn btn-secondary btn-sm" style="width: 100%; justify-content: flex-start;">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        <span>+ Test Incoming Email</span>
      </button>

      <button id="btn-reset-demo" class="btn btn-secondary btn-sm" style="width: 100%; justify-content: flex-start; color: var(--text-muted);">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>
        <span>Reset Demo State</span>
      </button>
    </div>
  `;

  // Attach navigation events
  container.querySelectorAll('.nav-item').forEach(el => {
    el.addEventListener('click', () => {
      const tab = el.dataset.tab;
      stateManager.setActiveTab(tab);
    });
  });

  // Test incoming email simulation
  container.querySelector('#btn-simulate-email')?.addEventListener('click', () => {
    const newThread = {
      id: 'thread-sim-' + Date.now(),
      gmailThreadId: 'gm-sim-' + Date.now(),
      subject: "URGENT: Production Cluster Latency Spike",
      participants: ["DevOps On-Call", "You"],
      sender: "DevOps Automated Monitor",
      senderEmail: "alerts@novacorp.io",
      senderAvatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80",
      role: "System Monitor",
      toneProfile: "Urgent & Automated",
      lastMessageAt: "Just now",
      unread: true,
      isEvolving: false,
      priority: "HIGH",
      summary: "High latency detected in US-East cluster nodes. Investigate memory consumption and restart replica pods.",
      confidence: 0.99,
      tasks: [
        {
          id: 'task-sim-' + Date.now(),
          title: "Inspect US-East cluster memory dump",
          description: "SSH into bastion and verify pod logs.",
          deadline: "Within 30 minutes",
          status: "PENDING",
          sourceMessageId: 'msg-sim-1',
          sourceSpan: "Investigate memory consumption and restart replica pods within 30 minutes.",
          confidence: 0.99
        }
      ],
      commitments: [],
      conflicts: [],
      suggestedReply: "Acknowledged. I am checking the Kubernetes telemetry dashboard right now.",
      messages: [
        {
          id: 'msg-sim-1',
          sender: "DevOps Automated Monitor",
          senderEmail: "alerts@novacorp.io",
          timestamp: "Just now",
          body: "CRITICAL ALERT: Node 4 and Node 7 exceeding 92% RAM usage.\n\nInvestigate memory consumption and restart replica pods within 30 minutes.\n\nDevOps Bot",
          spans: [
            {
              text: "Investigate memory consumption and restart replica pods within 30 minutes.",
              taskId: 'task-sim-' + Date.now(),
              type: "deadline"
            }
          ]
        }
      ]
    };

    stateManager.threads.unshift(newThread);
    stateManager.setSelectedThread(newThread.id);
    stateManager.setActiveTab('inbox');
  });

  // Reset demo
  container.querySelector('#btn-reset-demo')?.addEventListener('click', () => {
    stateManager.resetDemoData();
  });
}
