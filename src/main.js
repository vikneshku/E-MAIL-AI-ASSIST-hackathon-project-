import { askGemini } from './services/aiService.js';

let emails = [
  {
    id: 1,
    sender: "Hackathon Organizing Team",
    email: "events@techfest.org",
    subject: "Final Pitch Submission & Demo Link Required by 6 PM",
    body: "Hi Team,\n\nPlease submit your GitHub repository and live deployment URL before 6:00 PM IST today. Each team gets 5 minutes for a live product demo followed by 3 minutes of Q&A.\n\nBest,\nOrganizing Committee",
    time: "10:42 AM",
    unread: true,
    starred: true,
    urgent: true,
    folder: "inbox"
  },
  {
    id: 2,
    sender: "Priya Nair (Product Lead)",
    email: "priya@company.io",
    subject: "Client Review Feedback on Dashboard UI",
    body: "Hey,\n\nThe client loved the clean layout! They asked if we can add a one-click summary button on top of long email threads and a quick reply generator before Friday's call.\n\nThanks,\nPriya",
    time: "9:15 AM",
    unread: true,
    starred: false,
    urgent: true,
    folder: "inbox"
  },
  {
    id: 3,
    sender: "GitHub Notifications",
    email: "noreply@github.com",
    subject: "[coreXthan] Deployment succeeded on Vercel",
    body: "Your latest commit to main has been built and deployed to production successfully.",
    time: "Yesterday",
    unread: false,
    starred: false,
    urgent: false,
    folder: "inbox"
  }
];

let currentFolder = "inbox";
let selectedEmail = null;

const mailPane = document.getElementById("mailPane");
const aiMessages = document.getElementById("aiMessages");

function renderMailList(filterText = "") {
  selectedEmail = null;
  const filtered = emails.filter((mail) => {
    const matchesFolder =
      currentFolder === "starred" ? mail.starred :
      currentFolder === "urgent" ? mail.urgent :
      mail.folder === currentFolder;
    const matchesSearch =
      mail.subject.toLowerCase().includes(filterText.toLowerCase()) ||
      mail.sender.toLowerCase().includes(filterText.toLowerCase());
    return matchesFolder && matchesSearch;
  });

  mailPane.innerHTML = filtered.map((mail) => `
    <div class="mail-row ${mail.unread ? 'unread' : 'read'}" data-id="${mail.id}">
      <span class="star-btn" data-star="${mail.id}">${mail.starred ? '⭐' : '☆'}</span>
      <span>${mail.sender}</span>
      <span class="snippet"><strong>${mail.subject}</strong> — ${mail.body.replace(/\n/g, ' ')}</span>
      <span style="text-align:right; font-size:12px;">${mail.time}</span>
    </div>
  `).join("") || `<div style="padding:32px; color:#5e5e5e;">No emails in this view.</div>`;

  document.querySelectorAll(".mail-row").forEach((row) => {
    row.addEventListener("click", (e) => {
      if (e.target.dataset.star) {
        const id = Number(e.target.dataset.star);
        const item = emails.find((m) => m.id === id);
        item.starred = !item.starred;
        renderMailList(filterText);
        return;
      }
      openThread(Number(row.dataset.id));
    });
  });
}

function openThread(id) {
  selectedEmail = emails.find((m) => m.id === id);
  if (!selectedEmail) return;
  selectedEmail.unread = false;

  mailPane.innerHTML = `
    <div class="thread-view">
      <div class="thread-toolbar">
        <button id="backBtn">← Back</button>
        <button id="quickSummarizeBtn">✨ Summarize Thread</button>
        <button id="quickReplyBtn">↩️ AI Reply</button>
      </div>
      <h2 class="thread-subject">${selectedEmail.subject}</h2>
      <div class="thread-meta">
        <span><strong>${selectedEmail.sender}</strong> &lt;${selectedEmail.email}&gt;</span>
        <span>${selectedEmail.time}</span>
      </div>
      <div class="thread-body">${selectedEmail.body}</div>
    </div>
  `;

  document.getElementById("backBtn").onclick = () => renderMailList();
  document.getElementById("quickSummarizeBtn").onclick = () =>
    triggerAi("Summarize this email concisely with key action items.");
  document.getElementById("quickReplyBtn").onclick = () =>
    triggerAi("Write a clear, polite reply to this email.");
}

async function triggerAi(promptText) {
  document.getElementById("aiPanel").classList.remove("hidden");
  appendMessage(promptText, "user");
  const loadingEl = appendMessage("Thinking...", "bot");
  const reply = await askGemini(promptText, selectedEmail);
  loadingEl.textContent = reply;
}

function appendMessage(text, role) {
  const div = document.createElement("div");
  div.className = `ai-msg ${role}`;
  div.textContent = text;
  aiMessages.appendChild(div);
  aiMessages.scrollTop = aiMessages.scrollHeight;
  return div;
}

// Navigation & Controls
document.querySelectorAll(".nav-item").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFolder = btn.dataset.folder;
    renderMailList();
  });
});

document.getElementById("searchInput").addEventListener("input", (e) => renderMailList(e.target.value));
document.getElementById("toggleAiBtn").onclick = () => document.getElementById("aiPanel").classList.toggle("hidden");
document.getElementById("closeAiBtn").onclick = () => document.getElementById("aiPanel").classList.add("hidden");

document.querySelectorAll(".chip").forEach((chip) => {
  chip.onclick = () => triggerAi(chip.dataset.prompt);
});

document.getElementById("aiForm").onsubmit = (e) => {
  e.preventDefault();
  const input = document.getElementById("aiPromptInput");
  if (!input.value.trim()) return;
  triggerAi(input.value.trim());
  input.value = "";
};

// Compose Modal
const composeModal = document.getElementById("composeModal");
document.getElementById("composeBtn").onclick = () => composeModal.classList.remove("hidden");
document.getElementById("closeComposeBtn").onclick = () => composeModal.classList.add("hidden");

document.getElementById("aiWriteComposeBtn").onclick = async () => {
  const subject = document.getElementById("subjectInput").value || "Follow up";
  const bodyEl = document.getElementById("bodyInput");
  bodyEl.value = "Drafting with AI...";
  bodyEl.value = await askGemini(`Write a professional email body for the subject: "${subject}". Return only the email body text.`);
};

document.getElementById("sendMailBtn").onclick = () => {
  const to = document.getElementById("toInput").value;
  const subject = document.getElementById("subjectInput").value;
  const body = document.getElementById("bodyInput").value;
  if (!to || !subject) return;

  emails.unshift({
    id: Date.now(),
    sender: `To: ${to}`,
    email: to,
    subject,
    body,
    time: "Just now",
    unread: false,
    starred: false,
    urgent: false,
    folder: "sent"
  });

  composeModal.classList.add("hidden");
  document.getElementById("toInput").value = "";
  document.getElementById("subjectInput").value = "";
  document.getElementById("bodyInput").value = "";
  renderMailList();
};

renderMailList();