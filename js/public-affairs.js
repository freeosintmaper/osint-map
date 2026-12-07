(function () {
  'use strict';

  var items = [];
  var sourceHealth = [];
  var generatedAt = '';
  var activeCategory = 'all';
  var searchTerm = '';
  var activeSource = 'all';
  var periodHours = 168;
  var sortOrder = 'newest';

  var categoryLabels = {
    diplomacy: 'Дипломатия и политика',
    economy: 'Экономика',
    humanitarian: 'Гуманитарное и общество'
  };
  var allowedHosts = new Set([
    'ec.europa.eu', 'www.europarl.europa.eu', 'europarl.europa.eu',
    'www.ecb.europa.eu', 'ecb.europa.eu', 'www.who.int', 'who.int', 'news.un.org'
  ]);

  var feedEl = document.getElementById('newsFeed');
  var statusEl = document.getElementById('feedStatus');
  var sourceFilter = document.getElementById('sourceFilter');
  var periodFilter = document.getElementById('periodFilter');
  var sortSelect = document.getElementById('sortOrder');
  var resetButton = document.getElementById('resetFilters');
  var sourceListEl = document.getElementById('sourceHealthList');
  var sourceSummaryEl = document.getElementById('sourceHealthSummary');

  function safeUrl(value) {
    try {
      var url = new URL(String(value || ''));
      if (url.protocol !== 'https:' || !allowedHosts.has(url.hostname.toLowerCase())) return '';
      return url.href;
    } catch (_error) {
      return '';
    }
  }

  function makeElement(tag, className, value) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (value != null) node.textContent = String(value);
    return node;
  }

  function parsedDate(value) {
    var date = new Date(value);
    return isFinite(date.getTime()) ? date : null;
  }

  function formattedDate(value) {
    var date = parsedDate(value);
    if (!date) return 'Дата не указана';
    return date.toLocaleString('ru-RU', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function appendTime(parent, value) {
    var time = makeElement('time', '', formattedDate(value));
    var date = parsedDate(value);
    if (date) time.dateTime = date.toISOString();
    parent.appendChild(time);
  }

  function updateCounters() {
    var now = Date.now();
    var day = now - 24 * 60 * 60 * 1000;
    var week = now - 7 * 24 * 60 * 60 * 1000;
    var count24 = 0;
    var count7d = 0;

    items.forEach(function (item) {
      var date = parsedDate(item.date);
      if (!date) return;
      var timestamp = date.getTime();
      if (timestamp >= day && timestamp <= now + 12 * 60 * 60 * 1000) count24 += 1;
      if (timestamp >= week && timestamp <= now + 12 * 60 * 60 * 1000) count7d += 1;
    });

    document.getElementById('count24').textContent = String(count24);
    document.getElementById('count7d').textContent = String(count7d);
  }

  function renderSourceFilter() {
    sourceFilter.replaceChildren();
    var allOption = makeElement('option', '', 'Все издатели');
    allOption.value = 'all';
    sourceFilter.appendChild(allOption);

    sourceHealth.forEach(function (source) {
      var option = makeElement('option', '', source.publisher || source.id || 'Источник');
      option.value = String(source.id || '');
      sourceFilter.appendChild(option);
    });
  }

  function renderSourceHealth() {
    sourceListEl.replaceChildren();
    var healthy = sourceHealth.filter(function (source) { return source.status === 'ok'; }).length;
    sourceSummaryEl.textContent = sourceHealth.length
      ? healthy + ' из ' + sourceHealth.length + ' источников доступны'
      : 'Нет данных о состоянии источников';
    document.getElementById('sourceHealth').textContent = sourceHealth.length
      ? healthy + '/' + sourceHealth.length
      : '—';

    sourceHealth.forEach(function (source) {
      var row = makeElement('div', 'source-row');
      var head = makeElement('div', 'source-row-head');
      head.appendChild(makeElement('strong', '', source.publisher || source.id || 'Источник'));
      head.appendChild(makeElement(
        'span',
        'source-state ' + (source.status === 'ok' ? 'ok' : 'error'),
        source.status === 'ok' ? 'Работает' : 'Ошибка загрузки'
      ));
      row.appendChild(head);

      row.appendChild(makeElement(
        'div',
        'source-meta',
        'Заголовков в ленте: ' + Number(source.items_included || 0) +
        ' · Получено при последней проверке: ' + Number(source.items_seen || 0)
      ));

      if (source.latest_item_at) {
        var latest = makeElement('div', 'source-meta', 'Последняя публикация: ');
        appendTime(latest, source.latest_item_at);
        row.appendChild(latest);
      } else if (source.status === 'ok') {
        row.appendChild(makeElement('div', 'source-meta', 'Подходящих публикаций за период не найдено.'));
      }
      sourceListEl.appendChild(row);
    });
  }

  function getVisibleItems() {
    var now = Date.now();
    var cutoff = now - periodHours * 60 * 60 * 1000;

    return items.filter(function (item) {
      var categoryMatch = activeCategory === 'all' || item.category === activeCategory;
      var sourceMatch = activeSource === 'all' || item.source_id === activeSource;
      var titleAndPublisher = (String(item.title || '') + ' ' + String(item.publisher || '')).toLocaleLowerCase();
      var searchMatch = !searchTerm || titleAndPublisher.indexOf(searchTerm) !== -1;
      var date = parsedDate(item.date);
      var timeMatch = date && date.getTime() >= cutoff && date.getTime() <= now + 12 * 60 * 60 * 1000;
      return categoryMatch && sourceMatch && searchMatch && timeMatch;
    }).sort(function (left, right) {
      var a = parsedDate(left.date);
      var b = parsedDate(right.date);
      var aTime = a ? a.getTime() : 0;
      var bTime = b ? b.getTime() : 0;
      return sortOrder === 'oldest' ? aTime - bTime : bTime - aTime;
    });
  }

  function render() {
    var visible = getVisibleItems();
    feedEl.replaceChildren();

    if (!visible.length) {
      feedEl.appendChild(makeElement(
        'div',
        'empty',
        items.length
          ? 'По выбранным фильтрам публикаций нет. Попробуйте изменить период или сбросить фильтры.'
          : 'Пока нет доступных публикаций. Лента обновляется по мере получения материалов.'
      ));
    } else {
      visible.forEach(function (item) {
        var href = safeUrl(item.url);
        if (!href) return;

        var card = document.createElement('a');
        card.href = href;
        card.target = '_blank';
        card.rel = 'noopener noreferrer';
        card.className = 'news-card';

        var meta = makeElement('div', 'meta');
        meta.appendChild(makeElement('span', 'category', categoryLabels[item.category] || 'Общественная повестка'));
        meta.appendChild(makeElement('span', '', item.publisher || 'Источник'));
        appendTime(meta, item.date);
        card.appendChild(meta);

        card.appendChild(makeElement('h2', '', item.title || 'Без заголовка'));
        card.appendChild(makeElement('div', 'open', 'Открыть первоисточник ↗'));
        feedEl.appendChild(card);
      });
    }

    var snapshotText = generatedAt ? ' · Снимок собран: ' + formattedDate(generatedAt) : '';
    statusEl.textContent = 'Показано ' + visible.length + ' из ' + items.length + ' публикаций' +
      snapshotText + '. Время отображается по часовому поясу вашего устройства.';
  }

  function resetFilters() {
    activeCategory = 'all';
    searchTerm = '';
    activeSource = 'all';
    periodHours = 168;
    sortOrder = 'newest';

    document.getElementById('searchNews').value = '';
    sourceFilter.value = 'all';
    periodFilter.value = '168';
    sortSelect.value = 'newest';
    document.querySelectorAll('[data-category]').forEach(function (button) {
      var selected = button.getAttribute('data-category') === 'all';
      button.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
    render();
  }

  document.querySelectorAll('[data-category]').forEach(function (button) {
    button.addEventListener('click', function () {
      activeCategory = button.getAttribute('data-category') || 'all';
      document.querySelectorAll('[data-category]').forEach(function (other) {
        other.setAttribute('aria-pressed', other === button ? 'true' : 'false');
      });
      render();
    });
  });

  document.getElementById('searchNews').addEventListener('input', function (event) {
    searchTerm = String(event.target.value || '').trim().toLocaleLowerCase();
    render();
  });

  sourceFilter.addEventListener('change', function () {
    activeSource = sourceFilter.value || 'all';
    render();
  });

  periodFilter.addEventListener('change', function () {
    var value = Number(periodFilter.value);
    periodHours = value === 24 || value === 72 ? value : 168;
    render();
  });

  sortSelect.addEventListener('change', function () {
    sortOrder = sortSelect.value === 'oldest' ? 'oldest' : 'newest';
    render();
  });

  resetButton.addEventListener('click', resetFilters);

  fetch('./data/public-affairs-news.json', { cache: 'no-store' })
    .then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    })
    .then(function (payload) {
      if (!payload || !Array.isArray(payload.items)) throw new Error('Invalid feed data');
      items = payload.items.filter(function (item) {
        return item && safeUrl(item.url) && item.title && item.date && categoryLabels[item.category];
      });
      sourceHealth = Array.isArray(payload.source_health) ? payload.source_health : [];
      generatedAt = payload.generated_at || '';
      renderSourceFilter();
      renderSourceHealth();
      updateCounters();
      render();
    })
    .catch(function () {
      statusEl.textContent = 'Не удалось загрузить ленту публикаций. Проверьте подключение и попробуйте открыть страницу позже.';
      feedEl.replaceChildren(makeElement(
        'div',
        'empty',
        'Данные временно недоступны. Состояние источников обновить не удалось.'
      ));
      document.getElementById('count24').textContent = '—';
      document.getElementById('count7d').textContent = '—';
      document.getElementById('sourceHealth').textContent = '—';
      sourceSummaryEl.textContent = 'Нет данных о состоянии источников';
    });
}());