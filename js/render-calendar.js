(function () {
  const FALLBACK_DATA = {
    hoursPerDay: 5,
    exam: {
      title: 'الامتحانات النهائية',
      dates: '17 – 19 جويلية 2027',
      note: 'امتحان نهاية التكوين ومناقشة مذكرة نهاية التكوين (3 أيام).'
    },
    blocks: [
      { id: 'stage-1', kind: 'stage', label: 'المرحلة 1 (عطلة الشتاء)', dates: '19 – 31 ديسمبر 2026', mode: 'no-friday', start: '2026-12-19', end: '2026-12-31' },
      { id: 'sat-1',   kind: 'saturday', label: 'أيام السبت (1)', dates: '02 جانفي – 06 مارس 2027', mode: 'saturday-only', start: '2027-01-02', end: '2027-03-06' },
      { id: 'stage-2', kind: 'stage', label: 'المرحلة 2 (عطلة الربيع)', dates: '20 مارس – 01 أفريل 2027', mode: 'no-friday', start: '2027-03-20', end: '2027-04-01' },
      { id: 'sat-2',   kind: 'saturday', label: 'أيام السبت (2)', dates: '10 أفريل – 22 ماي 2027', mode: 'saturday-only', start: '2027-04-10', end: '2027-05-22' },
      { id: 'stage-3', kind: 'stage', label: 'المرحلة 3 (المكثفة)', dates: '03 – 15 جويلية 2027', mode: 'no-friday', start: '2027-07-03', end: '2027-07-15' }
    ]
  };

  const monthsAr = [
    'جانفي', 'فيفري', 'مارس', 'أفريل', 'ماي', 'جوان',
    'جويلية', 'أوت', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];

  function parseIsoDate(str) {
    const p = str.split('-').map(Number);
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
      } else {
        if (dow !== 5) list.push(new Date(cur.getFullYear(), cur.getMonth(), cur.getDate()));
      }
    }
    return list;
  }

  function renderCalendar(data) {
    const grid = document.getElementById('blocks-grid');
    if (!grid) return;

    const hoursPerDay = data.hoursPerDay || 5;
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

    document.getElementById('pct-value').textContent = pct + '%';
    document.getElementById('hours-done').textContent = doneHours + ' سا';
    document.getElementById('hours-rem').textContent = remHours + ' سا';
    document.getElementById('hours-total').textContent = totalHours + ' سا';
    document.getElementById('days-done-sub').textContent = doneDays + ' يوم × ' + hoursPerDay + ' سا';
    document.getElementById('days-rem-sub').textContent = remDays + ' يوم متبقٍ';
    document.getElementById('days-total-sub').textContent = totalDays + ' يوماً × ' + hoursPerDay + ' ساعات';

    setTimeout(function () {
      const bar = document.getElementById('master-progress-fill');
      if (bar) bar.style.width = pct + '%';
    }, 120);

    // تحديد الدائرة التي تبرق: اليوم المطابق، وإلا أول يوم قادم
    let activeDay = allDays.find(function (dt) { return sameDay(dt, today); });
    if (!activeDay) {
      activeDay = allDays.find(function (dt) { return dt > today; }) || allDays[allDays.length - 1];
    }

    let html = '';
    blocksWithDays.forEach(function (blk) {
      const dotsHtml = blk.days.map(function (dt, idx) {
        const isDone = dt < today;
        const isToday = activeDay && sameDay(dt, activeDay);
        const cls = 'day-dot' + (isToday ? ' is-today' : (isDone ? ' is-done' : ''));
        const label = formatArDate(dt);
        return (
          '<span class="day-dot-wrap">' +
            '<button type="button" class="' + cls + '" data-label="' + label + '" title="' + label + '">' + (idx + 1) + '</button>' +
          '</span>'
        );
      }).join('');

      html +=
        '<div class="block-box kind-' + blk.kind + '">' +
          '<div class="block-top">' +
            '<div>' +
              '<h3 class="block-label">' + blk.label + '</h3>' +
              '<span class="block-dates">' + blk.dates + '</span>' +
            '</div>' +
            '<span class="block-badge">' + blk.days.length + ' دوائر • ' + (blk.days.length * hoursPerDay) + ' سا</span>' +
          '</div>' +
          '<div class="dots-rect">' + dotsHtml + '</div>' +
        '</div>';
    });

    const exam = data.exam || { title: 'الامتحانات النهائية', dates: '17 – 19 جويلية 2027', note: 'امتحان نهاية التكوين ومناقشة المذكرة.' };
    html +=
      '<div class="block-box kind-exam">' +
        '<div class="block-top">' +
          '<div>' +
            '<h3 class="block-label">' + exam.title + '</h3>' +
            '<span class="block-dates">' + exam.dates + '</span>' +
          '</div>' +
          '<span class="block-badge">الختام ★</span>' +
        '</div>' +
        '<p class="exam-note">' + exam.note + '</p>' +
      '</div>';

    grid.innerHTML = html;

    const infoEl = document.getElementById('selected-day-info');
    if (activeDay && infoEl) {
      infoEl.textContent = 'اليوم المحدد على المسار: ' + formatArDate(activeDay) + ' (5 ساعات تكوينية).';
    }

    grid.querySelectorAll('.day-dot').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (infoEl) infoEl.textContent = 'التاريخ المحدد: ' + btn.dataset.label + ' — الحجم الساعي: 5 ساعات.';
      });
    });
  }

  fetch('data/calendar.json')
    .then(function (res) {
      if (!res.ok) throw new Error('fallback');
      return res.json();
    })
    .then(renderCalendar)
    .catch(function () {
      renderCalendar(FALLBACK_DATA);
    });
})();