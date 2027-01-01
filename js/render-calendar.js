(function () {
  // بيانات احتياطية مطابقة للرزنامة الرسمية (51 يوماً = 255 ساعة)
  const FALLBACK_DATA = {
    hoursPerDay: 5,
    exam: {
      title: 'الامتحانات',
      dates: '17 – 19 جويلية 2027',
      subtitle: 'الختام والمناقشة'
    },
    stages: [
      { id: 'stage-1', code: '1', label: 'المرحلة 1', dates: '19 – 31 ديسمبر 2026', start: '2026-12-19', end: '2026-12-31' },
      { id: 'stage-2', code: '2', label: 'المرحلة 2', dates: '20 مارس – 01 أفريل 2027', start: '2027-03-20', end: '2027-04-01' },
      { id: 'stage-3', code: '3', label: 'المرحلة 3', dates: '03 – 15 جويلية 2027', start: '2027-07-03', end: '2027-07-15' }
    ],
    saturdayBlocks: [
      { id: 'sat-block-1', start: '2027-01-02', end: '2027-03-06' },
      { id: 'sat-block-2', start: '2027-04-10', end: '2027-05-22' }
    ]
  };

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

    const satMetrics = (data.saturdayBlocks || []).map(function (blk) {
      const sats = expandSaturdaysOnly(blk.start, blk.end);
      allDays.push.apply(allDays, sats);
      return Object.assign({}, blk, {
        count: sats.length,
        hoursCount: sats.length * hoursPerDay
      });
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
      satMetrics: satMetrics,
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
    if (totalEl) totalEl.textContent = 'تقدم التكوين النظري (' + metrics.totalHours + ' ساعة)';
  }

  function renderCalendarPage(metrics) {
    const rowEl = document.getElementById('h-stages-row');
    const gapsEl = document.getElementById('h-sat-gaps-below');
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
    rowEl.innerHTML = stagesHtml +
      '<div class="h-stage is-exam">' +
        '<div class="h-stage-circle">★</div>' +
        '<div class="h-stage-label">' + exam.title + '</div>' +
        '<div class="h-stage-dates">' + exam.dates + '</div>' +
        '<span class="h-stage-hours">' + exam.subtitle + '</span>' +
      '</div>';

    if (gapsEl) {
      const positions = ['37.5%', '62.5%'];
      gapsEl.innerHTML = (metrics.satMetrics || []).slice(0, 2).map(function (blk, idx) {
        return (
          '<div class="h-sat-gap-pill" style="right:' + positions[idx] + ';">' +
            'بين الدورتين: ' + blk.count + ' أيام سبت (' + blk.hoursCount + ' سا)' +
          '</div>'
        );
      }).join('');
    }

    setTimeout(function () {
      const bar = document.getElementById('master-progress-fill');
      const rail = document.getElementById('h-rail-progress');
      const dot = document.getElementById('today-glow-dot');
      if (bar) bar.style.width = metrics.pct + '%';
      if (rail) rail.style.width = metrics.pct + '%';
      if (dot) dot.style.right = metrics.pct + '%';
    }, 120);
  }

  function apply(data) {
    const metrics = computeMetrics(data);
    renderHomeWidget(metrics);
    renderCalendarPage(metrics);
  }

  fetch('data/calendar.json')
    .then(function (res) {
      if (!res.ok) throw new Error('fallback');
      return res.json();
    })
    .then(apply)
    .catch(function () {
      apply(FALLBACK_DATA);
    });
})();