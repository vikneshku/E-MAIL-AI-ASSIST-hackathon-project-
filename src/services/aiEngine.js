// Autonomous AI Simulation Engine (Modeling Gemini 1.5 Flash Call A & Call B)
// Zero API Keys needed — Runs 100% offline & deterministically

import { SCRIPTED_RESPONSES } from '../data/cannedChatResponses.js';

class AIEngine {
  constructor() {
    this.cache = new Map(); // Content-hash based caching
    this.logs = [];
    this.isSimulated = true;
  }

  // Calculate lightweight content hash for caching
  computeHash(string) {
    let hash = 0;
    for (let i = 0; i < string.length; i++) {
      hash = ((hash << 5) - hash) + string.charCodeAt(i);
      hash |= 0;
    }
    return 'hash_' + Math.abs(hash).toString(36);
  }

  // CALL A: Structured Extraction (Summary, Priority, Tasks, Commitments, Conflicts, Draft)
  async analyzeThread(thread, forceRefresh = false) {
    const threadBody = thread.messages.map(m => `${m.sender}: ${m.body}`).join('\n');
    const contentHash = this.computeHash(threadBody + (thread.currentStep || ''));

    const startTime = performance.now();

    // Check cache hit
    if (!forceRefresh && this.cache.has(contentHash)) {
      const cached = this.cache.get(contentHash);
      const latencyMs = Math.round(performance.now() - startTime + 8);
      this.logTelemetry({
        action: 'analyze_thread',
        threadId: thread.id,
        latencyMs,
        tokenCount: Math.round(threadBody.length / 3.8),
        confidence: cached.confidence,
        cacheHit: true
      });
      return { ...cached, isCacheHit: true, latencyMs };
    }

    // Simulate async network latency (300ms - 600ms) for realistic UX
    await new Promise(resolve => setTimeout(resolve, 450));

    let result;

    // If it's an evolving thread, pick the current step's data
    if (thread.isEvolving && thread.evolutionSteps) {
      const stepIdx = (thread.currentStep || 4) - 1;
      const stepData = thread.evolutionSteps[stepIdx] || thread.evolutionSteps[thread.evolutionSteps.length - 1];
      result = {
        summary: stepData.summary,
        priority: stepData.priority,
        tasks: JSON.parse(JSON.stringify(stepData.tasks)),
        commitments: JSON.parse(JSON.stringify(stepData.commitments || [])),
        conflicts: JSON.parse(JSON.stringify(stepData.conflicts || [])),
        suggestedReply: stepData.suggestedReply,
        toneProfileUsed: thread.toneProfile || "Formal & Direct",
        confidence: stepData.confidence || 0.96,
        diffNotes: stepData.diffNotes,
        addedTasks: stepData.addedTasks,
        removedTasks: stepData.removedTasks,
        priorityChange: stepData.priorityChange,
        deadlineChange: stepData.deadlineChange
      };
    } else {
      // Use thread's predefined or heuristic analysis
      result = {
        summary: thread.summary || "Summary of recent communication.",
        priority: thread.priority || "MEDIUM",
        tasks: JSON.parse(JSON.stringify(thread.tasks || [])),
        commitments: JSON.parse(JSON.stringify(thread.commitments || [])),
        conflicts: JSON.parse(JSON.stringify(thread.conflicts || [])),
        suggestedReply: thread.suggestedReply || "Thank you for the update. I will review and follow up shortly.",
        toneProfileUsed: thread.toneProfile || "Professional",
        confidence: thread.confidence || 0.95
      };
    }

    const latencyMs = Math.round(performance.now() - startTime);
    const tokenCount = Math.round(threadBody.length / 3.5) + 180;

    // Cache the structured result
    this.cache.set(contentHash, result);

    this.logTelemetry({
      action: 'analyze_thread',
      threadId: thread.id,
      latencyMs,
      tokenCount,
      confidence: result.confidence,
      cacheHit: false
    });

    return { ...result, isCacheHit: false, latencyMs, tokenCount };
  }

