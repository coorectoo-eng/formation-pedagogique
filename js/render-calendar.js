(function () {
  function parseIsoDate(str) {
    const parts = str.split('-').map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function expandRangeNoFriday(startStr, endStr) {
    const start = parseIsoDate(startStr);
    const end = parseIsoDate(endStr);
    const list = [];
    for (let cur = new Date(start); cur <= end; cur.setDate(cur.getDate() + 1)) {
      if (cur.getDay() !== 5) {
        list.push(new Date(cur.getFullYear(), cur.getMonth(), cur.getDate()));
      }
    }
    return list;
  }

  function expandSaturdaysOnly(startStr, endStr) {
    const start = parseIsoDate(startStr);
    const end = parseIsoDate(endStr);
    const list = [];
    for (let cur = new Date(start); cur <= end; cur.setDate(cur.getDate() + 1)) {
      if (cur.getDay() === 6) {
        list.push(new Date(cur.getFullYear(), cur.getMonth(), cur.getDate()));
      }
    }
    return list;
  }

  function computeMetrics(data) {
    const hoursPerDay = data.hoursPerDay || 5;
    const allDays = [];

    const stageMetrics = (data.stages || []).map(function (st) {
      const days = expandRangeNoFriday(st.start, st.end);
      allDays.push.apply(allDays, days);
      return Object.assign({}, st, {
        daysCount: days.length,
        hoursCount: days.length * hoursPerDay
      });
    });

    (data.saturdayBlocks || []).forEach(function (blk) {
      const sats = expandSaturdaysOnly(blk.start, blk.end);
      allDays.push.apply(allDays, sats);
    });

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const totalDays = allDays.length;
    const totalHours = totalDays * hoursPerDay;
    const doneDays = allDays.filter(function (dt) { return dt <= today; }).length;
    const remDays = Math.max(0, totalDays - doneDays);
    const doneHours = doneDays * hoursPerDay;
    const remHours = remDays * hoursPerDay;
    const pct = totalHours > 0 ? Math.round((doneHours / totalHours) * 100) : 0;

    return {
      hoursPerDay: hoursPerDay,
      totalDays: totalDays,
      totalHours: totalHours,
      doneDays: doneDays,
      remDays: remDays,
      doneHours: doneHours,
      remHours: remHours,
      pct: pct,
      stageMetrics: stageMetrics,
      exam: data.exam
    };
  }

  function renderHomeWidget(metrics) {
    const pctEl = document.getElementById('idx-pct');
    const doneEl = document.getElementById('idx-done');
    const remEl = document.getElementById('idx-rem');
    const totalEl = document.getElementById('idx-total-label');
    if (!pctEl || !doneEl || !remEl) return;

    pctEl.textContent = metrics.pct + '%';
    doneEl.textContent = metrics.doneHours + ' سا';
    remEl.textContent = metrics.remHours + ' سا';
    if (totalEl) totalEl.textContent = 'تقدم التكوين المتخصص (' + metrics.totalHours + ' ساعة)';
  }

  function renderCalendarPage(metrics) {
    const rowEl = document.getElementById('h-stages-row');
    if (!rowEl) return;

    document.getElementById('pct-value').textContent = metrics.pct + '%';
    document.getElementById('hours-done').textContent = metrics.doneHours + ' سا';
    document.getElementById('hours-rem').textContent = metrics.remHours + ' سا';
    document.getElementById('hours-total').textContent = metrics.totalHours + ' سا';
    document.getElementById('days-done-sub').textContent = metrics.doneDays + ' يوم × ' + metrics.hoursPerDay + ' سا';
    document.getElementById('days-rem-sub').textContent = metrics.remDays + ' يوم متبقٍ';
    document.getElementById('days-total-sub').textContent = metrics.totalDays + ' يوماً × ' + metrics.hoursPerDay + ' ساعات';

    const stagesHtml = metrics.stageMetrics.map(function (st) {
      return (
        '<div class="h-stage is-cycle">' +
          '<div class="h-stage-circle">' + st.code + '</div>' +
          '<div class="h-stage-label">' + st.label + '</div>' +
          '<div class="h-stage-dates">' + st.dates + '</div>' +
          '<span class="h-stage-hours">' + st.daysCount + ' يوماً • ' + st.hoursCount + ' سا</span>' +
        '</div>'
      );
    }).join('');

    const exam = metrics.exam || { title: 'الامتحانات', dates: '17 – 19 جويلية 2027', subtitle: 'الختام والمناقشة' };
    const examHtml =
      '<div class="h-stage is-exam">' +
        '<div class="h-stage-circle">★</div>' +
        '<div class="h-stage-label">' + exam.title + '</div>' +
        '<div class="h-stage-dates">' + exam.dates + '</div>' +
        '<span class="h-stage-hours">' + exam.subtitle + '</span>' +
      '</div>';

    rowEl.innerHTML = stagesHtml + examHtml;

    setTimeout(function () {
      const bar = document.getElementById('master-progress-fill');
      const rail = document.getElementById('h-rail-progress');
      const dot = document.getElementById('today-glow-dot');
      if (bar) bar.style.width = metrics.pct + '%';
      if (rail) rail.style.width = metrics.pct + '%';
      if (dot) dot.style.right = metrics.pct + '%';
    }, 120);
  }

  fetch('data/calendar.json')
    .then(function (res) {
      if (!res.ok) throw new Error('تعذر تحميل data/calendar.json');
      return res.json();
    })
    .then(function (data) {
      const metrics = computeMetrics(data);
      renderHomeWidget(metrics);
      renderCalendarPage(metrics);
    })
    .catch(function (err) {
      console.error(err);
    });
})();