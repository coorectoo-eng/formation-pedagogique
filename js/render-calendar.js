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
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }

  function formatArDate(dt) {
    return 'السبت ' + String(dt.getDate()).padStart(2, '0') + ' ' + monthsAr[dt.getMonth()] + ' ' + dt.getFullYear();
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

  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  function render(data) {
    const container = document.getElementById('unified-nodes');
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
      const vFill = document.getElementById('unified-track-fill');
      if (bar) bar.style.width = pct + '%';
      if (vFill) vFill.style.height = pct + '%';
    }, 120);

    // تحديد اليوم الموافق للشرطة البارقة (أقرب يوم قادم أو اليوم المطابق)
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

      if (blk.kind === 'saturday') {
        blk.days.forEach(function (dt, idx) {
          const isPast = dt < today;
          const isToday = activeDay && sameDay(dt, activeDay);
          const rowCls = 'u-sat-row' + (isToday ? ' is-today' : (isPast ? ' is-done' : ''));
          const sparkHtml = isToday ? '<span class="sat-spark-orb" title="اليوم الموافق"></span>' : '';
          const pointerHtml = isToday ? '<span class="here-pointer">← أنت هنا</span>' : '';
          const statusText = isPast ? 'منقضٍ • ' + hoursPerDay + ' سا' : 'مرتقب • ' + hoursPerDay + ' سا';

          html +=
            '<div class="' + rowCls + '">' +
              '<span class="sat-dash-marker">' +
                sparkHtml +
                '<span class="sat-dash-line"></span>' +
              '</span>' +
              '<span class="sat-date-label">' + (idx + 1) + '. ' + formatArDate(dt) + '</span>' +
              pointerHtml +
              '<span class="sat-meta-tag">' + statusText + '</span>' +
            '</div>';
        });
      } else {
        stageIndex += 1;
        const code = blk.code || String(stageIndex);
        const isDone = count > 0 && doneInBlock === count;
        html +=
          '<div class="u-stage-row">' +
            '<div class="u-stage-orb ' + (isDone ? 'is-done' : '') + '">' +
              '<span class="orb-n">' + code + '</span>' +
              '<span class="orb-s">' + count + 'ي</span>' +
            '</div>' +
            '<div>' +
              '<h3 class="u-stage-title">' + blk.label + '</h3>' +
              '<span class="u-stage-sub">' + blk.dates + ' — منجز: ' + doneInBlock + ' / ' + count + ' أيام</span>' +
            '</div>' +
            '<span class="u-stage-pill">' + count + ' أيام • ' + hours + ' سا</span>' +
          '</div>';
      }
    });

    const exam = data.exam;
    html +=
      '<div class="u-stage-row is-exam">' +
        '<div class="u-stage-orb is-exam"><span class="orb-n">★</span><span class="orb-s">3أ</span></div>' +
        '<div>' +
          '<h3 class="u-stage-title">' + exam.title + '</h3>' +
          '<span class="u-stage-sub">' + exam.dates + ' — ' + exam.note + '</span>' +
        '</div>' +
        '<span class="u-stage-pill">الختام</span>' +
      '</div>';

    container.innerHTML = html;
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