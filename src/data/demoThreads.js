// Complete rich demo threads with multi-stage evolution, conflicts, and commitments

export const DEMO_THREADS = [
  {
    id: "thread-evolving-1",
    gmailThreadId: "gm-th-1001",
    subject: "Project Report Submission",
    participants: ["Marcus Sterling (Manager)", "You (Lead Engineer)"],
    sender: "Marcus Sterling",
    senderEmail: "m.sterling@novacorp.io",
    senderAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    role: "Engineering Manager",
    toneProfile: "Formal & Direct",
    lastMessageAt: "12 minutes ago",
    unread: true,
    isEvolving: true,
    currentStep: 4, // 1 to 4
    // Evolution steps show the progressive understanding
    evolutionSteps: [
      {
        step: 1,
        stepLabel: "Msg 1: Initial Request",
        messageCount: 1,
        priority: "MEDIUM",
        summary: "Manager requested preparation of the project report for this week's scheduled leadership review.",
        confidence: 0.94,
        diffNotes: "Initial thread baseline: 1 task extracted.",
        addedTasks: ["Prepare project report for leadership review"],
        removedTasks: [],
        priorityChange: null,
        deadlineChange: null,
        tasks: [
          {
            id: "task-ev-1",
            title: "Prepare project report",
            description: "Compile status, milestones, and deliverables for this week's review.",
            deadline: "This week",
            status: "PENDING",
            sourceMessageId: "msg-ev-1",
            sourceSpan: "Please prepare the project report for this week's review.",
            confidence: 0.95
          }
        ],
        commitments: [],
        conflicts: [],
        suggestedReply: "Hi Marcus, I'll begin drafting the project report right away and ensure it covers all milestones."
      },
      {
        step: 2,
        stepLabel: "Msg 2: User Commitment & Add Scope",
        messageCount: 2,
        priority: "MEDIUM",
        summary: "You agreed to prepare the report. Marcus added a requirement to incorporate the latest automated testing results.",
        confidence: 0.96,
        diffNotes: "+1 task added (Include testing results). User commitment recorded.",
        addedTasks: ["Include latest testing results in report"],
        removedTasks: [],
        priorityChange: null,
        deadlineChange: null,
        tasks: [
          {
            id: "task-ev-1",
            title: "Prepare project report",
            description: "Compile status, milestones, and deliverables for this week's review.",
            deadline: "This week",
            status: "IN_PROGRESS",
            sourceMessageId: "msg-ev-1",
            sourceSpan: "Please prepare the project report for this week's review.",
            confidence: 0.95
          },
          {
            id: "task-ev-2",
            title: "Include latest testing results",
            description: "Pull QA test suite metrics, unit test coverage, and benchmark charts.",
            deadline: "This week",
            status: "PENDING",
            sourceMessageId: "msg-ev-2",
            sourceSpan: "Please also include the latest testing results.",
            confidence: 0.97
          }
        ],
        commitments: [
          {
            id: "com-ev-1",
            text: "Sure, I'll prepare it.",
            deadline: "This week",
            sourceMessageId: "msg-ev-1-reply",
            atRisk: false,
            timestamp: "2 hours ago"
          }
        ],
        conflicts: [],
        suggestedReply: "Understood Marcus. I'll sync with the QA team to incorporate our latest automated test metrics."
      },
      {
        step: 3,
        stepLabel: "Msg 3: Priority Escalated & Hard Deadline",
        messageCount: 3,
        priority: "HIGH",
        summary: "Priority upgraded to HIGH due to strict deadline set for Friday close of business.",
        confidence: 0.98,
        diffNotes: "Priority escalated: MEDIUM → HIGH. Hard deadline assigned: Friday 5:00 PM.",
        addedTasks: [],
        removedTasks: [],
        priorityChange: "MEDIUM → HIGH",
        deadlineChange: "This week → Friday 5:00 PM",
        tasks: [
          {
            id: "task-ev-1",
            title: "Prepare project report",
            description: "Compile status, milestones, and deliverables for this week's review.",
            deadline: "Friday 5:00 PM",
            status: "IN_PROGRESS",
            sourceMessageId: "msg-ev-1",
            sourceSpan: "Please prepare the project report for this week's review.",
            confidence: 0.95
          },
          {
            id: "task-ev-2",
            title: "Include latest testing results",
            description: "Pull QA test suite metrics, unit test coverage, and benchmark charts.",
            deadline: "Friday 5:00 PM",
            status: "PENDING",
            sourceMessageId: "msg-ev-2",
            sourceSpan: "Please also include the latest testing results.",
            confidence: 0.97
          }
        ],
        commitments: [
          {
            id: "com-ev-1",
            text: "Sure, I'll prepare it.",
            deadline: "Friday 5:00 PM",
            sourceMessageId: "msg-ev-1-reply",
            atRisk: false,
            timestamp: "2 hours ago"
          }
        ],
        conflicts: [],
        suggestedReply: "Noted Marcus. I will finalize the report with the testing data and have it ready for your review before Friday 5 PM."
      },
      {
        step: 4,
        stepLabel: "Msg 4: External Delivery Gate",
        messageCount: 4,
        priority: "HIGH",
        summary: "Final project report required by Friday. After internal manager review, deliver finalized deck to the client.",
        confidence: 0.99,
        diffNotes: "+1 task added (Send report to client). AI safety gate enforced: email will NOT auto-send.",
        addedTasks: ["Send finalized report to client after manager review"],
        removedTasks: [],
        priorityChange: null,
        deadlineChange: null,
        tasks: [
          {
            id: "task-ev-1",
            title: "Prepare project report",
            description: "Compile status, milestones, and deliverables for this week's review.",
            deadline: "Friday 5:00 PM",
            status: "IN_PROGRESS",
            sourceMessageId: "msg-ev-1",
            sourceSpan: "Please prepare the project report for this week's review.",
            confidence: 0.95
          },
          {
            id: "task-ev-2",
            title: "Include latest testing results",
            description: "Pull QA test suite metrics, unit test coverage, and benchmark charts.",
            deadline: "Friday 5:00 PM",
            status: "PENDING",
            sourceMessageId: "msg-ev-2",
            sourceSpan: "Please also include the latest testing results.",
            confidence: 0.97
          },
          {
            id: "task-ev-3",
            title: "Send report to client (post-review)",
            description: "Distribute the approved PDF deck to external stakeholders.",
            deadline: "Post-approval",
            status: "PENDING",
            sourceMessageId: "msg-ev-4",
            sourceSpan: "After I review it, send it to the client.",
            confidence: 0.99
          }
        ],
        commitments: [
          {
            id: "com-ev-1",
            text: "Sure, I'll prepare it.",
            deadline: "Friday 5:00 PM",
            sourceMessageId: "msg-ev-1-reply",
            atRisk: false,
            timestamp: "2 hours ago"
          }
        ],
        conflicts: [],
        suggestedReply: "Sure Marcus, I'll include the testing results and have the final report ready for your review by Friday. Once you approve, I'll deliver the deck to the client."
      }
    ],
    messages: [
      {
        id: "msg-ev-1",
        sender: "Marcus Sterling",
        senderEmail: "m.sterling@novacorp.io",
        timestamp: "Yesterday, 10:14 AM",
        body: "Hi team,\n\nPlease prepare the project report for this week's review.\n\nMake sure to highlight our milestone achievements, budget allocations, and key engineering blockers.\n\nBest,\nMarcus",
        spans: [
          {
            text: "Please prepare the project report for this week's review.",
            taskId: "task-ev-1",
            type: "task"
          }
        ]
      },
      {
        id: "msg-ev-1-reply",
        sender: "You",
        senderEmail: "you@novacorp.io",
        timestamp: "Yesterday, 11:30 AM",
        body: "Hi Marcus,\n\nSure, I'll prepare it. I'm already gathering numbers from the sprint backlog.\n\nThanks,\nLead Engineer",
        spans: [
          {
            text: "Sure, I'll prepare it.",
            commitmentId: "com-ev-1",
            type: "commitment"
          }
        ]
      },
      {
        id: "msg-ev-2",
        sender: "Marcus Sterling",
        senderEmail: "m.sterling@novacorp.io",
        timestamp: "Yesterday, 4:22 PM",
        body: "Thanks! Please also include the latest testing results from the QA automation pipeline. Leadership wants to see regression stability metrics before signoff.\n\nMarcus",
        spans: [
          {
            text: "Please also include the latest testing results.",
            taskId: "task-ev-2",
            type: "task"
          }
        ]
      },
      {
        id: "msg-ev-3",
        sender: "Marcus Sterling",
        senderEmail: "m.sterling@novacorp.io",
        timestamp: "Today, 9:05 AM",
        body: "Update: The executive committee moved our slot up. I need the final version by Friday.\n\nPlease don't leave it to the last minute.\n\nMarcus",
        spans: [
          {
            text: "I need the final version by Friday.",
            taskId: "task-ev-1",
            type: "deadline"
          }
        ]
      },
      {
        id: "msg-ev-4",
        sender: "Marcus Sterling",
        senderEmail: "m.sterling@novacorp.io",
        timestamp: "Today, 11:48 AM",
        body: "One last note: After I review it, send it to the client directly via secure link. Do not send until my explicit greenlight.\n\nMarcus",
        spans: [
          {
            text: "After I review it, send it to the client.",
            taskId: "task-ev-3",
            type: "task"
          }
        ]
      }
    ]
  },
  {
    id: "thread-conflict-2",
    gmailThreadId: "gm-th-1002",
    subject: "Q3 Product Launch & Client Review Scheduling",
    participants: ["Elena Rostova (VP Product)", "David Chen (Client Partner)", "You"],
    sender: "Elena Rostova",
    senderEmail: "e.rostova@hyperion.tech",
    senderAvatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    role: "VP Product",
    toneProfile: "Assertive & Direct",
    lastMessageAt: "45 minutes ago",
    unread: true,
    isEvolving: false,
    priority: "HIGH",
    summary: "Conflicting scheduling requirements detected between VP of Product (requires freeze by Thursday 2 PM) and Client Partner (unavailable until Friday 4 PM).",
    confidence: 0.98,
    hasConflict: true,
    conflicts: [
      {
        id: "conf-1",
        description: "Contradictory delivery & review timeline: Elena demands signoff by Thursday 2:00 PM EST, but David states client executive team is strictly unavailable until Friday 4:00 PM EST.",
        conflictingMessageIds: ["msg-conf-1", "msg-conf-2"],
        severity: "CRITICAL",
        resolutionSuggestion: "Propose an asynchronous preliminary review deck by Thursday 12 PM, followed by David's Friday signoff."
      }
    ],
    tasks: [
      {
        id: "task-conf-1",
        title: "Reconcile launch timeline conflict",
        description: "Send calendar alignment draft between Elena and David before code freeze.",
        deadline: "Today 5:00 PM",
        status: "PENDING",
        sourceMessageId: "msg-conf-1",
        sourceSpan: "We must lock down the client review call strictly by Thursday 2 PM before our production code freeze.",
        confidence: 0.98
      },
      {
        id: "task-conf-2",
        title: "Prepare asynchronous demo video",
        description: "Record 5-minute Loom walkthrough as contingency if meeting cannot be moved.",
        deadline: "Thursday 10:00 AM",
        status: "PENDING",
        sourceMessageId: "msg-conf-1",
        sourceSpan: "If anyone cannot make it, provide an async deck.",
        confidence: 0.91
      }
    ],
    commitments: [],
    suggestedReply: "Hi Elena & David,\n\nI noticed our schedules have a direct conflict: Elena's team enters production freeze Thursday at 2 PM, while David's stakeholders are unavailable until Friday at 4 PM.\n\nCould we share the release candidate video deck on Thursday by 11 AM for async review, followed by a brief 15-minute alignment call with David's team Friday morning?",
    messages: [
      {
        id: "msg-conf-1",
        sender: "Elena Rostova",
        senderEmail: "e.rostova@hyperion.tech",
        timestamp: "Today, 8:30 AM",
        body: "Team,\n\nWe must lock down the client review call strictly by Thursday 2 PM before our production code freeze. No exceptions can be made because deployment pipelines will be locked down across all clusters. If anyone cannot make it, provide an async deck.\n\nElena",
        spans: [
          {
            text: "We must lock down the client review call strictly by Thursday 2 PM before our production code freeze.",
            taskId: "task-conf-1",
            type: "conflict"
          }
        ]
      },
      {
        id: "msg-conf-2",
        sender: "David Chen",
        senderEmail: "david.chen@acmeglobal.com",
        timestamp: "Today, 10:15 AM",
        body: "Hello Elena and Team,\n\nUnfortunately Thursday will not work on our end. Our executive stakeholder committee is offsite in Tokyo and cannot meet until Friday afternoon at 4 PM EST at the earliest. Please reschedule the live demonstration accordingly.\n\nRegards,\nDavid Chen",
        spans: [
          {
            text: "cannot meet until Friday afternoon at 4 PM EST at the earliest.",
            taskId: "task-conf-1",
            type: "conflict"
          }
        ]
      }
    ]
  },
  {
    id: "thread-commit-3",
    gmailThreadId: "gm-th-1003",
    subject: "Overdue Invoice #INV-2024-884 & Payment Processing",
    participants: ["Sarah Jenkins (Finance)", "You"],
    sender: "Sarah Jenkins",
    senderEmail: "s.jenkins@cloudscale.billing",
    senderAvatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
    role: "Senior Billing Manager",
    toneProfile: "Firm & Professional",
    lastMessageAt: "1 hour ago",
    unread: true,
    isEvolving: false,
    priority: "HIGH",
    summary: "Urgent reminder regarding unpaid Invoice #INV-2024-884 ($14,850). Your previous commitment to clear payment by Wednesday is now OVERDUE.",
    confidence: 0.99,
    tasks: [
      {
        id: "task-com-1",
        title: "Approve payment for Invoice #INV-2024-884",
        description: "Submit wire transfer authorization via Brex portal for CloudScale servers.",
        deadline: "OVERDUE (Was Yesterday 3:00 PM)",
        status: "PENDING",
        sourceMessageId: "msg-com-1",
        sourceSpan: "I will make sure the accounts payable team clears this invoice by Wednesday afternoon.",
        confidence: 0.99
      }
    ],
    commitments: [
      {
        id: "com-inv-1",
        text: "I will make sure the accounts payable team clears this invoice by Wednesday afternoon.",
        deadline: "Yesterday 3:00 PM",
        sourceMessageId: "msg-com-1",
        atRisk: true, // FLAG AT RISK / OVERDUE
        timestamp: "2 days ago",
        status: "OVERDUE",
        riskReason: "Deadline was Wednesday 3:00 PM. No payment confirmation recorded."
      }
    ],
    conflicts: [],
    suggestedReply: "Hi Sarah,\n\nApologies for the delay. I am expediting the invoice approval through our finance portal right now. You will receive the wire confirmation receipt within the next 60 minutes.\n\nThank you for your patience,\nLead Engineer",
    messages: [
      {
        id: "msg-com-0",
        sender: "Sarah Jenkins",
        senderEmail: "s.jenkins@cloudscale.billing",
        timestamp: "Tuesday, 2:15 PM",
        body: "Hello,\n\nFollowing up on Invoice #INV-2024-884 for $14,850 covering our enterprise cluster reservation. Please let us know when disbursement will occur.\n\nSarah Jenkins",
        spans: []
      },
      {
        id: "msg-com-1",
        sender: "You",
        senderEmail: "you@novacorp.io",
        timestamp: "Tuesday, 3:45 PM",
        body: "Hi Sarah,\n\nThanks for flagging. I will make sure the accounts payable team clears this invoice by Wednesday afternoon.\n\nBest regards,\nLead Engineer",
        spans: [
          {
            text: "I will make sure the accounts payable team clears this invoice by Wednesday afternoon.",
            commitmentId: "com-inv-1",
            type: "commitment"
          }
        ]
      },
      {
        id: "msg-com-2",
        sender: "Sarah Jenkins",
        senderEmail: "s.jenkins@cloudscale.billing",
        timestamp: "Today, 10:00 AM",
        body: "Hello,\n\nWe did not receive the remittance yesterday as promised. The account is now flagged for service suspension at 5 PM if receipt is not provided.\n\nPlease advise urgently.\nSarah",
        spans: [
          {
            text: "The account is now flagged for service suspension at 5 PM if receipt is not provided.",
            taskId: "task-com-1",
            type: "deadline"
          }
        ]
      }
    ]
  },
  {
    id: "thread-gate-4",
    gmailThreadId: "gm-th-1004",
    subject: "Draft Partnership Terms & Informal Discussion",
    participants: ["Marcus Vance (External Counsel)", "You"],
    sender: "Marcus Vance",
    senderEmail: "mvance@vancepartners.law",
    senderAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    role: "External Counsel",
    toneProfile: "Ambiguous & Cautious",
    lastMessageAt: "3 hours ago",
    unread: false,
    isEvolving: false,
    priority: "LOW",
    summary: "Informal preliminary thoughts regarding mutual exploration of data-sharing clauses. Intent and deliverables are ambiguous.",
    confidence: 0.64, // LOW CONFIDENCE TRIGGER
    needsConfirmation: true,
    tasks: [
      {
        id: "task-gate-1",
        title: "Review preliminary non-binding data clause",
        description: "AI extraction confidence is low (64%). Requires human confirmation before adding to active backlog.",
        deadline: "Someday / Uncertain",
        status: "NEEDS_CONFIRMATION",
        sourceMessageId: "msg-gate-1",
        sourceSpan: "Maybe we can tentatively look into touching base around late next month if things align, possibly sharing some preliminary metrics...",
        confidence: 0.64
      }
    ],
    commitments: [],
    conflicts: [],
    suggestedReply: "Hi Marcus,\n\nThanks for reaching out. Whenever you have formalized the draft clause parameters, please feel free to circulate them for legal review.\n\nBest,\nLead Engineer",
    messages: [
      {
        id: "msg-gate-1",
        sender: "Marcus Vance",
        senderEmail: "mvance@vancepartners.law",
        timestamp: "Today, 8:10 AM",
        body: "Hi there,\n\nJust ruminating on our previous casual chat over coffee. Maybe we can tentatively look into touching base around late next month if things align, possibly sharing some preliminary metrics, though no rush at all on this front.\n\nRegards,\nMarcus",
        spans: [
          {
            text: "Maybe we can tentatively look into touching base around late next month if things align, possibly sharing some preliminary metrics...",
            taskId: "task-gate-1",
            type: "low-confidence"
          }
        ]
      }
    ]
  },
  {
    id: "thread-team-5",
    gmailThreadId: "gm-th-1005",
    subject: "Mobile App v2.4 Release Readiness & Store Assets",
    participants: ["Alex Rivera (VP Engineering)", "Sofia Patel (Design Lead)", "You"],
    sender: "Alex Rivera",
    senderEmail: "a.rivera@hyperion.tech",
    senderAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    role: "VP Engineering",
    toneProfile: "Collaborative & Analytical",
    lastMessageAt: "4 hours ago",
    unread: false,
    isEvolving: false,
    priority: "MEDIUM",
    summary: "Cross-functional preparation for App Store deployment: metadata translations, screenshot exports, and crash analytics signoff.",
    confidence: 0.94,
    tasks: [
      {
        id: "task-team-1",
        title: "Export iOS Retina store assets",
        description: "Generate 6.7 inch and 6.1 inch screenshot mockups with updated dark mode UI.",
        deadline: "Thursday 6:00 PM",
        status: "PENDING",
        sourceMessageId: "msg-team-1",
        sourceSpan: "Sofia, please ensure high-res store assets are uploaded to Figma by Thursday 6 PM.",
        confidence: 0.96
      },
      {
        id: "task-team-2",
        title: "Validate zero crash rate on staging build #891",
        description: "Run automated stress test on TestFlight with 50 test accounts.",
        deadline: "Friday 12:00 PM",
        status: "COMPLETED",
        sourceMessageId: "msg-team-1",
        sourceSpan: "Lead engineer, run automated smoke passes on build 891.",
        confidence: 0.92
      }
    ],
    commitments: [],
    conflicts: [],
    suggestedReply: "Hi Alex & Sofia,\n\nI just verified build #891 on TestFlight — all automated smoke tests passed with zero crashes across iOS 17 and 18. Once Sofia uploads the store assets Thursday, we are good to submit for App Store review.\n\nCheers,\nLead Engineer",
    messages: [
      {
        id: "msg-team-1",
        sender: "Alex Rivera",
        senderEmail: "a.rivera@hyperion.tech",
        timestamp: "Today, 7:15 AM",
        body: "Team,\n\nWe are aiming to cut release v2.4 on Friday afternoon.\n\nSofia, please ensure high-res store assets are uploaded to Figma by Thursday 6 PM.\nLead engineer, run automated smoke passes on build 891 to guarantee zero regression crashes.\n\nLet's make this launch seamless!\nAlex",
        spans: [
          {
            text: "Sofia, please ensure high-res store assets are uploaded to Figma by Thursday 6 PM.",
            taskId: "task-team-1",
            type: "task"
          },
          {
            text: "Lead engineer, run automated smoke passes on build 891.",
            taskId: "task-team-2",
            type: "task"
          }
        ]
      }
    ]
  },
  {
    id: "thread-intern-6",
    gmailThreadId: "gm-th-1006",
    subject: "Welcome & First Week Roadmap - Machine Learning Intern",
    participants: ["Maya Lin (People Ops)", "Kavita Rao (ML Intern)", "You (Tech Mentor)"],
    sender: "Maya Lin",
    senderEmail: "maya.lin@hyperion.tech",
    senderAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    role: "Talent Partner",
    toneProfile: "Warm & Welcoming",
    lastMessageAt: "Yesterday",
    unread: false,
    isEvolving: false,
    priority: "LOW",
    summary: "Onboarding Kavita Rao as Summer ML Intern. Setup dev environment and schedule mentor pairing session.",
    confidence: 0.93,
    tasks: [
      {
        id: "task-intern-1",
        title: "Grant GitHub repo & GPU cluster access",
        description: "Provision AWS credentials and send HuggingFace internal model weights link.",
        deadline: "Monday 10:00 AM",
        status: "COMPLETED",
        sourceMessageId: "msg-intern-1",
        sourceSpan: "Please set up Kavita's cluster access and repository invitations.",
        confidence: 0.95
      },
      {
        id: "task-intern-2",
        title: "Schedule 30-min mentor 1:1 kickoff",
        description: "Review first week roadmap and model fine-tuning milestone.",
        deadline: "Next Tuesday",
        status: "PENDING",
        sourceMessageId: "msg-intern-1",
        sourceSpan: "Schedule a welcoming 30-minute intro pairing session.",
        confidence: 0.91
      }
    ],
    commitments: [],
    conflicts: [],
    suggestedReply: "Welcome to the team Kavita! Super excited to have you on board. Your GitHub repo invites and GPU cluster keys are active. I'll drop a 30-min sync on your Google Calendar for Tuesday morning to walk through the architecture.",
    messages: [
      {
        id: "msg-intern-1",
        sender: "Maya Lin",
        senderEmail: "maya.lin@hyperion.tech",
        timestamp: "Yesterday, 3:00 PM",
        body: "Hi all!\n\nPlease join me in welcoming Kavita Rao as our new Machine Learning Engineering Intern!\n\nPlease set up Kavita's cluster access and repository invitations, and schedule a welcoming 30-minute intro pairing session.\n\nBest,\nMaya",
        spans: [
          {
            text: "Please set up Kavita's cluster access and repository invitations.",
            taskId: "task-intern-1",
            type: "task"
          },
          {
            text: "Schedule a welcoming 30-minute intro pairing session.",
            taskId: "task-intern-2",
            type: "task"
          }
        ]
      }
    ]
  }
];
