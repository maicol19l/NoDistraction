const toggle = document.getElementById("toggle");
const statusText = document.getElementById("status");

function showStatus(enabled) {
  statusText.textContent = enabled ? "Enabled · feeds hidden" : "Disabled · feeds visible";
}

chrome.storage.local.get({ enabled: true }, ({ enabled }) => {
  toggle.checked = enabled;
  showStatus(enabled);
});

toggle.addEventListener("change", () => {
  const enabled = toggle.checked;
  chrome.storage.local.set({ enabled });
  showStatus(enabled);
});
