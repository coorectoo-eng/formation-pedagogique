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

  const daysAr = [
    'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'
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

  function formatDateShort(dt) {
    return daysAr[dt.getDay()] + ' ' + String(dt.getDate()).padStart(2, '0') + ' ' + monthsAr[dt.getMonth()] + ' ' + dt.getFullYear();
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
    const container = document.getElementById('spine-nodes');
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
      const fill = document.getElementById('center-spine-fill');
      if (bar) bar.style.width = pct + '%';
      if (fill) fill.style.height = pct + '%';
    }, 120);

    let activeDay = allDays.find(function (dt) { return sameDay(dt, today); });
    if (!activeDay && allDays.length > 0) {
      activeDay = allDays.find(function (dt) { return dt > today; }) || allDays[allDays.length - 1];
    }

    let html = '';

    blocksWithDays.forEach(function (blk) {
      const count = blk.days.length;
      const hours = count * hoursPerDay;
      const kindCls = blk.kind === 'saturday' ? ' is-saturday' : '';

      html +=
        '<div class="spine-banner' + kindCls + '">' +
          '<span class="spine-banner-title">' + blk.label + ' (' + blk.dates + ')</span>' +
          '<span class="spine-banner-meta">' + count + ' أيام • ' + hours + ' سا</span>' +
        '</div>';

      blk.days.forEach(function (dt, idx) {
        const isPast = dt < today;
        const isToday = activeDay && sameDay(dt, activeDay);
        const rowCls = 'day-row' + (isToday ? ' is-today' : (isPast ? ' is-done' : ''));
        const centerHtml = isToday
          ? '<span class="spark-dot" title="اليوم الموافق"></span>'
          : '<span class="dash-sign"></span>';
        const here = isToday ? '<span class="here-badge">أنت هنا</span>' : '';
        const stateLbl = isPast ? 'منقضٍ' : (isToday ? 'اليوم' : 'مرتقب');

        html +=
          '<div class="' + rowCls + '">' +
            '<div class="col-right">' +
              here +
              '<span>' + stateLbl + '</span>' +
            '</div>' +
            '<div class="col-center">' +
              centerHtml +
            '</div>' +
            '<div class="col-left">' +
              '<span>' + (idx + 1) + '. ' + formatDateShort(dt) + '</span>' +
              '<span class="hrs-mini">' + hoursPerDay + ' سا</span>' +
            '</div>' +
          '</div>';
      });
    });

    const exam = data.exam || {
      title: 'الامتحانات النهائية ومناقشة المذكرة',
      dates: '17 و 18 و 19 جويلية 2027',
      note: 'ختام المسار.'
    };

    html +=
      '<div class="spine-banner is-exam">' +
        '<span class="spine-banner-title">★ ' + exam.title + ' — ' + exam.dates + '</span>' +
        '<span class="spine-banner-meta">' + exam.note + '</span>' +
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