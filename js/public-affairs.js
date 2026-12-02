    (function () {
      'use strict';
      var items = [];
      var activeCategory = 'all';
      var searchTerm = '';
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

      function formattedDate(value) {
        var date = new Date(value);
        if (!isFinite(date.getTime())) return 'Дата не указана';
        return date.toLocaleString('ru-RU', {
          day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
        });
      }

      function updateCounters() {
        var now = Date.now();
        var day = now - 24 * 60 * 60 * 1000;
        var week = now - 7 * 24 * 60 * 60 * 1000;
        var count24 = 0;
        var count7d = 0;
        items.forEach(function (item) {
          var time = new Date(item.date).getTime();
          if (!isFinite(time)) return;
          if (time >= day && time <= now + 12 * 60 * 60 * 1000) count24 += 1;
          if (time >= week && time <= now + 12 * 60 * 60 * 1000) count7d += 1;
        });
        document.getElementById('count24').textContent = String(count24);
        document.getElementById('count7d').textContent = String(count7d);
      }

      function render() {
        var visible = items.filter(function (item) {
          var categoryMatch = activeCategory === 'all' || item.category === activeCategory;
          var haystack = (String(item.title || '') + ' ' + String(item.publisher || '')).toLocaleLowerCase();
          return categoryMatch && (!searchTerm || haystack.indexOf(searchTerm) !== -1);
        });
        feedEl.replaceChildren();
        if (!visible.length) {
          feedEl.appendChild(makeElement('div', 'empty',
            items.length ? 'По этому фильтру публикаций нет.' : 'Пока нет доступных публикаций. Лента обновляется автоматически.'));
          return;
        }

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
          meta.appendChild(makeElement('time', '', formattedDate(item.date)));
          card.appendChild(meta);
          var title = makeElement('h2', '', item.title || 'Без заголовка');
          card.appendChild(title);
          card.appendChild(makeElement('div', 'open', 'Открыть первоисточник ↗'));
          feedEl.appendChild(card);
        });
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
          updateCounters();
          var health = Array.isArray(payload.source_health) ? payload.source_health : [];
          var healthy = health.filter(function (source) { return source.status === 'ok'; }).length;
          document.getElementById('sourceHealth').textContent = health.length ? healthy + '/' + health.length : '—';
          var generated = payload.generated_at ? formattedDate(payload.generated_at) : 'ещё не запускалась';
          statusEl.textContent = items.length + ' заголовков за 7 дней · обновлено: ' + generated;
          render();
        })
        .catch(function (error) {
          statusEl.textContent = 'Не удалось загрузить ленту: ' + error.message;
          feedEl.replaceChildren(makeElement('div', 'empty',
            'Данные временно недоступны. Проверьте подключение или откройте страницу позже.'));
          document.getElementById('count24').textContent = '—';
          document.getElementById('count7d').textContent = '—';
          document.getElementById('sourceHealth').textContent = '—';
        });
    }());