  // CALL B: Copilot Chat Function Calling
  // Available tools: search_threads, get_thread, list_tasks, list_commitments_at_risk, draft_reply
  // Non-negotiable rule: No send_email function exists!
  async processChatTurn(query, state) {
    const startTime = performance.now();
    const cleanQuery = query.toLowerCase().trim();

    // Simulate async agent thinking latency
    await new Promise(resolve => setTimeout(resolve, 550));

    let matched = null;

    // 1. Check scripted keywords
    if (cleanQuery.includes('report') || cleanQuery.includes('project')) {
      matched = SCRIPTED_RESPONSES['project report'];
    } else if (cleanQuery.includes('overdue') || cleanQuery.includes('due') || cleanQuery.includes('pending') || cleanQuery.includes('late')) {
      matched = SCRIPTED_RESPONSES['overdue'];
    } else if (cleanQuery.includes('invoice') || cleanQuery.includes('pay') || cleanQuery.includes('sarah') || cleanQuery.includes('bill')) {
      matched = SCRIPTED_RESPONSES['invoice'];
    } else if (cleanQuery.includes('manager') || cleanQuery.includes('marcus') || cleanQuery.includes('summarize')) {
      matched = SCRIPTED_RESPONSES['manager'];
    } else if (cleanQuery.includes('conflict') || cleanQuery.includes('clash') || cleanQuery.includes('schedule')) {
      matched = SCRIPTED_RESPONSES['conflict'];
    }

    let responsePayload;

    if (matched) {
      responsePayload = {
        role: 'assistant',
        toolCalled: matched.tool,
        toolArgs: matched.toolArgs,
        content: matched.text,
        cardType: matched.cardType,
        threadId: matched.threadId,
        items: matched.items,
        recipient: matched.recipient,
        draftContent: matched.draftContent,
        tone: matched.tone
      };
    } else {
      // Dynamic fallback search across active state
      const matchingThreads = state.threads.filter(t => 
        t.subject.toLowerCase().includes(cleanQuery) || 
        t.sender.toLowerCase().includes(cleanQuery)
      );

      if (matchingThreads.length > 0) {
        const top = matchingThreads[0];
        responsePayload = {
          role: 'assistant',
          toolCalled: 'search_threads',
          toolArgs: { query: cleanQuery },
          content: `I searched your inbox and matched **${matchingThreads.length} thread(s)**. Here is the most relevant conversation:`,
          cardType: 'thread',
          threadId: top.id
        };
      } else {
        responsePayload = {
          role: 'assistant',
          toolCalled: null,
          toolArgs: null,
          content: `I'm your **Inbox Copilot**. I can help you search emails, extract tasks, monitor at-risk commitments, and draft replies.\n\nTry asking:\n• *"Find the email about the project report"*\n• *"What's overdue?"*\n• *"Reply to the invoice email saying I'll pay by Friday"*\n• *"Summarize everything from my manager this week"*`,
          cardType: 'help'
        };
      }
    }

    const latencyMs = Math.round(performance.now() - startTime);
    const tokenCount = Math.round((query.length + responsePayload.content.length) / 3.4) + 120;

    this.logTelemetry({
      action: 'copilot_chat',
      toolCalled: responsePayload.toolCalled,
      latencyMs,
      tokenCount,
      confidence: 0.98,
      cacheHit: false
    });

    return {
      ...responsePayload,
      latencyMs,
      tokenCount
    };
  }

  // Regenerate reply draft with specified tone profile
  async regenerateDraft(thread, tone = "Formal") {
    await new Promise(res => setTimeout(res, 400));
    const recipient = thread.sender.split(' ')[0];

    const toneMap = {
      "Formal & Direct": `Dear ${recipient},\n\nThank you for the correspondence. I have reviewed the deliverables and can confirm our alignment on the proposed timeline. We will proceed as outlined.\n\nSincerely,\nLead Engineer`,
      "Casual & Collaborative": `Hey ${recipient}!\n\nGot it! Looks super solid to me. I'll jump right on this and keep you posted on Slack once the latest batch is ready.\n\nBest,\nLead Engineer`,
      "Concise & Action-Oriented": `Hi ${recipient},\n\nConfirmed. Testing results and final review deck will be completed by Friday 5 PM before distribution.\n\nThanks,\nLead Engineer`,
      "Firm & Polite": `Hi ${recipient},\n\nThank you for your patience. I have prioritized this item with the relevant team members and will ensure completion per our commitment.\n\nRegards,\nLead Engineer`
    };

    return toneMap[tone] || toneMap["Formal & Direct"];
  }

  logTelemetry(entry) {
    const record = {
      id: 'log_' + Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      ...entry
    };
    this.logs.unshift(record);
    if (this.logs.length > 40) this.logs.pop();
  }

  getLogs() {
    return [...this.logs];
  }

  getMetricsSummary() {
    const totalCalls = this.logs.length || 1;
    const avgLatency = Math.round(this.logs.reduce((acc, l) => acc + (l.latencyMs || 0), 0) / totalCalls);
    const totalTokens = this.logs.reduce((acc, l) => acc + (l.tokenCount || 0), 0);
    const cacheHits = this.logs.filter(l => l.cacheHit).length;
    const cacheRate = Math.round((cacheHits / totalCalls) * 100);

    return {
      totalCalls: this.logs.length,
      avgLatency: avgLatency || 320,
      totalTokens: totalTokens || 4280,
      cacheRate: cacheRate || 25,
      systemHealth: "OPTIMAL (200 OK)",
      dbWrites: "PERSISTENT"
    };
  }
}

export const aiEngine = new AIEngine();
