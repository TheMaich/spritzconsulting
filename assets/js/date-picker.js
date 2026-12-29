/* Date picker of the simship and physical release planners. Raise the ?v= on both pages after a change. */
function buildDatePicker(input) {
  var wrap = input.closest('.date-picker-wrap');
  if (!wrap) return;
  var toggle = wrap.querySelector('.date-picker-toggle');
  var dropdown = wrap.querySelector('.date-picker-dropdown');
  var viewYear, viewMonth;
  var selected = null;
  var today = new Date(); today.setHours(0, 0, 0, 0);

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function formatDisplay(d) { return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); }
  function formatISO(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function sameDay(a, b) {
    return a.getFullYear() === b.getFullYear()
      && a.getMonth() === b.getMonth()
      && a.getDate() === b.getDate();
  }

  function renderCal() {
    var first = new Date(viewYear, viewMonth, 1);
    var startDay = first.getDay();
    var offset = (startDay + 6) % 7;
    var prevMonthLast = new Date(viewYear, viewMonth, 0).getDate();
    var daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    var months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    var weekdays = ['Mo','Tu','We','Th','Fr','Sa','Su'];

    function dayCell(date, outside) {
      var classes = ['dp-day'];
      var isPast = date < today;
      if (outside) classes.push('is-outside');
      if (sameDay(date, today)) classes.push('is-today');
      if (selected && sameDay(date, selected)) classes.push('is-selected');
      if (isPast) classes.push('is-disabled');
      return '<button type="button" class="' + classes.join(' ') + '"' + (isPast ? ' disabled' : '') + ' data-iso="' + formatISO(date) + '">' + date.getDate() + '</button>';
    }

    var atCurrentMonth = (viewYear === today.getFullYear() && viewMonth === today.getMonth());

    var html = ''
      + '<div class="dp-header">'
      + '<button type="button" class="dp-nav dp-prev' + (atCurrentMonth ? ' is-disabled' : '') + '"' + (atCurrentMonth ? ' disabled' : '') + ' aria-label="Previous month">&lsaquo;</button>'
      + '<div class="dp-title">' + months[viewMonth] + ' ' + viewYear + '</div>'
      + '<button type="button" class="dp-nav dp-next" aria-label="Next month">&rsaquo;</button>'
      + '</div>'
      + '<div class="dp-weekdays">'
      + weekdays.map(function(w){ return '<div class="dp-weekday">' + w + '</div>'; }).join('')
      + '</div>'
      + '<div class="dp-grid">';

    for (var i = offset - 1; i >= 0; i--) {
      html += dayCell(new Date(viewYear, viewMonth - 1, prevMonthLast - i), true);
    }
    for (var d = 1; d <= daysInMonth; d++) {
      html += dayCell(new Date(viewYear, viewMonth, d), false);
    }
    var totalRendered = offset + daysInMonth;
    var trailing = (7 - (totalRendered % 7)) % 7;
    for (var n = 1; n <= trailing; n++) {
      html += dayCell(new Date(viewYear, viewMonth + 1, n), true);
    }
    html += '</div>';
    dropdown.innerHTML = html;

    dropdown.querySelector('.dp-prev').addEventListener('click', function(e){
      e.stopPropagation();
      if (atCurrentMonth) return;          // never page before the current month
      viewMonth--;
      if (viewMonth < 0) { viewMonth = 11; viewYear--; }
      renderCal();
    });
    dropdown.querySelector('.dp-next').addEventListener('click', function(e){
      e.stopPropagation();
      viewMonth++;
      if (viewMonth > 11) { viewMonth = 0; viewYear++; }
      renderCal();
    });
    dropdown.querySelectorAll('.dp-day').forEach(function(btn){
      btn.addEventListener('click', function(e) {
        e.stopPropagation();
        var iso = btn.dataset.iso;
        var parts = iso.split('-');
        selected = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
        input.value = formatDisplay(selected);
        input.dataset.iso = iso;
        close();
        input.dispatchEvent(new Event('change', { bubbles: true }));
      });
    });
  }

  function open() {
    if (input.dataset.iso) {
      var parts = input.dataset.iso.split('-');
      selected = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    }
    var base = selected || today;
    viewYear = base.getFullYear();
    viewMonth = base.getMonth();
    renderCal();
    dropdown.hidden = false;
    wrap.classList.add('is-open');
    var group = wrap.closest('.calc-group');
    if (group) group.classList.add('is-picker-open');
    setTimeout(function(){
      document.addEventListener('click', handleOutside);
      document.addEventListener('keydown', handleKey);
    }, 0);
  }

  function close() {
    dropdown.hidden = true;
    wrap.classList.remove('is-open');
    var group = wrap.closest('.calc-group');
    if (group) group.classList.remove('is-picker-open');
    document.removeEventListener('click', handleOutside);
    document.removeEventListener('keydown', handleKey);
  }

  function handleOutside(e) {
    if (!wrap.contains(e.target)) close();
  }
  function handleKey(e) {
    if (e.key === 'Escape') close();
  }

  input.addEventListener('click', function(e) { e.stopPropagation(); if (dropdown.hidden) open(); else close(); });
  toggle.addEventListener('click', function(e) { e.stopPropagation(); if (dropdown.hidden) open(); else close(); });
}
