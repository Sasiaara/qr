const urlInput = document.getElementById("urlInput");
const generateBtn = document.getElementById("generateBtn");
const downloadBtn = document.getElementById("downloadBtn");
const qrWrapper = document.getElementById("qr-wrapper");
const qrContainer = document.getElementById("qrcode");
const errorMsg = document.getElementById("errorMsg");
const installBtn = document.getElementById("installBtn");

function generateQR() {
  const link = urlInput.value.trim();

  if (!link) {
    errorMsg.style.display = "block";
    qrWrapper.style.display = "none";
    downloadBtn.style.display = "none";
    return;
  }

  errorMsg.style.display = "none";
  qrContainer.innerHTML = "";

  new QRCode(qrContainer, {
    text: link,
    width: 220,
    height: 220,
    colorDark: "#000000",
    colorLight: "#ffffff",
    correctLevel: QRCode.CorrectLevel.M
  });

  qrWrapper.style.display = "flex";
  downloadBtn.style.display = "block";
}

generateBtn.addEventListener("click", generateQR);

urlInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    generateQR();
  }
});

downloadBtn.addEventListener("click", () => {
  const canvas = qrContainer.querySelector("canvas");
  const img = qrContainer.querySelector("img");

  const padding = 20;
  const exportCanvas = document.createElement("canvas");
  const ctx = exportCanvas.getContext("2d");

  if (canvas) {
    exportCanvas.width = canvas.width + padding * 2;
    exportCanvas.height = canvas.height + padding * 2;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
    ctx.drawImage(canvas, padding, padding);
    triggerDownload(exportCanvas.toDataURL("image/png"));
  } else if (img && img.src) {
    triggerDownload(img.src);
  }
});

function triggerDownload(dataUrl) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = "qrcode.png";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// Service Worker Registration
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .then(() => console.log("Service Worker Registered"))
      .catch((err) => console.error("SW Registration failed:", err));
  });
}

// Install Prompt Handling
let deferredPrompt;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.style.display = "block";
});

installBtn.addEventListener("click", async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  if (outcome === "accepted") {
    installBtn.style.display = "none";
  }
  deferredPrompt = null;
});