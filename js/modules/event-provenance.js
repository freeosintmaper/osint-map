(function(root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.OSINTEventProvenance = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function() {
  'use strict';

  function getEventSourceLabel(event) {
    if (event && event.source_type === 'rss') {
      var publishers = Array.isArray(event.sources)
        ? event.sources.map(function(source) { return source && source.publisher; }).filter(Boolean)
        : [];
      return publishers.length ? publishers.join(', ') : String(event.channel || 'RSS');
    }
    return String(event && event.channel || 'не указан').split(',').map(function(name) {
      return name.trim();
    }).filter(Boolean).map(function(name) { return '@' + name; }).join(', ') || 'не указан';
  }

  function formatProvenanceDate(value) {
    if (!value) return '';
    var date = new Date(value);
    return isFinite(date.getTime()) ? date.toLocaleString('ru-RU') : '';
  }

  function getEventSourceRecords(event) {
    var records = Array.isArray(event && event.sources) ? event.sources.filter(Boolean) : [];
    if (!records.length) {
      var channels = String(event && event.channel || '').split(',').map(function(name) {
        return name.trim();
      }).filter(Boolean);
      records = channels.map(function(channel) {
        return {
          channel: channel,
          source_type: event && event.source_type || 'telegram',
          url: channels.length === 1 ? event.url : null,
          date: event && event.date || null
        };
      });
      if (!records.length && event && event.url) {
        records.push({ channel: event.channel || 'Источник', url: event.url, date: event.date || null });
      }
    }
    return records;
  }

  return Object.freeze({
    getEventSourceLabel: getEventSourceLabel,
    formatProvenanceDate: formatProvenanceDate,
    getEventSourceRecords: getEventSourceRecords
  });
});
