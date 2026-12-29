/* Ocean Gallery interactions: cards, filters, journal, modal, form, theme, local storage. */
(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const zoneNames = {surface:"Поверхность", reef:"Риф", deep:"Глубина"};
  const pictures = {surface:"assets/images/dolphin.webp", reef:"assets/images/turtle.webp", deep:"assets/images/anglerfish.webp"};
  const initial = [
    {id:"dolphin",name:"Дельфин",zone:"surface",depth:200,size:"Крупный",description:"Умный обитатель верхних слоёв океана.",image:"assets/images/dolphin.webp",active:true},
    {id:"turtle",name:"Морская черепаха",zone:"reef",depth:80,size:"Крупный",description:"Путешественница тёплых вод и коралловых рифов.",image:"assets/images/turtle.webp",active:true},
    {id:"manta",name:"Скат манта",zone:"surface",depth:1000,size:"Крупный",description:"Плавно скользит в толще открытого океана.",image:"assets/images/manta.webp",active:true},
    {id:"jellyfish",name:"Медуза",zone:"deep",depth:500,size:"Малый",description:"Полупрозрачная странница сумеречных вод.",image:"assets/images/jellyfish.webp",active:true},
    {id:"octopus",name:"Осьминог",zone:"reef",depth:200,size:"Средний",description:"Мастер маскировки среди подводных укрытий.",image:"assets/images/octopus.webp",active:true},
    {id:"seahorse",name:"Морской конёк",zone:"reef",depth:30,size:"Малый",description:"Крошечный обитатель зарослей морской травы.",image:"assets/images/seahorse.webp",active:true},
    {id:"whale",name:"Кит",zone:"surface",depth:900,size:"Крупный",description:"Величественный исследователь океанских просторов.",image:"assets/images/whale.webp",active:true},
    {id:"anglerfish",name:"Удильщик",zone:"deep",depth:3000,size:"Средний",description:"Светящийся охотник глубинной зоны.",image:"assets/images/anglerfish.webp",active:true}
  ];
  const grid = $("#gallery-grid"), tbody = $("#journal-body"), search = $("#gallery-search");
  const form = $("#observation-form"), submit = $("#submit-observation"), message = $("#form-message");
  const dialog = $("#creature-dialog");
  let records = initial.slice(), filter = "all", selectedId = null, dialogId = null;
  try {
    const saved = JSON.parse(localStorage.getItem("ocean-gallery-records") || "[]");
    if (Array.isArray(saved)) records = records.concat(saved.filter((item) => item && typeof item.name === "string" && zoneNames[item.zone]).slice(0, 40));
  } catch (error) { /* Storage is optional when the browser blocks it. */ }
  function save() {
    try { localStorage.setItem("ocean-gallery-records", JSON.stringify(records.filter((item) => !initial.some((base) => base.id === item.id)))); }
    catch (error) { /* Gallery remains usable without local storage. */ }
  }
  function el(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  }
  function visibleRecords() {
    const term = search.value.trim().toLocaleLowerCase("ru");
    return records.filter((item) => item.active && (filter === "all" || item.zone === filter) && item.name.toLocaleLowerCase("ru").includes(term));
  }
  function renderGallery() {
    grid.replaceChildren();
    visibleRecords().forEach((item) => {
      const card = el("article", "creature-card");
      card.dataset.id = item.id;
      const open = el("button", "creature-card__open");
      open.type = "button";
      open.setAttribute("aria-label", "Открыть описание: " + item.name);
      const img = el("img", "creature-card__image");
      img.src = item.image; img.alt = "Иллюстрация: " + item.name; img.width = 640; img.height = 390; img.loading = "lazy";
      const body = el("span", "creature-card__body");
      body.append(el("span", "creature-card__tag", zoneNames[item.zone]), el("span", "creature-card__title", item.name), el("span", "creature-card__summary", item.description));
      open.append(img, body);
      card.append(open);
      if (!initial.some((base) => base.id === item.id)) {
        const remove = el("button", "creature-card__delete", "×");
        remove.type = "button"; remove.setAttribute("aria-label", "Удалить " + item.name);
        card.append(remove);
      }
      grid.append(card);
    });
    $("#empty-state").hidden = grid.children.length > 0;
    $("#creature-count").textContent = String(records.filter((item) => item.active).length);
  }
  function renderTable() {
    tbody.replaceChildren();
    records.forEach((item) => {
      const row = el("tr", item.id === selectedId ? "is-selected" : "");
      row.dataset.id = item.id;
      const values = [item.name, zoneNames[item.zone], "0–" + item.depth + " м", item.size];
      values.forEach((value) => row.append(el("td", "", value)));
      const statusCell = el("td");
      statusCell.append(el("span", item.active ? "status" : "status status--off", item.active ? "Активно" : "Скрыто"));
      const actionCell = el("td");
      const action = el("button", "row-action", item.active ? "Скрыть" : "Показать");
      action.type = "button"; action.setAttribute("aria-label", (item.active ? "Скрыть " : "Показать ") + item.name);
      actionCell.append(action);
      row.append(statusCell, actionCell); tbody.append(row);
    });
  }
  function refresh() { renderGallery(); renderTable(); }
  $(".filter-group").addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;
    filter = button.dataset.filter;
    document.querySelectorAll("[data-filter]").forEach((item) => {
      const current = item === button;
      item.classList.toggle("is-active", current);
      item.setAttribute("aria-pressed", String(current));
    });
    renderGallery();
  });
  search.addEventListener("input", renderGallery);
  grid.addEventListener("click", (event) => {
    const card = event.target.closest(".creature-card");
    if (!card) return;
    if (event.target.closest(".creature-card__delete")) {
      const item = records.find((entry) => entry.id === card.dataset.id);
      if (item) {
        records = records.filter((entry) => entry.id !== item.id);
        card.remove(); save(); refresh();
        $("#journal-feedback").textContent = "Находка «" + item.name + "» удалена.";
      }
    } else if (event.target.closest(".creature-card__open")) {
      openDialog(card.dataset.id);
    }
  });
  tbody.addEventListener("click", (event) => {
    const row = event.target.closest("tr");
    if (!row) return;
    const item = records.find((entry) => entry.id === row.dataset.id);
    if (!item) return;
    if (event.target.closest(".row-action")) {
      item.active = !item.active;
      save(); refresh();
      $("#journal-feedback").textContent = item.name + (item.active ? " показан в галерее." : " скрыт из галереи.");
    } else {
      selectedId = item.id; renderTable();
      $("#journal-feedback").textContent = "Выбрано наблюдение: " + item.name + ".";
    }
  });
  function openDialog(id) {
    const item = records.find((entry) => entry.id === id);
    if (!item) return;
    dialogId = id;
    $("#dialog-image").src = item.image;
    $("#dialog-image").alt = "Иллюстрация: " + item.name;
    $("#dialog-zone").textContent = zoneNames[item.zone];
    $("#dialog-title").textContent = item.name;
    $("#dialog-description").textContent = item.description;
    $("#dialog-depth").textContent = "Глубина: до " + item.depth + " м";
    if (!dialog.open) dialog.showModal();
  }
  function moveDialog(step) {
    const list = visibleRecords();
    const index = list.findIndex((item) => item.id === dialogId);
    if (index >= 0 && list.length) openDialog(list[(index + step + list.length) % list.length].id);
  }
  $("#dialog-close").addEventListener("click", () => dialog.close());
  $("#dialog-prev").addEventListener("click", () => moveDialog(-1));
  $("#dialog-next").addEventListener("click", () => moveDialog(1));
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  document.addEventListener("keydown", (event) => {
    if (!dialog.open) return;
    if (event.key === "ArrowLeft") moveDialog(-1);
    else if (event.key === "ArrowRight") moveDialog(1);
  });
  const themeToggle = $("#theme-toggle");
  function setTheme(light) {
    document.body.classList.toggle("theme-light", light);
    document.body.classList.toggle("theme-dark", !light);
    themeToggle.querySelector("span").textContent = light ? "Тёмная тема" : "Светлая тема";
    themeToggle.setAttribute("aria-label", light ? "Включить тёмную тему" : "Включить светлую тему");
    themeToggle.firstChild.textContent = light ? "☾ " : "☀ ";
    try { localStorage.setItem("ocean-gallery-theme", light ? "light" : "dark"); } catch (error) { /* Optional preference. */ }
  }
  try { setTheme(localStorage.getItem("ocean-gallery-theme") === "light"); } catch (error) { setTheme(false); }
  themeToggle.addEventListener("click", () => setTheme(!document.body.classList.contains("theme-light")));
  function valid() {
    const name = $("#creature-name").value.trim();
    const email = $("#creature-email").value.trim();
    const depth = Number($("#creature-depth").value);
    const zone = $("#creature-zone").value;
    const description = $("#creature-description").value.trim();
    return name.length >= 2 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
      $("#creature-depth").value !== "" && depth >= 0 && depth <= 3000 &&
      Boolean(zoneNames[zone]) && description.length >= 10 && $("#creature-consent").checked;
  }
  form.addEventListener("input", () => {
    submit.disabled = !valid();
    message.classList.remove("is-error", "is-success");
    message.textContent = submit.disabled ? "Заполните обязательные поля, чтобы добавить находку." : "Всё готово — можно добавить находку.";
  });
  form.addEventListener("change", () => { submit.disabled = !valid(); });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!valid()) {
      message.classList.remove("is-success"); message.classList.add("is-error");
      message.textContent = "Проверьте название, адрес почты, глубину, зону, описание и согласие.";
      submit.disabled = true;
      return;
    }
    const zone = $("#creature-zone").value;
    const item = {
      id:"custom-" + Date.now(), name:$("#creature-name").value.trim(), zone,
      depth:Number($("#creature-depth").value), size:form.querySelector('input[name="size"]:checked').value,
      description:$("#creature-description").value.trim(), image:pictures[zone], active:true
    };
    records.push(item); save(); refresh(); form.reset(); submit.disabled = true;
    message.classList.remove("is-error"); message.classList.add("is-success");
    message.textContent = "Находка «" + item.name + "» добавлена в галерею и журнал.";
    $("#journal-feedback").textContent = message.textContent;
  });
  refresh();
})();

