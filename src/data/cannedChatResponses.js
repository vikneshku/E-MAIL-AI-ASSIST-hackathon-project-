// Pre-scripted known-good queries for demo reliability + NLP tool mappings

export const PRESET_CHAT_QUERIES = [
  {
    label: "Find the email about the project report",
    query: "Find the email about the project report"
  },
  {
    label: "What's overdue?",
    query: "What's overdue?"
  },
  {
    label: "Reply to the invoice email saying I'll pay by Friday",
    query: "Reply to the invoice email saying I'll pay by Friday"
  },
  {
    label: "Summarize everything from my manager this week",
    query: "Summarize everything from my manager this week"
  },
  {
    label: "Show any conflicting deadlines",
    query: "Are there any conflicting deadlines in my inbox?"
  }
];

export const SCRIPTED_RESPONSES = {
  "project report": {
    tool: "search_threads",
    toolArgs: { query: "project report", sender: "Marcus Sterling" },
    text: "I found the matching thread from Marcus Sterling regarding the **Project Report Submission**. It is currently marked as **HIGH Priority** with a deadline of **Friday 5:00 PM**.",
    cardType: "thread",
    threadId: "thread-evolving-1"
  },
  "overdue": {
    tool: "list_commitments_at_risk",
    toolArgs: { filter: "at_risk" },
    text: "Here are the items requiring immediate attention. You have **1 overdue commitment** from your previous reply and **2 high-priority tasks** pending:",
    cardType: "overdue_list",
    items: [
      {
        type: "commitment",
        badge: "AT RISK / OVERDUE",
        badgeColor: "rose",
        title: "Clear invoice payment by Wednesday afternoon",
        threadSubject: "Overdue Invoice #INV-2024-884",
        threadId: "thread-commit-3",
        meta: "Promised to Sarah Jenkins • Was due Yesterday 3:00 PM"
      },
      {
        type: "task",
        badge: "HIGH PRIORITY",
        badgeColor: "amber",
        title: "Reconcile launch timeline conflict",
        threadSubject: "Q3 Product Launch & Client Review Scheduling",
        threadId: "thread-conflict-2",
        meta: "Elena vs David deadline clash • Due Today 5:00 PM"
      },
      {
        type: "task",
        badge: "HIGH PRIORITY",
        badgeColor: "indigo",
        title: "Prepare project report with testing results",
        threadSubject: "Project Report Submission",
        threadId: "thread-evolving-1",
        meta: "Due Friday 5:00 PM • Manager review before client send"
      }
    ]
  },
  "invoice": {
    tool: "draft_reply",
    toolArgs: { threadId: "thread-commit-3", intent: "confirm payment by Friday" },
    text: "I've drafted a tone-matched response to Sarah Jenkins regarding **Invoice #INV-2024-884**. \n\n⚠️ *Safety Gate: As an AI assistant, I never send emails automatically. Please review, edit if needed, and click Send below.*",
    cardType: "draft_preview",
    threadId: "thread-commit-3",
    recipient: "Sarah Jenkins (s.jenkins@cloudscale.billing)",
    draftContent: "Hi Sarah,\n\nI apologize for the delay in processing Invoice #INV-2024-884. I have personally submitted the authorization with our accounts payable department, and the wire transfer will be executed before close of business this Friday.\n\nThank you for bearing with us,\nLead Engineer",
    tone: "firm & polite"
  },
  "manager": {
    tool: "search_threads",
    toolArgs: { sender: "Marcus Sterling", dateRange: "this_week" },
    text: "Here is a summary of all active communications from your manager **Marcus Sterling** this week:\n\n• **Project Report Submission (HIGH)**: Marcus requested the final report with QA testing data by **Friday 5:00 PM**. He requested internal review first before distributing to the client.\n• **Commitment Logged**: You committed to preparing the report.\n• **Action items**: 2 pending tasks, 1 in progress.",
    cardType: "manager_summary",
    threadId: "thread-evolving-1"
  },
  "conflict": {
    tool: "list_tasks",
    toolArgs: { filter: "conflict" },
    text: "⚠️ **Conflict Radar Alert**: I detected 1 critical scheduling discrepancy in your inbox:\n\n• **Thread**: *Q3 Product Launch & Client Review Scheduling*\n• **Discrepancy**: Elena Rostova (VP Product) requires code freeze by **Thursday 2:00 PM**, while David Chen (Client Partner) stated stakeholders cannot join until **Friday 4:00 PM**.\n• **Suggested Action**: Propose an asynchronous preview deck on Thursday with a brief alignment call on Friday.",
    cardType: "thread",
    threadId: "thread-conflict-2"
  }
};
