document.getElementById("yr").textContent = new Date().getFullYear();
// reveal on scroll
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("show");
        io.unobserve(e.target);
      }
    }),
  { threshold: 0.15 },
);
document.querySelectorAll(".in").forEach((el) => io.observe(el));
// active nav link
const links = [...document.querySelectorAll("nav ul a")];
const so = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) {
        links.forEach((a) =>
          a.classList.toggle(
            "on",
            a.getAttribute("href") === "#" + e.target.id,
          ),
        );
      }
    }),
  { rootMargin: "-45% 0px -50% 0px" },
);
document.querySelectorAll("section[id]").forEach((s) => so.observe(s));

// GitHub contribution graph public repository
(function () {
  var USER = "kennethAurelio";
  var grid = document.getElementById("ghGrid");
  var months = document.getElementById("ghMonths");
  var total = document.getElementById("ghTotal");
  var note = document.getElementById("ghNote");
  var scroll = document.getElementById("ghScroll");
  if (!grid) return;
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function iso(d) {
    return (
      d.getFullYear() +
      "-" +
      String(d.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getDate()).padStart(2, "0")
    );
  }
  function level(c) {
    return c === 0 ? 0 : c < 3 ? 1 : c < 6 ? 2 : c < 10 ? 3 : 4;
  }
  function build(days) {
    var first = new Date(days[0].date + "T00:00:00");
    var off = first.getDay();
    var cols = Math.ceil((off + days.length) / 7);
    var tpl = "repeat(" + cols + ",1fr)";
    grid.style.gridTemplateColumns = tpl;
    months.style.gridTemplateColumns = tpl;
    grid.innerHTML = "";
    months.innerHTML = "";
    var i,
      frag = document.createDocumentFragment();
    for (i = 0; i < off; i++) {
      var e = document.createElement("i");
      e.className = "gh-c gap";
      frag.appendChild(e);
    }
    days.forEach(function (d) {
      var c = document.createElement("i");
      c.className = "gh-c l" + (d.level != null ? d.level : level(d.count));
      c.title =
        d.real === false
          ? d.date
          : d.count +
            " contribution" +
            (d.count === 1 ? "" : "s") +
            " on " +
            d.date;
      frag.appendChild(c);
    });
    grid.appendChild(frag);
    var lastCol = -9;
    for (var col = 0; col < cols; col++) {
      var idx = Math.max(0, col * 7 - off);
      if (idx >= days.length) break;
      var dt = new Date(days[idx].date + "T00:00:00");
      if (dt.getDate() <= 7 && col - lastCol >= 3) {
        var s = document.createElement("span");
        s.textContent = MON[dt.getMonth()];
        s.style.gridColumn = col + 1 + " / span 3";
        months.appendChild(s);
        lastCol = col;
      }
    }
    scroll.scrollLeft = scroll.scrollWidth;
  }
  // placeholder grid while loading (or if the data can't be loaded)
  var today = new Date(),
    ph = [];
  for (var n = 370; n >= 0; n--) {
    var d = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() - n,
    );
    ph.push({ date: iso(d), count: 0, level: 0, real: false });
  }
  build(ph);
  var ctl = window.AbortController ? new AbortController() : null;
  var timer = setTimeout(function () {
    if (ctl) ctl.abort();
  }, 9000);
  fetch(
    "https://github-contributions-api.jogruber.de/v4/" + USER + "?y=last",
    ctl ? { signal: ctl.signal } : {},
  )
    .then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    })
    .then(function (data) {
      clearTimeout(timer);
      var days = data.contributions.slice(-371);
      build(days);
      var sum =
        data.total && data.total.lastYear != null
          ? data.total.lastYear
          : days.reduce(function (a, d) {
              return a + d.count;
            }, 0);
      total.textContent = sum.toLocaleString();
    })
    .catch(function () {
      clearTimeout(timer);
      note.textContent = "Live data isn't available right now.";
    });
})();
