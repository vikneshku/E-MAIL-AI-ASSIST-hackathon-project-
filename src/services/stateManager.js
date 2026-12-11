// Reactive Application State Manager
// Preserves User-controlled task decisions across re-analysis (§14)

import { DEMO_THREADS } from '../data/demoThreads.js';
import { aiEngine } from './aiEngine.js';

class StateManager {
  constructor() {
    this.subscribers = new Set();
    this.init();
  }

  init() {
    this.threads = JSON.parse(JSON.stringify(DEMO_THREADS));
    this.selectedThreadId = "thread-evolving-1";
    this.activeTab = "inbox"; // "inbox" | "tasks" | "commitments" | "conflicts" | "diff" | "observability"
    this.filterCategory = "all"; // "all" | "high" | "overdue" | "conflicts" | "needs_confirmation"
    this.searchQuery = "";
    
    // §14: User-controlled task state store (taskId -> status/custom overrides)
    // Survives reanalysis & timeline scrubbing!
    this.userTaskOverrides = new Map();

    // Drafts store (origin: "thread" | "chat", status: "draft" | "sent")
    this.drafts = [
      {
        id: "draft-ev-1",
        threadId: "thread-evolving-1",
        subject: "Re: Project Report Submission",
        recipient: "Marcus Sterling",
        content: "Sure Marcus, I'll include the testing results and have the final report ready for your review by Friday. Once you approve, I'll deliver the deck to the client.",
        tone: "Formal & Direct",
        origin: "thread",
        status: "draft",
        updatedAt: "Just now"
      }
    ];

    // Chat drawer state
    this.isChatOpen = false;
    this.chatMessages = [
      {
        id: "msg-init-1",
        role: "assistant",
        content: "👋 Hello! I'm your **Inbox Copilot**. I can help you find emails, summarize threads, monitor at-risk commitments, and draft replies.\n\nTry clicking one of the suggested prompts below or ask anything in plain English!",
        cardType: "help",
        timestamp: "Just now"
      }
    ];

    // Explainability active highlight
    this.activeHighlightSpan = null;

    // Gmail connection state (§20)
    this.isGmailConnected = true;
    this.isSyncing = false;
    this.lastSynced = "2 minutes ago";

    // Telemetry & metrics
    this.isAnalyzing = false;
  }

