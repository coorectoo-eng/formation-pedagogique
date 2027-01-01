(function () {
  const DATA = {
    hoursPerDay: 5,
    exam: {
      title: 'الامتحانات النهائية ومناقشة المذكرة',
      dates: '17 و 18 و 19 جويلية 2027',
      note: 'ختام المسار بعد استكمال 51 يوماً تكوينياً (255 ساعة).'
    },
    blocks: [
      { id: 'stage-1', kind: 'stage', code: '1', label: 'المرحلة 1 (عطلة الشتاء)', dates: '19 – 31 ديسمبر 2026', mode: 'no-friday', start: '2026-12-19', end: '2026-12-31' },
      { id: 'sat-1',   kind: 'saturday', label: 'أيام السبت — الفترة الأولى', dates: '02 جانفي – 06 مارس 2027', mode: 'saturday-only', start: '2027-01-02', end: '2027-03-06' },
      { id: 'stage-2', kind: 'stage', code: '2', label: 'المرحلة 2 (عطلة الربيع)', dates: '20 مارس – 01 أفريل 2027', mode: 'no-friday', start: '2027-03-20', end: '2027-04-01' },
      { id: 'sat-2',   kind: 'saturday', label: 'أيام السبت — الفترة الثانية', dates: '10 أفريل – 22 ماي 2027', mode: 'saturday-only', start: '2027-04-10', end: '2027-05-22' },
      { id: 'stage-3', kind: 'stage', code: '3', label: 'المرحلة 3 (المكثفة)', dates: '03 – 15 جويلية 2027', mode: 'no-friday', start: '2027-07-03', end: '2027-07-15' }
    ]
  };

  const monthsAr = [
    'جانفي', 'فيفري', 'مارس', 'أفريل', 'ماي', 'جوان',
    'جويلية', 'أوت', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];

  function parseIsoDate(str) {
    const p = String(str).split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2]);
  }

  function sameDay(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  function formatArDate(dt) {
    return String(dt.getDate()).padStart(2, '0') + ' ' + monthsAr[dt.getMonth()] + ' ' + dt.getFullYear();
  }

  function expandBlockDays(blk) {
    const start = parseIsoDate(blk.start);
    const end = parseIsoDate(blk.end);
    const list = [];
    for (let cur = new Date(start); cur <= end; cur.setDate(cur.getDate() + 1)) {
      const dow = cur.getDay();
      if (blk.mode === 'saturday-only') {
        if (dow === 6) list.push(new Date(cur.getFullYear(), cur.getMonth(), cur.getDate()));
      } else if (dow !== 5) {
        list.push(new Date(cur.getFullYear(), cur.getMonth(), cur.getDate()));
      }
    }
    return list;
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function ensureContainer() {
    let container = document.getElementById('vertical-nodes') || document.getElementById('blocks-grid');
    if (container) return container;

    const card = document.querySelector('.content-card') || document.querySelector('.page-wrap') || document.body;
    const board = document.createElement('div');
    board.className = 'bead-board';
    board.innerHTML =
      '<div class="bead-header"><h2 class="bead-title">المسار العمودي للتكوين النظري</h2></div>' +
      '<div class="vertical-track"><div id="vertical-track-fill" class="vertical-track-fill"></div><div id="vertical-nodes"></div></div>' +
      '<div id="selected-day-info" class="selected-day-info">انقر على أي دائرة صغيرة لعرض تاريخ يوم السبت المحدد.</div>';
    card.appendChild(board);
    return document.getElementById('vertical-nodes');
  }

  function render(data) {
    const container = ensureContainer();
    if (!container) return;

    const hoursPerDay = Number(data.hoursPerDay) || 5;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const blocksWithDays = (data.blocks || []).map(function (blk) {
      return Object.assign({}, blk, { days: expandBlockDays(blk) });
    });

    const allDays = blocksWithDays.reduce(function (acc, b) { return acc.concat(b.days); }, []);
    const totalDays = allDays.length;
    const totalHours = totalDays * hoursPerDay;
    const doneDays = allDays.filter(function (dt) { return dt <= today; }).length;
    const remDays = Math.max(0, totalDays - doneDays);
    const doneHours = doneDays * hoursPerDay;
    const remHours = remDays * hoursPerDay;
    const pct = totalHours > 0 ? Math.round((doneHours / totalHours) * 100) : 0;

    setText('pct-value', pct + '%');
    setText('hours-done', doneHours + ' سا');
    setText('hours-rem', remHours + ' سا');
    setText('hours-total', totalHours + ' سا');
    setText('days-done-sub', doneDays + ' يوم × ' + hoursPerDay + ' سا');
    setText('days-rem-sub', remDays + ' يوم متبقٍ');
    setText('days-total-sub', totalDays + ' يوماً × ' + hoursPerDay + ' ساعات');

    setTimeout(function () {
      const bar = document.getElementById('master-progress-fill');
      const vFill = document.getElementById('vertical-track-fill');
      if (bar) bar.style.width = pct + '%';
      if (vFill) vFill.style.height = pct + '%';
    }, 120);

    let activeDay = allDays.find(function (dt) { return sameDay(dt, today); });
    if (!activeDay && allDays.length > 0) {
      activeDay = allDays.find(function (dt) { return dt > today; }) || allDays[allDays.length - 1];
    }

    let stageIndex = 0;
    let html = '';

    blocksWithDays.forEach(function (blk) {
      const count = blk.days.length;
      const hours = count * hoursPerDay;
      const doneInBlock = blk.days.filter(function (dt) { return dt <= today; }).length;
      const isDone = count > 0 && doneInBlock === count;

      if (blk.kind === 'saturday') {
        const beads = blk.days.map(function (dt, idx) {
          const past = dt < today;
          const isToday = activeDay && sameDay(dt, activeDay);
          const cls = 'sat-bead-btn' + (isToday ? ' is-today' : (past ? ' is-done' : ''));
          const label = 'السبت ' + formatArDate(dt);
          return '<button type="button" class="' + cls + '" data-label="' + label + '" title="' + label + '">' + (idx + 1) + '</button>';
        }).join('');

        html +=
          '<div class="v-node">' +
            '<div class="v-sat-group">' +
              '<div class="v-sat-head">' +
                '<span>' + blk.label + ' (' + blk.dates + ')</span>' +
                '<span>' + count + ' دوائر سبت • ' + hours + ' سا</span>' +
              '</div>' +
              '<div class="sat-beads-line">' + beads + '</div>' +
            '</div>' +
          '</div>';
      } else {
        stageIndex += 1;
        const code = blk.code || String(stageIndex);
        html +=
          '<div class="v-node">' +
            '<div class="big-orb ' + (isDone ? 'is-done' : '') + '">' +
              '<span class="orb-num">' + code + '</span>' +
              '<span class="orb-sub">' + count + 'ي</span>' +
            '</div>' +
            '<div class="v-stage-row">' +
              '<div class="v-stage-meta">' +
                '<h3>' + blk.label + '</h3>' +
                '<p>' + blk.dates + ' — منجز: ' + doneInBlock + ' / ' + count + ' أيام</p>' +
              '</div>' +
              '<span class="v-badge">' + count + ' أيام • ' + hours + ' سا</span>' +
            '</div>' +
          '</div>';
      }
    });

    const exam = data.exam;
    html +=
      '<div class="v-node">' +
        '<div class="big-orb is-exam"><span class="orb-num">★</span><span class="orb-sub">3أ</span></div>' +
        '<div class="v-stage-row is-exam">' +
          '<div class="v-stage-meta"><h3>' + exam.title + '</h3><p>' + exam.dates + ' — ' + exam.note + '</p></div>' +
          '<span class="v-badge">الختام</span>' +
        '</div>' +
      '</div>';

    container.innerHTML = html;

    const infoEl = document.getElementById('selected-day-info');
    if (activeDay && infoEl) {
      infoEl.textContent = 'الموقع الحالي على المسبحة: ' + formatArDate(activeDay) + ' (5 ساعات تكوينية).';
    }

    container.querySelectorAll('.sat-bead-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (infoEl) infoEl.textContent = 'التاريخ المحدد: ' + btn.dataset.label + ' — الحجم الساعي: 5 ساعات.';
      });
    });
  }

  function start() {
    render(DATA);
    if (typeof fetch === 'function') {
      fetch('data/calendar.json', { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (json) {
          if (json && Array.isArray(json.blocks) && json.blocks.length) render(json);
        })
        .catch(function () {});
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();