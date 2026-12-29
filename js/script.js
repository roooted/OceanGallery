/* Ocean Gallery: редактируемая логика; уменьшенная копия находится в script.min.js. */
(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  // Данные галереи и ссылки на элементы страницы.
  const zoneNames = { surface: "Поверхность", reef: "Риф", deep: "Глубина" };
  const pictures = {
    surface: "assets/images/dolphin.webp",
    reef: "assets/images/turtle.webp",
    deep: "assets/images/anglerfish.webp",
  };
  const initial = [
    {
      id: "dolphin",
      name: "Дельфин",
      zone: "surface",
      depth: 200,
      size: "Крупный",
      description: "Умный обитатель верхних слоёв океана.",
      image: "assets/images/dolphin.webp",
      active: true,
    },
    {
      id: "turtle",
      name: "Морская черепаха",
      zone: "reef",
      depth: 80,
      size: "Крупный",
      description: "Путешественница тёплых вод и коралловых рифов.",
      image: "assets/images/turtle.webp",
      active: true,
    },
    {
      id: "manta",
      name: "Скат манта",
      zone: "surface",
      depth: 300,
      size: "Крупный",
      description: "Плавно скользит в толще открытого океана.",
      image: "assets/images/manta.webp",
      active: true,
    },
    {
      id: "jellyfish",
      name: "Медуза",
      zone: "deep",
      depth: 1200,
      size: "Малый",
      description: "Полупрозрачная странница сумеречных вод.",
      image: "assets/images/jellyfish.webp",
      active: true,
    },
    {
      id: "octopus",
      name: "Осьминог",
      zone: "reef",
      depth: 150,
      size: "Средний",
      description: "Мастер маскировки среди подводных укрытий.",
      image: "assets/images/octopus.webp",
      active: true,
    },
    {
      id: "seahorse",
      name: "Морской конёк",
      zone: "reef",
      depth: 15,
      size: "Малый",
      description: "Крошечный обитатель зарослей морской травы.",
      image: "assets/images/seahorse.webp",
      active: true,
    },
    {
      id: "whale",
      name: "Кит",
      zone: "surface",
      depth: 700,
      size: "Крупный",
      description: "Величественный исследователь океанских просторов.",
      image: "assets/images/whale.webp",
      active: true,
    },
    {
      id: "anglerfish",
      name: "Удильщик",
      zone: "deep",
      depth: 2200,
      size: "Средний",
      description: "Светящийся охотник глубинной зоны.",
      image: "assets/images/anglerfish.webp",
      active: true,
    },
  ];
  const grid = $("#gallery-grid"),
    tbody = $("#journal-body");
  const form = $("#observation-form"),
    submit = $("#submit-observation"),
    message = $("#form-message");
  const dialog = $("#creature-dialog");
  let records = initial.slice(),
    selectedId = null,
    dialogId = null;
  // Локальное хранение пользовательских находок.
  try {
    const saved = JSON.parse(localStorage.getItem("ocean-gallery-records") || "[]");
    if (Array.isArray(saved))
      records = records.concat(
        saved
          .filter((item) => item && typeof item.name === "string" && zoneNames[item.zone])
          .slice(0, 40),
      );
  } catch (error) {
    /* Storage is optional when the browser blocks it. */
  }
  function save() {
    try {
      localStorage.setItem(
        "ocean-gallery-records",
        JSON.stringify(records.filter((item) => !initial.some((base) => base.id === item.id))),
      );
    } catch (error) {
      /* Gallery remains usable without local storage. */
    }
  }
  // Создание карточек и строк таблицы в порядке глубины.
  function el(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  }
  function visibleRecords() {
    return records
      .filter((item) => item.active)
      .sort((a, b) => a.depth - b.depth || a.name.localeCompare(b.name, "ru"));
  }
  function renderGallery() {
    grid.replaceChildren();
    const visible = visibleRecords();
    visible.forEach((item, index) => {
      const level = Math.min(7, Math.floor((index * 8) / visible.length));
      const card = el("article", "creature-card creature-card--depth-" + level);
      card.dataset.id = item.id;
      const open = el("button", "creature-card__open");
      open.type = "button";
      open.setAttribute("aria-label", "Открыть описание: " + item.name);
      const img = el("img", "creature-card__image");
      img.src = item.image;
      img.alt = "Иллюстрация: " + item.name;
      img.width = 640;
      img.height = 390;
      img.loading = "lazy";
      const body = el("span", "creature-card__body");
      body.append(
        el("span", "creature-card__tag", zoneNames[item.zone] + " · " + item.depth + " м"),
        el("span", "creature-card__title", item.name),
        el("span", "creature-card__summary", item.description),
      );
      open.append(img, body);
      card.append(open);
      if (!initial.some((base) => base.id === item.id)) {
        const remove = el("button", "creature-card__delete", "×");
        remove.type = "button";
        remove.setAttribute("aria-label", "Удалить " + item.name);
        card.append(remove);
      }
      grid.append(card);
    });
    $("#empty-state").hidden = grid.children.length > 0;
    $("#creature-count").textContent = String(records.filter((item) => item.active).length);
  }
  function renderTable() {
    tbody.replaceChildren();
    records
      .slice()
      .sort((a, b) => a.depth - b.depth)
      .forEach((item) => {
        const row = el("tr", item.id === selectedId ? "is-selected" : "");
        row.dataset.id = item.id;
        const values = [item.name, zoneNames[item.zone], item.depth + " м", item.size];
        values.forEach((value) => row.append(el("td", "", value)));
        const statusCell = el("td");
        const status = el(
          "button",
          item.active ? "status" : "status status--off",
          item.active ? "Активно" : "Скрыто",
        );
        status.type = "button";
        status.setAttribute("aria-label", (item.active ? "Скрыть " : "Показать ") + item.name);
        statusCell.append(status);
        row.append(statusCell);
        tbody.append(row);
      });
    $("#journal-total").textContent = "Всего наблюдений: " + records.length;
  }
  function refresh() {
    renderGallery();
    renderTable();
  }
  // Управление карточками и статусами наблюдений.
  grid.addEventListener("click", (event) => {
    const card = event.target.closest(".creature-card");
    if (!card) return;
    if (event.target.closest(".creature-card__delete")) {
      const item = records.find((entry) => entry.id === card.dataset.id);
      if (item) {
        records = records.filter((entry) => entry.id !== item.id);
        card.remove();
        save();
        refresh();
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
    if (event.target.closest(".status")) {
      item.active = !item.active;
      save();
      refresh();
      $("#journal-feedback").textContent =
        item.name + (item.active ? " показан в галерее." : " скрыт из галереи.");
    } else {
      selectedId = item.id;
      renderTable();
      $("#journal-feedback").textContent = "Выбрано наблюдение: " + item.name + ".";
    }
  });
  // Просмотр обитателей в модальном окне.
  function openDialog(id) {
    const item = records.find((entry) => entry.id === id);
    if (!item) return;
    dialogId = id;
    $("#dialog-image").src = item.image;
    $("#dialog-image").alt = "Иллюстрация: " + item.name;
    $("#dialog-zone").textContent = zoneNames[item.zone];
    $("#dialog-title").textContent = item.name;
    $("#dialog-description").textContent = item.description;
    $("#dialog-depth").textContent = "Глубина наблюдения: " + item.depth + " м";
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
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  document.addEventListener("keydown", (event) => {
    if (!dialog.open) return;
    if (event.key === "ArrowLeft") moveDialog(-1);
    else if (event.key === "ArrowRight") moveDialog(1);
  });
  // Переключение темы с сохранением предпочтения.
  const themeToggle = $("#theme-toggle");
  function setTheme(light) {
    document.body.classList.toggle("theme-light", light);
    document.body.classList.toggle("theme-dark", !light);
    themeToggle.querySelector("span").textContent = light ? "Тёмная тема" : "Светлая тема";
    themeToggle.setAttribute(
      "aria-label",
      light ? "Включить тёмную тему" : "Включить светлую тему",
    );
    themeToggle.firstChild.textContent = light ? "☾ " : "☀ ";
    try {
      localStorage.setItem("ocean-gallery-theme", light ? "light" : "dark");
    } catch (error) {
      /* Optional preference. */
    }
  }
  try {
    setTheme(localStorage.getItem("ocean-gallery-theme") === "light");
  } catch (error) {
    setTheme(false);
  }
  themeToggle.addEventListener("click", () =>
    setTheme(!document.body.classList.contains("theme-light")),
  );
  // Проверка формы и добавление новой находки.
  function valid() {
    const name = $("#creature-name").value.trim();
    const email = $("#creature-email").value.trim();
    const depth = Number($("#creature-depth").value);
    const zone = $("#creature-zone").value;
    const description = $("#creature-description").value.trim();
    return (
      name.length >= 2 &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
      $("#creature-depth").value !== "" &&
      depth >= 0 &&
      depth <= 3000 &&
      Boolean(zoneNames[zone]) &&
      description.length >= 10 &&
      $("#creature-consent").checked
    );
  }
  form.addEventListener("input", () => {
    submit.disabled = !valid();
    message.classList.remove("is-error", "is-success");
    message.textContent = submit.disabled
      ? "Заполните обязательные поля, чтобы добавить находку."
      : "Всё готово — можно добавить находку.";
  });
  form.addEventListener("change", () => {
    submit.disabled = !valid();
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!valid()) {
      message.classList.remove("is-success");
      message.classList.add("is-error");
      message.textContent = "Проверьте название, адрес почты, глубину, зону, описание и согласие.";
      submit.disabled = true;
      return;
    }
    const zone = $("#creature-zone").value;
    const item = {
      id: "custom-" + Date.now(),
      name: $("#creature-name").value.trim(),
      zone,
      depth: Number($("#creature-depth").value),
      size: form.querySelector('input[name="size"]:checked').value,
      description: $("#creature-description").value.trim(),
      image: pictures[zone],
      active: true,
    };
    records.push(item);
    save();
    refresh();
    form.reset();
    submit.disabled = true;
    message.classList.remove("is-error");
    message.classList.add("is-success");
    message.textContent = "Находка «" + item.name + "» добавлена в галерею и журнал.";
    $("#journal-feedback").textContent = message.textContent;
  });
  // Плавные переходы по якорям с возможностью прерывания пользователем.
  let scrollAnimation = 0;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (
      !link ||
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!target) return;
    event.preventDefault();
    cancelAnimationFrame(scrollAnimation);
    history.pushState(null, "", link.hash);
    const start = window.scrollY,
      end = target.getBoundingClientRect().top + start;
    if (reducedMotion.matches) {
      window.scrollTo(0, end);
      return;
    }
    const distance = Math.abs(end - start);
    const duration = Math.min(1900, Math.max(850, 850 + distance * 0.18));
    const begin = performance.now();
    const frame = (now) => {
      const t = Math.min(1, (now - begin) / duration);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      window.scrollTo(0, start + (end - start) * eased);
      if (t < 1) scrollAnimation = requestAnimationFrame(frame);
    };
    scrollAnimation = requestAnimationFrame(frame);
  });
  ["wheel", "touchstart", "keydown"].forEach((type) =>
    window.addEventListener(type, () => cancelAnimationFrame(scrollAnimation), { passive: true }),
  );
  refresh();
})();
