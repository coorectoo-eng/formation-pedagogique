(function () {
  var container = document.getElementById('modules-container');
  if (!container) return;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderTrainerCard(trainer) {
    var goldClass = trainer.featured ? ' gold' : '';
    var fallback = escapeHtml(trainer.fallback || '');
    var photo = escapeHtml(trainer.photo || '');
    var name = escapeHtml(trainer.name || '');
    var role = escapeHtml(trainer.role || '');
    var bio = escapeHtml(trainer.bio || '');

    return (
      '<div class="team-card">' +
        '<div class="team-photo' + goldClass + '" data-fallback="' + fallback + '">' +
          '<img src="' + photo + '" alt="' + name + '">' +
        '</div>' +
        '<h3>' + name + '</h3>' +
        '<p class="team-role">' + role + '</p>' +
        '<p class="team-bio">' + bio + '</p>' +
      '</div>'
    );
  }

  function renderModuleSection(mod) {
    var title = escapeHtml(mod.title || '');
    var meta = escapeHtml(mod.meta || '');
    var url = escapeHtml(mod.url || '#');
    var trainers = Array.isArray(mod.trainers) ? mod.trainers : [];

    return (
      '<section class="module-section">' +
        '<div class="module-heading">' +
          '<h2>' + title + '</h2>' +
          '<p>' + meta + '</p>' +
          '<a href="' + url + '" class="btn">صفحة الوحدة ←</a>' +
        '</div>' +
        '<div class="team-grid-three">' +
          trainers.map(renderTrainerCard).join('') +
        '</div>' +
      '</section>'
    );
  }

  function attachImageFallbacks(root) {
    root.querySelectorAll('.team-photo[data-fallback] img').forEach(function (img) {
      img.addEventListener('error', function () {
        var box = img.closest('.team-photo');
        if (!box) return;
        box.textContent = box.getAttribute('data-fallback') || '';
      }, { once: true });
    });
  }

  fetch('data/trainers.json', { cache: 'no-store' })
    .then(function (response) {
      if (!response.ok) {
        throw new Error('HTTP ' + response.status);
      }
      return response.json();
    })
    .then(function (data) {
      var modules = Array.isArray(data.modules) ? data.modules : [];
      container.innerHTML = modules.map(renderModuleSection).join('');
      attachImageFallbacks(container);
    })
    .catch(function () {
      container.innerHTML =
        '<div class="module-heading">' +
          '<h2>تعذر تحميل بيانات المؤطرين</h2>' +
          '<p>تأكد من تشغيل الصفحة عبر خادم محلي أو من GitHub Pages وليس بفتح الملف مباشرة.</p>' +
        '</div>';
    });
})();