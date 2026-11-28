(function(root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.OSINTRelativeTime = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function() {
  'use strict';

  function formatLastUpdateText(data, now, translate) {
    data = data && typeof data === 'object' ? data : {};
    var list = Array.isArray(data.events) ? data.events : [];
    var maxDate = data.generated_at ? new Date(data.generated_at).getTime() : 0;
    if (!isFinite(maxDate)) maxDate = 0;

    if (!maxDate) {
      list.forEach(function(event) {
        if (!event || !event.date) return;
        var timestamp = new Date(event.date).getTime();
        if (isFinite(timestamp) && timestamp > maxDate) maxDate = timestamp;
      });
    }
    if (!maxDate) return '';

    var currentTime = typeof now === 'number' && isFinite(now) ? now : Date.now();
    var t = typeof translate === 'function' ? translate : function(key) { return key; };
    var diffMinutes = Math.floor((currentTime - maxDate) / 60000);
    if (diffMinutes < 1) return t('updatedJustNow');
    if (diffMinutes < 60) return diffMinutes + ' ' + t('updatedMinutes');

    var diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return diffHours + ' ' + t('updatedHours');

    var diffDays = Math.floor(diffHours / 24);
    return diffDays + ' ' + t('updatedDays');
  }

  return Object.freeze({ formatLastUpdateText: formatLastUpdateText });
});
