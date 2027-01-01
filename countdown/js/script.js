const form = document.querySelector("form"),
  params = new URLSearchParams(location.hash.slice(1));
let target = Number(params.get("t")),
  title = params.get("event")?.slice(0, 45);
function nextYear() {
  let y = new Date().getFullYear() + 1;
  target = +new Date(y, 0, 1);
  title = "New Year " + y;
}
if (!title || !target || isNaN(new Date(target))) nextYear();
function render() {
  titleText.textContent = title;
  when.textContent =
    new Date(target).toLocaleString() +
    " · " +
    Intl.DateTimeFormat().resolvedOptions().timeZone;
  let s = Math.max(0, Math.ceil((target - Date.now()) / 1000));
  digits.replaceChildren();
  if (!s) {
    digits.textContent = "Event reached";
    return;
  }
  [
    Math.floor(s / 86400),
    Math.floor(s / 3600) % 24,
    Math.floor(s / 60) % 60,
    s % 60,
  ].forEach((n, i) => {
    let d = document.createElement("div"),
      l = document.createElement("small");
    l.textContent = ["Days", "Hours", "Minutes", "Seconds"][i];
    d.append(String(n).padStart(2, "0"), l);
    digits.append(d);
  });
}
form.onsubmit = (e) => {
  e.preventDefault();
  let [a, b] = form.elements,
    t = +new Date(b.value);
  if (!a.value.trim() || !(t > Date.now())) {
    notice.textContent = "Enter a title and a future date.";
    return;
  }
  title = a.value.trim();
  target = t;
  history.replaceState(
    null,
    "",
    "#" + new URLSearchParams({ event: title, t: target }),
  );
  notice.textContent = "Event updated";
  render();
};
reset.onclick = () => {
  nextYear();
  history.replaceState(null, "", location.pathname);
  form.reset();
  notice.textContent = "";
  render();
};
share.onclick = async () => {
  let url =
    location.href.split("#")[0] +
    "#" +
    new URLSearchParams({ event: title, t: target });
  try {
    await navigator.clipboard.writeText(url);
    notice.textContent = "Link copied";
  } catch {
    notice.textContent = url;
  }
};
render();
setInterval(render, 1000);
