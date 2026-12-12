// Genesis AI Diagnostics — the image stays in the visitor's browser until the
// compressed photo is sent to the private Vercel function for one-time analysis.
(() => {
  const form = document.querySelector("#diagnostic-form");
  if (!form) return;
  const fileInput = document.querySelector("#issue-photo");
  const uploadZone = document.querySelector("#upload-zone");
  const previewWrap = document.querySelector("#photo-preview");
  const previewImage = document.querySelector("#photo-preview-image");
  const fileName = document.querySelector("#photo-file-name");
  const removePhoto = document.querySelector("#remove-photo");
  const submitButton = document.querySelector("#diagnostic-submit");
  const statusNode = document.querySelector("#diagnostic-status");
  const results = document.querySelector("#diagnostic-results");
  const detailsInput = document.querySelector("#issue-details");
  const detailsCount = document.querySelector("#details-count");
  const shareButton = document.querySelector("#share-report");
  const copyButton = document.querySelector("#copy-report");
  const shareNote = document.querySelector("#share-note");
  let compressedPhoto = null;
  let previewUrl = null;
  let currentAssessment = null;
  let currentReport = "";

  const setStatus = (message, kind = "") => {
    statusNode.textContent = message;
    statusNode.className = "diagnostic-status" + (kind ? " is-" + kind : "");
  };

  const clearPhoto = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = null;
    compressedPhoto = null;
    fileInput.value = "";
    previewImage.removeAttribute("src");
    previewWrap.hidden = true;
    uploadZone.classList.remove("has-photo");
    document.querySelector("#upload-label").hidden = false;
  };

  const showPhoto = async (file) => {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) {
      clearPhoto();
      setStatus("Please choose a JPG, PNG or WEBP image. HEIC photos may need to be saved as JPG first.", "error");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      clearPhoto();
      setStatus("That photo is larger than 10 MB. Choose a smaller image or take a new photo.", "error");
      return;
    }
    try {
      setStatus("Preparing your photo…", "working");
      const bitmap = await createImageBitmap(file);
      const maxSide = 1440;
      const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d", { alpha: false });
      if (!context) throw new Error("Photo processing is not available in this browser.");
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close?.();
      const toBlob = (quality) => new Promise((resolve, reject) => {
        canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Could not prepare this photo.")), "image/jpeg", quality);
      });
      let blob = await toBlob(0.78);
      if (blob.size > 2.35 * 1024 * 1024) blob = await toBlob(0.62);
      if (blob.size > 2.5 * 1024 * 1024) throw new Error("This photo is still too large. Please take a closer, smaller photo.");
      compressedPhoto = new File([blob], "genesis-plumbing-photo.jpg", { type: "image/jpeg", lastModified: Date.now() });
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      previewUrl = URL.createObjectURL(blob);
      previewImage.src = previewUrl;
      fileName.textContent = file.name || "Plumbing issue photo";
      previewWrap.hidden = false;
      document.querySelector("#upload-label").hidden = true;
      uploadZone.classList.add("has-photo");
      setStatus("Photo ready. Add the details below, then start your free assessment.");
    } catch (error) {
      clearPhoto();
      setStatus(error.message || "We couldn't read this photo. Please try another image.", "error");
    }
  };

  fileInput.addEventListener("change", () => showPhoto(fileInput.files?.[0]));
  removePhoto.addEventListener("click", () => {
    clearPhoto();
    setStatus("Photo removed. Choose another photo to continue.");
  });
  ["dragenter", "dragover"].forEach((eventName) => uploadZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    uploadZone.classList.add("is-dragging");
  }));
  ["dragleave", "drop"].forEach((eventName) => uploadZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    uploadZone.classList.remove("is-dragging");
  }));
  uploadZone.addEventListener("drop", (event) => {
    const file = event.dataTransfer?.files?.[0];
    if (!file) return;
    try {
      const transfer = new DataTransfer();
      transfer.items.add(file);
      fileInput.files = transfer.files;
    } catch (_) { /* Preview still works even if the browser blocks setting files. */ }
    showPhoto(file);
  });
  detailsInput.addEventListener("input", () => { detailsCount.textContent = String(detailsInput.value.length); });

  const fillList = (selector, items, emptyText) => {
    const list = document.querySelector(selector);
    list.replaceChildren();
    const safeItems = Array.isArray(items) ? items.filter(item => typeof item === "string" && item.trim()) : [];
    (safeItems.length ? safeItems : [emptyText]).forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      list.append(li);
    });
  };

  const makeReport = (assessment) => {
    const name = document.querySelector("#visitor-name").value.trim();
    const area = document.querySelector("#property-area").value.trim();
    const location = document.querySelector("#issue-location").value;
    const type = document.querySelector("#issue-type").value;
    const details = detailsInput.value.trim();
    const lines = [
      "GENESIS BEST SERVICE — AI-ASSISTED PLUMBING FIRST LOOK",
      "Please help me review this issue. This is a preliminary photo assessment, not a confirmed diagnosis.",
      "",
      "Name: " + (name || "Not provided"),
      "Property area: " + area,
      "Problem location: " + location,
      "What I noticed: " + type,
      ...(details ? ["Extra details: " + details] : []),
      "",
      "ASSESSMENT: " + (assessment.issue_title || "Plumbing issue review"),
      "URGENCY: " + String(assessment.urgency || "review").toUpperCase(),
      "Urgency reason: " + (assessment.urgency_reason || ""),
      "Summary: " + (assessment.summary || ""),
      "",
      "VISIBLE OBSERVATIONS:",
      ...(assessment.visible_observations || []).map(item => "• " + item),
      "",
      "POSSIBLE CAUSES (NOT CONFIRMED):",
      ...(assessment.possible_causes || []).map(item => "• " + item.cause + " (" + item.likelihood + "): " + item.explanation),
      "",
      "SAFE NEXT STEPS:",
      ...(assessment.safe_next_steps || []).map(item => "• " + item),
      "",
      "What a plumber should check: " + (assessment.professional_check || ""),
      "Safety note: " + (assessment.safety_notice || ""),
      "",
      "Please help me understand the next step. Thank you."
    ];
    return lines.join("\n");
  };

  const renderAssessment = (assessment) => {
    currentAssessment = assessment;
    document.querySelector("#result-title").textContent = assessment.is_plumbing_related ? (assessment.issue_title || "Preliminary plumbing assessment") : "We couldn't confirm a plumbing issue from this photo";
    document.querySelector("#result-summary").textContent = assessment.summary || "The photo gives us a starting point, but a plumber may need more information.";
    const urgency = document.querySelector("#result-urgency");
    urgency.textContent = String(assessment.urgency || "routine").replaceAll("_", " ").toUpperCase();
    urgency.dataset.level = assessment.urgency || "routine";
    document.querySelector("#result-urgency-reason").textContent = assessment.urgency_reason || "A plumber should confirm how quickly this needs attention.";
    fillList("#result-observations", assessment.visible_observations, "No clear plumbing features could be identified from this photo.");
    fillList("#result-next-steps", assessment.safe_next_steps, "Ask a qualified plumber to assess the issue before attempting a repair.");
    const causes = document.querySelector("#result-causes");
    causes.replaceChildren();
    const causeItems = Array.isArray(assessment.possible_causes) ? assessment.possible_causes : [];
    if (!causeItems.length) {
      const p = document.createElement("p");
      p.className = "result-summary";
      p.textContent = "The image does not provide enough evidence to suggest a likely cause.";
      causes.append(p);
    } else {
      causeItems.forEach((item) => {
        const card = document.createElement("article");
        card.className = "cause-item";
        const heading = document.createElement("strong");
        heading.textContent = item.cause || "Possible cause";
        const explanation = document.createElement("p");
        explanation.textContent = item.explanation || "A plumber will need to confirm this.";
        const likelihood = document.createElement("small");
        likelihood.textContent = "POSSIBILITY: " + String(item.likelihood || "uncertain").toUpperCase();
        card.append(heading, explanation, likelihood);
        causes.append(card);
      });
    }
    document.querySelector("#result-professional-check").textContent = assessment.professional_check || "A plumber should inspect the source and surrounding pipework.";
    document.querySelector("#result-safety-notice").textContent = assessment.safety_notice || "Do not attempt work that could expose you to water, electricity or sewage.";
    currentReport = makeReport(assessment);
    results.hidden = false;
    results.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!compressedPhoto) {
      setStatus("Add a clear photo of the plumbing issue before continuing.", "error");
      fileInput.focus();
      return;
    }
    if (!form.reportValidity()) return;
    if (!document.querySelector("#photo-consent").checked) {
      setStatus("Please agree to the photo assessment before continuing.", "error");
      return;
    }
    submitButton.disabled = true;
    submitButton.querySelector(".submit-label").textContent = "Analysing your photo…";
    results.hidden = true;
    setStatus("Looking for visible clues in your photo. This can take a few seconds.", "working");
    try {
      const imageDataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("We couldn't prepare your photo. Please try again."));
        reader.readAsDataURL(compressedPhoto);
      });
      const payload = {
        imageDataUrl,
        issueLocation: document.querySelector("#issue-location").value,
        issueType: document.querySelector("#issue-type").value,
        issueDetails: detailsInput.value.trim(),
        website: form.elements.website.value
      };
      const response = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "The assessment could not be completed. Please try again.");
      if (!data.assessment) throw new Error("The assessment returned an incomplete result. Please try again.");
      renderAssessment(data.assessment);
      setStatus("Your first-look report is ready. Send it to Genesis for free WhatsApp guidance.");
    } catch (error) {
      setStatus(error.message || "Something went wrong. Please try again or contact Genesis on WhatsApp.", "error");
    } finally {
      submitButton.disabled = false;
      submitButton.querySelector(".submit-label").textContent = "Analyse my plumbing photo";
    }
  });

  shareButton.addEventListener("click", async () => {
    if (!currentAssessment || !currentReport) return;
    const shareText = currentReport + "\n\nGenesis Best Service · 062 022 3129";
    try {
      if (compressedPhoto && navigator.share && navigator.canShare?.({ files: [compressedPhoto] })) {
        await navigator.share({ title: "Genesis Best Service plumbing assessment", text: shareText, files: [compressedPhoto] });
        shareNote.textContent = "Share sheet opened. Choose WhatsApp and send the photo with the report to Genesis.";
        return;
      }
      const url = "https://wa.me/27620223129?text=" + encodeURIComponent(shareText + "\n\nI will attach my plumbing photo here.");
      window.open(url, "_blank", "noopener,noreferrer");
      shareNote.textContent = "WhatsApp opened with the full report. Please attach your plumbing photo in the chat before sending.";
    } catch (error) {
      if (error?.name === "AbortError") shareNote.textContent = "Sharing was cancelled. Your report is still here whenever you're ready.";
      else shareNote.textContent = "WhatsApp could not be opened. Copy the report and send it with your photo to 062 022 3129.";
    }
  });

  copyButton.addEventListener("click", async () => {
    if (!currentReport) return;
    try {
      await navigator.clipboard.writeText(currentReport);
      copyButton.textContent = "Copied ✓";
    } catch (_) {
      const helper = document.createElement("textarea");
      helper.value = currentReport;
      helper.style.position = "fixed";
      helper.style.opacity = "0";
      document.body.append(helper);
      helper.select();
      const copied = document.execCommand("copy");
      helper.remove();
      copyButton.textContent = copied ? "Copied ✓" : "Copy not available";
    }
    window.setTimeout(() => { copyButton.textContent = "Copy report"; }, 2200);
  });

  document.querySelector("#start-again").addEventListener("click", () => {
    results.hidden = true;
    currentAssessment = null;
    currentReport = "";
    clearPhoto();
    form.reset();
    detailsCount.textContent = "0";
    setStatus("Your photo is resized in your browser before analysis. No account required.");
    document.querySelector("#diagnose").scrollIntoView({ behavior: "smooth", block: "start" });
  });
})();
