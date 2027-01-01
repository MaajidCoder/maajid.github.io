let cards = JSON.parse(localStorage.sprintBoard || "null") || [
  ["Review API schema", "High", 0],
  ["Build search filters", "Normal", 1],
  ["Test mobile layout", "Normal", 2],
];
let previous, dragging;
function change(fn) {
  previous = JSON.stringify(cards);
  fn();
  undo.disabled = false;
  draw();
}
undo.onclick = () => {
  cards = JSON.parse(previous);
  undo.disabled = true;
  draw();
};
document.querySelector("form").onsubmit = (e) => {
  e.preventDefault();
  if (todoInput.value.trim())
    change(() => cards.push([todoInput.value.trim(), priority.value, 0]));
  todoInput.value = "";
};
function draw() {
  localStorage.sprintBoard = JSON.stringify(cards);
  summary.textContent =
    cards.filter((c) => c[2] === 2).length +
    " of " +
    cards.length +
    " tasks completed";
  const main = document.querySelector("main");
  main.replaceChildren();
  ["Backlog", "In progress", "Done"].forEach((title, k) => {
    let col = document.createElement("section"),
      h = document.createElement("h2");
    h.textContent = title;
    col.append(h);
    main.append(col);
    col.ondragover = (e) => {
      e.preventDefault();
      col.classList.add("over");
    };
    col.ondragleave = () => col.classList.remove("over");
    col.ondrop = (e) => {
      e.preventDefault();
      if (dragging) change(() => (dragging[2] = k));
      dragging = null;
    };
    cards
      .filter((c) => c[2] === k)
      .forEach((c) => {
        let a = document.createElement("article"),
          tag = document.createElement("small"),
          div = document.createElement("div");
        a.draggable = true;
        a.ondragstart = () => (dragging = c);
        a.ondragend = () => (dragging = null);
        tag.textContent = c[1] + " priority";
        if (c[1] === "High") tag.style.color = "#ffbf92";
        a.append(tag, c[0], div);
        col.append(a);
        for (let [label, d] of [
          ["←", -1],
          ["→", 1],
          ["Delete", 0],
        ]) {
          if (k + d < 0 || k + d > 2) continue;
          let b = document.createElement("button");
          b.textContent = label;
          b.setAttribute(
            "aria-label",
            (d === 1 ? "Advance " : d ? "Move back " : "Delete ") + c[0],
          );
          b.onclick = () =>
            change(() => (d ? (c[2] += d) : cards.splice(cards.indexOf(c), 1)));
          div.append(b);
        }
      });
  });
}
draw();
