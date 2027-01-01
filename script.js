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
  var API = "https://github-contributions-api.jogruber.de/v4/" + USER;
  var grid = document.getElementById("ghGrid");
  var months = document.getElementById("ghMonths");
  var total = document.getElementById("ghTotal");
  var note = document.getElementById("ghNote");
  var scroll = document.getElementById("ghScroll");
  var sel = document.getElementById("ghYear");
  var allWrap = document.getElementById("ghAllWrap");
  var allTotal = document.getElementById("ghAll");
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
  function build(days, toEnd) {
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
    scroll.scrollLeft = toEnd ? scroll.scrollWidth : 0;
  }
  var now = new Date();
  var thisYear = now.getFullYear();
  var byDate = {},
    haveData = false;
  function range(start, end) {
    var out = [];
    for (var c = new Date(start); c <= end; c.setDate(c.getDate() + 1)) {
      var k = iso(c),
        d = byDate[k];
      out.push(
        d
          ? { date: k, count: d.count, level: d.level }
          : { date: k, count: 0, level: 0, real: haveData },
      );
    }
    return out;
  }
  function showYear(y) {
    var days = range(new Date(y, 0, 1), new Date(y, 11, 31));
    build(days, false);
    total.textContent = haveData
      ? days
          .reduce(function (a, d) {
            return a + d.count;
          }, 0)
          .toLocaleString()
      : "–";
  }
  function setYears(years, current) {
    sel.innerHTML = "";
    years.forEach(function (y) {
      var o = document.createElement("option");
      o.value = String(y);
      o.textContent = String(y);
      sel.appendChild(o);
    });
    sel.value = String(current);
    sel.disabled = years.length < 2;
  }
  sel.addEventListener("change", function () {
    showYear(+sel.value);
  });
  setYears([thisYear], thisYear);
  // placeholder grid while loading (or if the data can't be loaded)
  showYear(thisYear);
  var ctl = window.AbortController ? new AbortController() : null;
  var timer = setTimeout(function () {
    if (ctl) ctl.abort();
  }, 9000);
  function get(url) {
    return fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    });
  }
  var usedAll = true;
  get(API + "?y=all")
    .catch(function () {
      usedAll = false;
      return get(API + "?y=" + thisYear);
    })
    .then(function (data) {
      clearTimeout(timer);
      var firstYear = thisYear;
      data.contributions.forEach(function (d) {
        byDate[d.date] = d;
        var y = +d.date.slice(0, 4);
        if (d.count > 0 && y < firstYear) firstYear = y;
      });
      haveData = true;
      if (usedAll) {
        allTotal.textContent = data.contributions
          .reduce(function (a, d) {
            return a + d.count;
          }, 0)
          .toLocaleString();
        allWrap.hidden = false;
        var years = [];
        for (var y = thisYear; y >= firstYear; y--) years.push(y);
        setYears(years, thisYear);
      }
      showYear(thisYear);
    })
    .catch(function () {
      clearTimeout(timer);
      note.textContent = "Live data isn't available right now.";
    });
})();
