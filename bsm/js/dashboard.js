(function () {
  const immunityEl = document.getElementById('immunityIndex');
  if (!immunityEl) return;

  function getStats() {
    try {
      return JSON.parse(localStorage.getItem('cyberimmune_stats') || '{"xp":0,"tests":0,"best":0}');
    } catch (e) {
      return { xp: 0, tests: 0, best: 0 };
    }
  }
  function getHistory() {
    try {
      return JSON.parse(localStorage.getItem('cyberimmune_history') || '[]');
    } catch (e) {
      return [];
    }
  }
  function levelFor(xp) {
    if (xp >= 900) return { name: 'Sentinel', next: null, start: 900, end: 1200 };
    if (xp >= 500) return { name: 'Хантер', next: 'Sentinel', start: 500, end: 900 };
    if (xp >= 200) return { name: 'Аналитик', next: 'Хантер', start: 200, end: 500 };
    return { name: 'Новичок', next: 'Аналитик', start: 0, end: 200 };
  }
  function render() {
    const stats = getStats();
    const hist = getHistory();
    const xp = stats.xp || 0;
    const lvl = levelFor(xp);
    document.getElementById('xpValue').textContent = xp;
    document.getElementById('levelValue').textContent = lvl.name;
    const hint = document.getElementById('levelHint');
    if (hint)
      hint.textContent = lvl.next
        ? 'ДО ' + lvl.next.toUpperCase() + ' ОСТАЛОСЬ ' + (lvl.end - xp) + ' XP'
        : 'МАКСИМАЛЬНЫЙ УРОВЕНЬ';
    const lastAcc = stats.lastAccuracy;
    const best = stats.best || 0;
    const immunity = lastAcc !== undefined ? lastAcc : hist.length ? hist[0].accuracy : 0;
    immunityEl.textContent = hist.length ? immunity : '—';
    const accEl = document.getElementById('accuracyValue');
    if (accEl) accEl.textContent = hist.length ? immunity + '%' : '—';
    const beforeVal = document.getElementById('beforeValue');
    const afterVal = document.getElementById('afterValue');
    const beforeBar = document.getElementById('beforeBar');
    const afterBar = document.getElementById('afterBar');
    if (hist.length >= 2) {
      const before = hist[hist.length - 1].accuracy;
      const after = hist[0].accuracy;
      beforeVal.textContent = before + '%';
      afterVal.textContent = after + '%';
      beforeBar.style.width = before + '%';
      afterBar.style.width = after + '%';
    } else if (hist.length === 1) {
      const only = hist[0].accuracy;
      beforeVal.textContent = '—';
      afterVal.textContent = only + '%';
      beforeBar.style.width = '0%';
      afterBar.style.width = only + '%';
    } else {
      beforeVal.textContent = '—';
      afterVal.textContent = '—';
      beforeBar.style.width = '0%';
      afterBar.style.width = '0%';
    }
    const nextEl = document.getElementById('nextLevelValue');
    const prog = document.getElementById('levelProgress');
    if (nextEl && prog) {
      if (lvl.next) {
        nextEl.textContent = xp + ' / ' + lvl.end + ' XP';
        prog.style.width =
          Math.min(100, Math.round(((xp - lvl.start) / (lvl.end - lvl.start)) * 100)) + '%';
      } else {
        nextEl.textContent = xp + ' XP — MAX';
        prog.style.width = '100%';
      }
    }
    const tbody = document.getElementById('historyTable');
    if (tbody) {
      if (!hist.length) {
        tbody.innerHTML =
          '<tr><td colspan="4" style="color:var(--muted)">Пока нет тренировок. Пройди первую — она появится здесь.</td></tr>';
      } else {
        tbody.innerHTML = '';
        hist.forEach((h) => {
          const tr = document.createElement('tr');
          tr.innerHTML =
            '<td>' +
            h.date +
            '</td><td>' +
            h.accuracy +
            '%</td><td>' +
            h.correct +
            ' / ' +
            h.total +
            '</td><td>+' +
            h.xp +
            ' XP</td>';
          tbody.appendChild(tr);
        });
      }
    }
  }
  const resetBtn = document.getElementById('resetBtn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      localStorage.removeItem('cyberimmune_history');
      localStorage.removeItem('cyberimmune_stats');
      localStorage.removeItem('cyberimmune_lang');
      render();
    });
  }
  render();
})();