  subscribe(callback) {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  notify() {
    for (const callback of this.subscribers) {
      callback(this);
    }
  }

  // Get current selected thread with user task overrides applied
  getSelectedThread() {
    const thread = this.threads.find(t => t.id === this.selectedThreadId) || this.threads[0];
    if (!thread) return null;

    // Apply user task status overrides (§14)
    if (thread.tasks) {
      thread.tasks = thread.tasks.map(task => {
        if (this.userTaskOverrides.has(task.id)) {
          return { ...task, ...this.userTaskOverrides.get(task.id) };
        }
        return task;
      });
    }

    return thread;
  }

  setSelectedThread(id) {
    this.selectedThreadId = id;
    this.activeHighlightSpan = null;
    const thread = this.threads.find(t => t.id === id);
    if (thread) {
      thread.unread = false;
    }
    this.notify();
  }

  setActiveTab(tab) {
    this.activeTab = tab;
    this.notify();
  }

  setFilterCategory(cat) {
    this.filterCategory = cat;
    this.notify();
  }

  setSearchQuery(q) {
    this.searchQuery = q;
    this.notify();
  }

  toggleChat(open = null) {
    this.isChatOpen = open !== null ? open : !this.isChatOpen;
    this.notify();
  }

  // Highlight specific sentence in email body
  setHighlightSpan(spanText) {
    this.activeHighlightSpan = spanText;
    this.notify();
  }

  // Update Task Status — AI-derived vs User-controlled separation (§14)
  updateTaskStatus(taskId, newStatus) {
    const existing = this.userTaskOverrides.get(taskId) || {};
    this.userTaskOverrides.set(taskId, {
      ...existing,
      status: newStatus,
      userEdited: true,
      lastUpdated: new Date().toISOString()
    });

    // Also update in-memory thread if present
    for (const th of this.threads) {
      if (th.tasks) {
        const task = th.tasks.find(t => t.id === taskId);
        if (task) {
          task.status = newStatus;
        }
      }
    }

    this.notify();
  }

  // Scrub Evolving Thread timeline step (1 to 4)
  setEvolvingStep(threadId, stepNumber) {
    const thread = this.threads.find(t => t.id === threadId);
    if (!thread || !thread.isEvolving) return;

    thread.currentStep = stepNumber;
    const stepData = thread.evolutionSteps[stepNumber - 1];

    if (stepData) {
      thread.priority = stepData.priority;
      thread.summary = stepData.summary;
      thread.confidence = stepData.confidence;
      thread.tasks = JSON.parse(JSON.stringify(stepData.tasks));
      thread.commitments = JSON.parse(JSON.stringify(stepData.commitments || []));
      thread.suggestedReply = stepData.suggestedReply;

      // Re-apply any persistent user decisions!
      thread.tasks = thread.tasks.map(task => {
        if (this.userTaskOverrides.has(task.id)) {
          return { ...task, ...this.userTaskOverrides.get(task.id) };
        }
        return task;
      });

      // Log the diff analysis in telemetry
      aiEngine.logTelemetry({
        action: `evolve_timeline_step_${stepNumber}`,
        threadId: thread.id,
        latencyMs: 140,
        tokenCount: 410,
        confidence: stepData.confidence,
        cacheHit: true
      });
    }

    this.notify();
  }

  // AI Re-analysis trigger
  async reanalyzeCurrentThread() {
    const thread = this.getSelectedThread();
    if (!thread) return;

    this.isAnalyzing = true;
    this.notify();

    const analysis = await aiEngine.analyzeThread(thread, true);

    thread.summary = analysis.summary;
    thread.priority = analysis.priority;
    thread.confidence = analysis.confidence;
    thread.suggestedReply = analysis.suggestedReply;

    // Merge tasks preserving user status (§14)
    if (analysis.tasks) {
      thread.tasks = analysis.tasks.map(t => {
        if (this.userTaskOverrides.has(t.id)) {
          return { ...t, ...this.userTaskOverrides.get(t.id) };
        }
        return t;
      });
    }

    this.isAnalyzing = false;
    this.notify();
  }

  // Save or update draft
  saveDraft(threadId, content, tone, origin = "thread") {
    const existingIdx = this.drafts.findIndex(d => d.threadId === threadId);
    const thread = this.threads.find(t => t.id === threadId);
    const recipient = thread ? thread.sender : "Recipient";

    const draftRecord = {
      id: existingIdx >= 0 ? this.drafts[existingIdx].id : 'draft_' + Math.random().toString(36).substr(2, 7),
      threadId,
      subject: thread ? `Re: ${thread.subject}` : "Draft Reply",
      recipient,
      content,
      tone,
      origin,
      status: "draft",
      updatedAt: "Just now"
    };

    if (existingIdx >= 0) {
      this.drafts[existingIdx] = draftRecord;
    } else {
      this.drafts.unshift(draftRecord);
    }

    this.notify();
    return draftRecord;
  }

  // Send draft — Strictly user-confirmed (§17)
  sendDraft(draftId) {
    const draft = this.drafts.find(d => d.id === draftId);
    if (!draft) return false;

    draft.status = "sent";
    draft.sentAt = new Date().toLocaleTimeString();

    // Add sent message to the thread messages
    const thread = this.threads.find(t => t.id === draft.threadId);
    if (thread) {
      thread.messages.push({
        id: 'msg_sent_' + Date.now(),
        sender: "You",
        senderEmail: "you@novacorp.io",
        timestamp: "Just now",
        body: draft.content,
        spans: []
      });
      thread.lastMessageAt = "Just now";
    }

    this.notify();
    return true;
  }

  // Send message in Copilot Chat
  async sendChatMessage(userText) {
    if (!userText.trim()) return;

    // Add user message
    this.chatMessages.push({
      id: 'chat_' + Date.now(),
      role: 'user',
      content: userText,
      timestamp: 'Just now'
    });
    this.notify();

    // Trigger AI processing
    const response = await aiEngine.processChatTurn(userText, {
      threads: this.threads,
      drafts: this.drafts,
      selectedThreadId: this.selectedThreadId
    });

    this.chatMessages.push({
      id: 'chat_res_' + Date.now(),
      role: 'assistant',
      timestamp: 'Just now',
      ...response
    });

    // If chat generated a draft, register it in the drafts store as origin: "chat" (§14 & §17)
    if (response.cardType === 'draft_preview' && response.threadId) {
      this.saveDraft(response.threadId, response.draftContent, response.tone, "chat");
    }

    this.notify();
  }

  // Simulate Gmail Sync (§20)
  async syncGmail() {
    this.isSyncing = true;
    this.notify();

    await new Promise(r => setTimeout(r, 1200));

    this.isSyncing = false;
    this.lastSynced = "Just now";
    this.notify();
  }

  // Toggle Gmail Connection
  toggleGmailConnection() {
    this.isGmailConnected = !this.isGmailConnected;
    this.notify();
  }

  // Reset to default demo data
  resetDemoData() {
    this.userTaskOverrides.clear();
    this.init();
    this.notify();
  }

  // Aggregated getters
  getAllTasks() {
    const tasks = [];
    for (const thread of this.threads) {
      if (thread.tasks) {
        for (const t of thread.tasks) {
          const override = this.userTaskOverrides.get(t.id);
          tasks.push({
            ...t,
            ...(override || {}),
            threadSubject: thread.subject,
            threadId: thread.id,
            sender: thread.sender
          });
        }
      }
    }
    return tasks;
  }

  getAllCommitments() {
    const commitments = [];
    for (const thread of this.threads) {
      if (thread.commitments) {
        for (const c of thread.commitments) {
          commitments.push({
            ...c,
            threadSubject: thread.subject,
            threadId: thread.id,
            sender: thread.sender
          });
        }
      }
    }
    return commitments;
  }

  getAllConflicts() {
    const conflicts = [];
    for (const thread of this.threads) {
      if (thread.conflicts && thread.conflicts.length > 0) {
        for (const c of thread.conflicts) {
          conflicts.push({
            ...c,
            threadSubject: thread.subject,
            threadId: thread.id,
            sender: thread.sender
          });
        }
      }
    }
    return conflicts;
  }
}

export const stateManager = new StateManager();
