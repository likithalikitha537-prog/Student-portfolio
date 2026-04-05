const tableBody = document.getElementById("messageTableBody");
const statusText = document.getElementById("adminStatus");
const refreshButton = document.getElementById("refreshBtn");

const formatDate = (isoString) => {
  if (!isoString) return "-";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString();
};

const renderRows = (messages) => {
  if (!tableBody) return;

  if (!Array.isArray(messages) || messages.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="4" class="empty-cell">No messages yet.</td>
      </tr>
    `;
    return;
  }

  tableBody.innerHTML = messages
    .map(
      (message) => `
      <tr>
        <td>${message.name || "-"}</td>
        <td><a href="mailto:${message.email || ""}">${message.email || "-"}</a></td>
        <td>${message.message || "-"}</td>
        <td>${formatDate(message.createdAt)}</td>
      </tr>
    `
    )
    .join("");
};

const setStatus = (text, type) => {
  if (!statusText) return;
  statusText.textContent = text;
  statusText.classList.remove("ok", "error");
  if (type) statusText.classList.add(type);
};

const loadMessages = async () => {
  setStatus("Loading messages...", "");
  if (refreshButton) refreshButton.disabled = true;

  try {
    const response = await fetch("/api/messages");
    if (!response.ok) {
      throw new Error("Could not load messages from backend.");
    }
    const messages = await response.json();
    renderRows(messages);
    setStatus(`Loaded ${messages.length} message(s).`, "ok");
  } catch (error) {
    renderRows([]);
    setStatus(error.message || "Failed to load messages.", "error");
  } finally {
    if (refreshButton) refreshButton.disabled = false;
  }
};

if (refreshButton) {
  refreshButton.addEventListener("click", loadMessages);
}

loadMessages();
