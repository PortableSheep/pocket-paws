(function () {
  "use strict";

  const { categories, palettes, transformDefaults, transformRanges, defaultState, validateState, migrateLegacyState, migratePreviousState, randomize, render } = window.Avatar;
  const storageKey = "pocket-paws-v1";
  const $ = (selector) => document.querySelector(selector);
  let noticeTimer;
  let state = defaultState();
  let saved = [];
  let selected = "fur";
  let storageAvailable = true;

  function track(event) {
    if (!window.PocketPawsAnalytics) return;
    try {
      window.PocketPawsAnalytics.track(event);
    } catch (error) {
      console.warn("Could not record analytics event:", error);
    }
  }

  function notify(message, persistent = false) {
    clearTimeout(noticeTimer);
    const notice = $("#saves-dialog").open ? $("#dialog-notice") : $("#notice");
    notice.textContent = message;
    notice.hidden = false;
    if (!persistent) noticeTimer = setTimeout(() => { notice.hidden = true; }, 4000);
  }

  function readStorage() {
    try {
      const legacy = localStorage.getItem("little-persona-v1");
      $("#legacy-notice").hidden = !legacy;
      const raw = localStorage.getItem(storageKey);
      if (!raw) {
        if (legacy) notify("Earlier human character saves are preserved but aren't shown in this cat maker.", true);
        return;
      }
      const data = JSON.parse(raw);
      if (!data || ![1, 2, 3].includes(data.version) || !Array.isArray(data.saves)) throw new Error("Invalid saved data");
      const readState = data.version === 1 ? migrateLegacyState : data.version === 2 ? migratePreviousState : validateState;
      const draft = readState(data.draft);
      const ids = new Set();
      const entries = data.saves.map((entry) => {
        if (!entry || typeof entry.id !== "string" || !entry.id || ids.has(entry.id) ||
            typeof entry.name !== "string" || !entry.name.trim() || entry.name.length > 60) {
          throw new Error("Invalid saved character");
        }
        ids.add(entry.id);
        return { id: entry.id, name: entry.name, state: readState(entry.state) };
      });
      state = draft;
      saved = entries;
    } catch (error) {
      storageAvailable = false;
      notify("Saved data could not be read. Saving is disabled to protect it; you can still create and download.", true);
      console.error("Could not read character saves:", error);
    }
  }

  function persist(nextSaved = saved) {
    if (!storageAvailable) {
      notify("Saving is unavailable to protect existing data. You can still download your character.", true);
      return false;
    }
    try {
      localStorage.setItem(storageKey, JSON.stringify({ version: 3, draft: state, saves: nextSaved }));
      return true;
    } catch (error) {
      notify("Could not save in this browser. Your current character can still be downloaded.", true);
      console.error("Could not save character:", error);
      return false;
    }
  }

  function updatePreview() {
    $("#preview").innerHTML = render(state);
  }

  function changed() {
    updatePreview();
    return persist();
  }

  function renderCategories() {
    const container = $("#categories");
    container.replaceChildren();
    for (const category of categories) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "category";
      button.setAttribute("aria-pressed", String(selected === category.id));
      const icon = document.createElement("span");
      icon.className = "category-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = category.icon;
      button.append(icon, document.createTextNode(category.label));
      button.addEventListener("click", () => {
        selected = category.id;
        renderEditor();
        const active = [...container.children].find((item) => item.getAttribute("aria-pressed") === "true");
        if (active) active.focus({ preventScroll: true });
      });
      container.append(button);
    }
  }

  function renderOptions(category) {
    const container = $("#options");
    $("#category-title").textContent = category.label === "Extras" ? "A little extra" : `Pick your ${category.label.toLowerCase()}`;
    $("#option-count").textContent = `${category.options.length} OPTIONS`;
    container.replaceChildren();
    category.options.forEach((name, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "option";
      button.setAttribute("aria-label", name);
      button.setAttribute("aria-pressed", String(state[selected].option === index));
      const thumbnailState = structuredClone(state);
      thumbnailState[selected].option = index;
      const preview = document.createElement("span");
      preview.className = "option-preview";
      preview.setAttribute("aria-hidden", "true");
      const crop = selected === "accessory" && ["Headband", "Bow headband", "Earmuffs"].includes(name) ? "50 30 300 250" :
        { ears: "60 35 280 280", otherEar: "60 35 280 280", earDetail: "45 55 310 310", hair: "60 40 280 280", eyes: "90 130 220 220", otherEye: "90 130 220 220", eyeRight: "90 130 220 220", brows: "90 110 220 220", mouth: "120 180 160 160", cheeks: "90 150 220 220", accessory: "210 40 170 170", hat: "60 0 280 280", horns: "65 15 270 270", held: "260 265 130 130", companion: "285 30 110 110" }[selected];
      preview.innerHTML = crop ? render(thumbnailState).replace('viewBox="0 0 400 400"', `viewBox="${crop}"`) : render(thumbnailState);
      const label = document.createElement("span");
      label.className = "option-name";
      label.textContent = name;
      button.append(preview, label);
      button.addEventListener("click", () => {
        state[selected].option = index;
        changed();
        renderOptions(category);
        renderColors();
        container.children[index].focus({ preventScroll: true });
      });
      container.append(button);
    });
  }

  function renderColors() {
    const container = $("#colors");
    const category = categories.find((item) => item.id === selected);
    $("#color-section").hidden = category.noColor || (category.options[0] === "None" && state[selected].option === 0) ||
      (selected === "eyeRight" && state.eyeRight.option === 0);
    $("#color-title").textContent = selected === "eyeRight" ? "Choose the right eye color" : "Choose a color";
    container.replaceChildren();
    palettes[selected].forEach((color, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "color";
      button.style.backgroundColor = color;
      button.setAttribute("aria-label", `Color ${index + 1} of ${palettes[selected].length}`);
      button.setAttribute("aria-pressed", String(state[selected].color === color));
      button.addEventListener("click", () => {
        state[selected].color = color;
        changed();
        renderOptions(categories.find((category) => category.id === selected));
        renderColors();
        container.children[index].focus({ preventScroll: true });
      });
      container.append(button);
    });
  }

  function renderAdjustments(category) {
    const section = $("#adjust-section");
    section.hidden = !category.adjustable;
    if (!category.adjustable) return;
    const container = $("#adjustments");
    container.replaceChildren();
    const labels = { x: "Move left / right", y: "Move up / down", scale: "Size", rotation: "Rotation" };
    for (const [key, [min, max]] of Object.entries(transformRanges)) {
      const label = document.createElement("label");
      label.className = "adjustment";
      label.append(document.createTextNode(labels[key]));
      const output = document.createElement("output");
      const input = document.createElement("input");
      input.type = "range";
      input.min = min;
      input.max = max;
      input.value = state[selected].transform[key];
      input.setAttribute("aria-label", `${labels[key]} ${category.label.toLowerCase()}`);
      const updateOutput = () => { output.value = `${input.value}${key === "scale" ? "%" : key === "rotation" ? "°" : ""}`; };
      updateOutput();
      input.addEventListener("input", () => {
        state[selected].transform[key] = Number(input.value);
        updateOutput();
        changed();
      });
      input.addEventListener("change", () => renderOptions(category));
      label.append(output, input);
      container.append(label);
    }
  }

  function renderEditor() {
    const category = categories.find((item) => item.id === selected);
    renderCategories();
    renderOptions(category);
    renderColors();
    renderAdjustments(category);
  }

  function renderSaves() {
    const list = $("#save-list");
    list.replaceChildren();
    if (!saved.length) {
      const empty = document.createElement("p");
      empty.className = "empty-saves";
      empty.textContent = "No saved characters yet. Make something you love!";
      list.append(empty);
      return;
    }
    for (const entry of saved) {
      const row = document.createElement("div");
      row.className = "save-item";
      const name = document.createElement("span");
      name.className = "save-name";
      name.textContent = entry.name;
      row.append(name);
      function action(label, callback) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "text-button";
        button.textContent = label;
        button.setAttribute("aria-label", `${label} ${entry.name}`);
        button.addEventListener("click", callback);
        row.append(button);
      }
      action("Load", () => {
        state = validateState(entry.state);
        const persisted = changed();
        renderEditor();
        $("#saves-dialog").close();
        if (persisted) notify(`Loaded ${entry.name}.`);
        else notify("Character loaded, but the current draft could not be saved.", true);
      });
      action("Rename", () => {
        const name = prompt("Rename this character:", entry.name);
        if (name === null) return;
        const trimmed = name.trim();
        if (!trimmed || trimmed.length > 60) {
          notify("Choose a name between 1 and 60 characters.");
          return;
        }
        const next = saved.map((item) => item.id === entry.id ? { ...item, name: trimmed } : item);
        if (persist(next)) { saved = next; renderSaves(); }
      });
      action("Delete", () => {
        if (!confirm(`Delete "${entry.name}" from this browser?`)) return;
        const next = saved.filter((item) => item.id !== entry.id);
        if (persist(next)) { saved = next; renderSaves(); }
      });
      list.append(row);
    }
  }

  async function makePng() {
    let url;
    try {
      const svg = new Blob([render(state)], { type: "image/svg+xml;charset=utf-8" });
      url = URL.createObjectURL(svg);
      const image = new Image();
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = () => reject(new Error("Could not render character image"));
        image.src = url;
      });
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 1200;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas unavailable");
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      return await new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("PNG encoding failed")), "image/png"));
    } finally {
      if (url) URL.revokeObjectURL(url);
    }
  }

  async function download() {
    try {
      const png = await makePng();
      const pngUrl = URL.createObjectURL(png);
      const link = document.createElement("a");
      link.href = pngUrl;
      link.download = "pocket-paws.png";
      document.body.append(link);
      link.click();
      track("download_png");
      link.remove();
      setTimeout(() => URL.revokeObjectURL(pngUrl), 1000);
      notify("Your character is ready to download.");
    } catch (error) {
      console.error("Could not export character:", error);
      notify("Couldn't export your image. Please try again in a supported browser.", true);
    }
  }

  async function share() {
    try {
      const png = await makePng();
      const file = new File([png], "pocket-paws.png", { type: "image/png" });
      if (!navigator.canShare({ files: [file] })) throw new Error("Sharing images is unavailable");
      await navigator.share({ files: [file], title: "My Pocket Paws cat" });
      track("share_cat");
    } catch (error) {
      if (error.name === "AbortError") return;
      console.error("Could not share character:", error);
      notify("Couldn't share your image. You can still download it.", true);
    }
  }

  $("#reset-part").addEventListener("click", () => {
    state[selected].transform = transformDefaults();
    changed();
    renderEditor();
    $("#reset-part").focus();
  });
  $("#random-items").addEventListener("click", () => {
    state = randomize(state, false);
    changed();
    renderEditor();
  });
  $("#random-all").addEventListener("click", () => {
    state = randomize(state, true);
    changed();
    renderEditor();
    track("shuffle_all");
  });
  $("#reset-all").addEventListener("click", () => {
    if (!confirm("Reset your current character? Saved characters won't be affected.")) return;
    state = defaultState();
    changed();
    renderEditor();
  });
  $("#download").addEventListener("click", download);
  const shareButton = $("#share");
  if (typeof navigator.share === "function" && typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [new File([], "pocket-paws.png", { type: "image/png" })] })) {
    shareButton.hidden = false;
    shareButton.addEventListener("click", share);
  }
  for (const id of ["#save-open", "#saves-open"]) {
    $(id).addEventListener("click", () => { renderSaves(); $("#saves-dialog").showModal(); });
  }
  $("#saves-close").addEventListener("click", () => $("#saves-dialog").close());
  $("#save-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = $("#save-name");
    const name = input.value.trim();
    if (!name) { notify("Give your character a name first."); return; }
    const entry = { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, name, state: validateState(state) };
    const next = [...saved, entry];
    if (persist(next)) {
      saved = next;
      track("save_cat");
      input.value = "";
      renderSaves();
      notify(`Saved ${name} in this browser.`);
    }
  });

  readStorage();
  updatePreview();
  renderEditor();
})();
