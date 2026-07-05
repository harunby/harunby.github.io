// prayer-times.js — Fetches prayer times from Aladhan API for Freiburg
const PrayerTimes = {
  LAT: 48.05,
  LNG: 7.87,
  METHOD: 13, // Diyanet (Turkey) — close to IGBD/Hanafi usage
  SCHOOL: 1,  // Hanafi

  async fetchToday() {
    try {
      const res = await fetch(
        `https://api.aladhan.com/v1/timings?latitude=${this.LAT}&longitude=${this.LNG}&method=${this.METHOD}&school=${this.SCHOOL}`
      );
      const data = await res.json();
      return data.data;
    } catch (e) {
      console.error('Prayer times fetch error:', e);
      return null;
    }
  },

  async fetchMonth(year, month) {
    try {
      const res = await fetch(
        `https://api.aladhan.com/v1/calendar/${year}/${month}?latitude=${this.LAT}&longitude=${this.LNG}&method=${this.METHOD}&school=${this.SCHOOL}`
      );
      const data = await res.json();
      return data.data;
    } catch (e) {
      console.error('Monthly prayer times fetch error:', e);
      return null;
    }
  },

  renderWidget(data) {
    if (!data) return;
    const timings = data.timings;
    const prayers = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    prayers.forEach(name => {
      const el = document.getElementById(`prayer-${name.toLowerCase()}`);
      if (el) {
        const timeStr = timings[name].replace(/ \(.*\)/, '');
        el.textContent = timeStr;
        el.classList.remove('loading');

        // Highlight active prayer
        const [h, m] = timeStr.split(':').map(Number);
        const prayerMinutes = h * 60 + m;
        const item = el.closest('.prayer-item');
        if (item) item.classList.remove('active');
      }
    });

    // Find active prayer (most recent one that has passed)
    let activeIdx = -1;
    for (let i = prayers.length - 1; i >= 0; i--) {
      const timeStr = timings[prayers[i]].replace(/ \(.*\)/, '');
      const [h, m] = timeStr.split(':').map(Number);
      if (currentMinutes >= h * 60 + m) { activeIdx = i; break; }
    }
    if (activeIdx >= 0) {
      const el = document.getElementById(`prayer-${prayers[activeIdx].toLowerCase()}`);
      if (el) el.closest('.prayer-item')?.classList.add('active');
    }

    // Date display
    const dateEl = document.getElementById('prayer-date');
    if (dateEl && data.date) {
      const greg = data.date.readable;
      const hijri = `${data.date.hijri.day} ${data.date.hijri.month.en} ${data.date.hijri.year}`;
      dateEl.textContent = `${greg} · ${hijri}`;
    }
  },

  renderMonthlyTable(monthData) {
    const tbody = document.getElementById('monthly-tbody');
    if (!tbody || !monthData) return;
    tbody.innerHTML = '';

    const today = new Date().getDate();
    const prayers = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

    monthData.forEach(day => {
      const tr = document.createElement('tr');
      const dayNum = parseInt(day.date.gregorian.day);
      if (dayNum === today) tr.classList.add('today');

      const dayNames = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
      const dateObj = new Date(day.date.gregorian.date.split('-').reverse().join('-'));
      const dayName = dayNames[dateObj.getDay()] || '';

      tr.innerHTML = `<td>${dayNum}</td><td>${dayName}</td>` +
        prayers.map(p => `<td>${day.timings[p].replace(/ \(.*\)/, '')}</td>`).join('');
      tbody.appendChild(tr);
    });
  },

  async init() {
    const data = await this.fetchToday();
    if (data) this.renderWidget(data);

    // Monthly table if on prayer page
    if (document.getElementById('monthly-tbody')) {
      const now = new Date();
      const monthData = await this.fetchMonth(now.getFullYear(), now.getMonth() + 1);
      if (monthData) this.renderMonthlyTable(monthData);
    }
  }
};

window.PrayerTimes = PrayerTimes;
