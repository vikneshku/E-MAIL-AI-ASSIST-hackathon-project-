// Thread List Component: Filterable and searchable email thread cards

import { stateManager } from '../services/stateManager.js';

export function renderThreadList(container) {
  const state = stateManager;

  // Filter threads based on activeTab, filterCategory, and searchQuery
  let filtered = [...state.threads];

  // Search filter
  if (state.searchQuery.trim()) {
    const q = state.searchQuery.toLowerCase();
    filtered = filtered.filter(t => 
      t.subject.toLowerCase().includes(q) ||
      t.sender.toLowerCase().includes(q) ||
      (t.summary && t.summary.toLowerCase().includes(q))
    );
  }

  // Category filter
  if (state.filterCategory === 'high' || state.activeTab === 'high') {
    filtered = filtered.filter(t => t.priority === 'HIGH');
  } else if (state.filterCategory === 'overdue') {
    filtered = filtered.filter(t => t.commitments && t.commitments.some(c => c.atRisk));
  } else if (state.filterCategory === 'conflicts') {
    filtered = filtered.filter(t => t.hasConflict || (t.conflicts && t.conflicts.length > 0));
  } else if (state.filterCategory === 'needs_confirmation') {
    filtered = filtered.filter(t => t.needsConfirmation || t.confidence < 0.8);
  }

  container.innerHTML = `
    <div class="thread-list-header">
      <div class="search-box">
        <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
        <input type="text" id="thread-search-input" placeholder="Search emails, tasks, senders..." value="${state.searchQuery}">
      </div>

      <div class="filter-chips">
        <div class="filter-chip ${state.filterCategory === 'all' && state.activeTab === 'inbox' ? 'active' : ''}" data-category="all">All (${state.threads.length})</div>
        <div class="filter-chip ${state.filterCategory === 'high' || state.activeTab === 'high' ? 'active' : ''}" data-category="high">🔥 High Priority</div>
        <div class="filter-chip ${state.filterCategory === 'overdue' ? 'active' : ''}" data-category="overdue">⏳ Overdue</div>
        <div class="filter-chip ${state.filterCategory === 'conflicts' ? 'active' : ''}" data-category="conflicts">⚠️ Conflicts</div>
        <div class="filter-chip ${state.filterCategory === 'needs_confirmation' ? 'active' : ''}" data-category="needs_confirmation">❓ Needs Review</div>
      </div>
    </div>

    <div class="thread-items-container">
      ${filtered.length === 0 ? `
        <div style="padding: 40px 20px; text-align: center; color: var(--text-muted);">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin-bottom: 8px; opacity: 0.5;"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <div style="font-weight: 600; font-size: 13px;">No matching email threads</div>
          <div style="font-size: 12px; margin-top: 4px;">Try clearing your search query or filters.</div>
        </div>
      ` : filtered.map(thread => {
        const isActive = thread.id === state.selectedThreadId;
        const priorityClass = thread.priority === 'HIGH' ? 'badge-high' : (thread.priority === 'MEDIUM' ? 'badge-medium' : 'badge-low');
        const hasAtRisk = thread.commitments && thread.commitments.some(c => c.atRisk);
        const hasConflict = thread.hasConflict || (thread.conflicts && thread.conflicts.length > 0);

        return `
          <div class="thread-card ${isActive ? 'active' : ''}" data-thread-id="${thread.id}">
            <div class="thread-card-top">
              <div class="sender-info">
                ${thread.unread ? `<span class="unread-indicator" title="Unread message"></span>` : ''}
                <img class="avatar" src="${thread.senderAvatar}" alt="${thread.sender}" />
                <span class="sender-name">${thread.sender}</span>
              </div>
              <span class="time-stamp">${thread.lastMessageAt}</span>
            </div>

            <div class="thread-subject">${thread.subject}</div>
            <div class="thread-snippet">${thread.summary || (thread.messages[0] ? thread.messages[0].body : '')}</div>

            <div class="thread-card-badges">
              <span class="badge ${priorityClass}">${thread.priority}</span>
              ${thread.isEvolving ? `<span class="badge" style="background: rgba(99, 102, 241, 0.18); color: #C7D2FE; border: 1px solid rgba(99, 102, 241, 0.4);">Stage ${thread.currentStep}/4</span>` : ''}
              ${hasConflict ? `<span class="badge badge-high badge-pulse">Conflict</span>` : ''}
              ${hasAtRisk ? `<span class="badge badge-high badge-pulse">Overdue</span>` : ''}
              ${thread.needsConfirmation ? `<span class="badge badge-medium">Review Low Conf</span>` : ''}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;

  // Search input listener
  const searchInput = container.querySelector('#thread-search-input');
  searchInput?.addEventListener('input', (e) => {
    stateManager.setSearchQuery(e.target.value);
  });

  // Filter chips
  container.querySelectorAll('.filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const cat = chip.dataset.category;
      stateManager.setFilterCategory(cat);
      if (cat !== 'all') {
        stateManager.setActiveTab('inbox');
      }
    });
  });

  // Select thread on click
  container.querySelectorAll('.thread-card').forEach(card => {
    card.addEventListener('click', () => {
      const threadId = card.dataset.threadId;
      stateManager.setSelectedThread(threadId);
      stateManager.setActiveTab('inbox');
    });
  });
}
