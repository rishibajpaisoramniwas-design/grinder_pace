// ── FETCH AQI ────────────────────────────────────────────────────────
function fetchAQI(lat, lon) {
    fetch(`https://api.openweathermap.org/data/2.5/air_pollution`
        + `?lat=${lat}&lon=${lon}&appid=${API_KEY}`)
        .then(r => r.json())
        .then(data => {
            savedAQI = data;
            const aqi    = data.list[0].main.aqi;
            const labels = ['', 'Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];
            const colors = ['', '#6ddc82', '#ffc850', '#ff9950', '#ff6464', '#b060c0'];
            const chip   = document.getElementById('aqiChip');
            if (chip) {
                chip.textContent      = labels[aqi] || 'Unknown';
                chip.style.background = (colors[aqi] || '#a0d4ff') + '33';
                chip.style.color      = colors[aqi]  || '#a0d4ff';
                chip.style.border     = `1px solid ${colors[aqi] || '#a0d4ff'}66`;
            }
        })
        .catch(() => {
            const chip = document.getElementById('aqiChip');
            if (chip) {
                chip.textContent = 'Unavailable';
                chip.style.color = 'rgba(200,230,255,0.5)';
            }
        });
}

// ── FETCH WEATHER ────────────────────────────────────────────────────
function fetchWeather(pos) {
    savedPosition = pos;
    const lat = pos.coords.latitude;
    const lon = pos.coords.longitude;
    const ts  = Date.now();

    Promise.all([
        fetch(`https://api.openweathermap.org/data/2.5/weather`
            + `?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&_=${ts}`)
            .then(r => r.json()),
        fetch(`https://api.openweathermap.org/data/2.5/forecast`
            + `?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&_=${ts}`)
            .then(r => r.json())
    ])
    .then(([weather, forecast]) => {
        savedWeather  = weather;
        savedForecast = forecast;
        fillPage(weather, forecast);
        fetchAQI(lat, lon);
        markUpdated();
    })
    .catch(() => showError('Could not load weather data'));
}

// ── FILL THE ENTIRE PAGE ─────────────────────────────────────────────
function fillPage(w, forecast) {
    const ul = unitLabel();

    // City
    document.getElementById('cityName').innerText = `📡 ${w.name}, ${w.sys.country}`;

    // ── Overview ──────────────────────────────────
    document.getElementById('weatherEmoji').innerText = weatherEmoji(w.weather[0].main);
    document.getElementById('bigTemp').innerText      = `${convertTemp(w.main.temp)}${ul}`;
    document.getElementById('weatherWord').innerText  = w.weather[0].description;
    document.getElementById('feelsLine').innerText    =
        `Feels like ${convertTemp(w.main.feels_like)}${ul}`;

    // ── Mini boxes ────────────────────────────────
    const hum   = w.main.humidity;
    const wind  = Math.round(w.wind.speed * 3.6);
    const vis   = (w.visibility / 1000).toFixed(1);
    const press = w.main.pressure;

    document.getElementById('humidVal').innerText = `${hum}%`;
    document.getElementById('windVal').innerText  = `${wind} km/h`;
    document.getElementById('visVal').innerText   = `${vis} km`;
    document.getElementById('pressVal').innerText = `${press} hPa`;

    // Mini bars
    document.getElementById('humidBar').style.width =
        `${hum}%`;
    document.getElementById('windBar').style.width  =
        `${Math.min(wind / 1.2, 100)}%`;
    document.getElementById('visBar').style.width   =
        `${Math.min(parseFloat(vis) * 10, 100)}%`;
    document.getElementById('pressBar').style.width =
        `${Math.min(((press - 950) / 100) * 100, 100)}%`;

    // Mini badges
    function setBadge(id, cls, label) {
        const el = document.getElementById(id);
        if (!el) return;
        el.className   = 'mini-badge ' + cls;
        el.textContent = label;
    }

    const [hCls, hLabel] = badgeClass(hum,             'humidity');
    const [wCls, wLabel] = badgeClass(wind,             'wind');
    const [vCls, vLabel] = badgeClass(parseFloat(vis),  'vis');
    const [pCls, pLabel] = badgeClass(press,            'pressure');

    setBadge('humidBadge', hCls, hLabel);
    setBadge('windBadge',  wCls, wLabel);
    setBadge('visBadge',   vCls, vLabel);
    setBadge('pressBadge', pCls, pLabel);

    // ── Sunrise / Sunset ──────────────────────────
    const riseMs      = w.sys.sunrise * 1000;
    const setMs       = w.sys.sunset  * 1000;
    const daylightHrs = ((setMs - riseMs) / 3600000).toFixed(1);

    document.getElementById('sunriseTime').innerText =
        new Date(riseMs).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });
    document.getElementById('sunsetTime').innerText  =
        new Date(setMs).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });
    document.getElementById('daylightPill').textContent =
        `☀️ ${daylightHrs} hrs daylight`;

    // ── Details tab ───────────────────────────────
    document.getElementById('tempRange').innerText   =
        `${convertTemp(w.main.temp_min)}${ul} / ${convertTemp(w.main.temp_max)}${ul}`;
    document.getElementById('dewPointVal').innerText =
        `${convertTemp(dewPoint(w.main.temp, w.main.humidity))}${ul}`;
    document.getElementById('cloudVal').innerText    = `${w.clouds.all}%`;
    document.getElementById('windDirVal').innerText  =
        `${compassDir(w.wind.deg)} (${w.wind.deg}°)`;
    document.getElementById('seaVal').innerText      =
        w.main.sea_level ? `${w.main.sea_level} hPa` : 'N/A';
    document.getElementById('rainVal').innerText     =
        w.rain ? `${w.rain['1h'] || 0} mm` : '0 mm';

    // ── Hourly tab ────────────────────────────────
    const hours   = buildHourly(forecast.list);
    const hourRow = document.getElementById('hourRow');
    hourRow.innerHTML = '';
    let firstHour = true;
    const todayStr = new Date().toDateString();

    hours.forEach(item => {
        const isToday  = item.time.toDateString() === todayStr;
        const timeText = item.time.toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });
        const dayText  = isToday
            ? ''
            : item.time.toLocaleDateString([], { weekday:'short' }) + ' ';

        const box     = document.createElement('div');
        box.className = 'hour-box' + (firstHour ? ' right-now' : '');
        box.setAttribute('title', `${item.desc} — ${convertTemp(item.temp)}${ul}`);

        const rainDot = item.rain > 0 ? 'show' : '';

        box.innerHTML = `
            <div class="hour-time">${firstHour ? '🔴 Now' : dayText + timeText}</div>
            <div class="hour-emoji">${weatherEmoji(item.type)}</div>
            <div class="hour-temp">${convertTemp(item.temp)}${ul}</div>
            <div class="hour-word">${simpleWord(item.desc)}</div>
            <div class="hour-rain-dot ${rainDot}" title="${item.rain} mm rain"></div>
        `;

        box.onclick = () => {
            openPopup('hourDetail', {
                time : firstHour ? 'Right Now' : dayText + timeText,
                emoji: weatherEmoji(item.type),
                temp : `${convertTemp(item.temp)}${ul}`,
                desc : item.desc,
                rain : item.rain
            });
        };

        hourRow.appendChild(box);
        firstHour = false;
    });

    drawChart(hours);

    // ── Weekly tab ────────────────────────────────
    const weekList = document.getElementById('weekList');
    weekList.innerHTML = '';

    const days = {};
    forecast.list.forEach(item => {
        const key = new Date(item.dt * 1000).toDateString();
        if (!days[key]) days[key] = {
            items: [], temps: [], types: [], humidity: [], wind: []
        };
        days[key].items.push(item);
        days[key].temps.push(item.main.temp);
        days[key].types.push(item.weather[0].main);
        days[key].humidity.push(item.main.humidity);
        days[key].wind.push(item.wind.speed * 3.6);
    });

    Object.entries(days).slice(0, 7).forEach(([, day]) => {
        const firstItem = day.items[0];
        const date      = new Date(firstItem.dt * 1000);
        const lo        = Math.min(...day.temps);
        const hi        = Math.max(...day.temps);
        const avgHum    = Math.round(
            day.humidity.reduce((a, b) => a + b, 0) / day.humidity.length
        );
        const avgWind   = Math.round(
            day.wind.reduce((a, b) => a + b, 0) / day.wind.length
        );
        const topType   = day.types.sort((a, b) =>
            day.types.filter(v => v === b).length -
            day.types.filter(v => v === a).length
        )[0];

        const row = document.createElement('div');
        row.className = 'day-row';

        const dateLabel = date.toLocaleDateString([], {
            weekday:'short', month:'short', day:'numeric'
        });

        row.innerHTML = `
            <div class="day-row-top">
                <div class="day-name">${dateLabel}</div>
                <div class="day-emoji">${weatherEmoji(topType)}</div>
                <div class="day-word">${simpleWord(firstItem.weather[0].description)}</div>
                <div class="day-temp">${convertTemp(lo)}° / ${convertTemp(hi)}°</div>
                <div class="day-expand-arrow">›</div>
            </div>
            <div class="day-detail-panel">
                <div class="day-detail-grid">
                    <div class="day-detail-item">
                        <div class="day-detail-label">💧 Avg Humidity</div>
                        <div class="day-detail-value">${avgHum}%</div>
                    </div>
                    <div class="day-detail-item">
                        <div class="day-detail-label">💨 Avg Wind</div>
                        <div class="day-detail-value">${avgWind} km/h</div>
                    </div>
                    <div class="day-detail-item">
                        <div class="day-detail-label">🌡️ Low</div>
                        <div class="day-detail-value">${convertTemp(lo)}${ul}</div>
                    </div>
                    <div class="day-detail-item">
                        <div class="day-detail-label">🌡️ High</div>
                        <div class="day-detail-value">${convertTemp(hi)}${ul}</div>
                    </div>
                </div>
                <div class="day-action-strip">
                    <button class="day-action"
                        onclick="event.stopPropagation();
                                 openPopup('dressing_day',
                                     {temp:${Math.round((lo + hi) / 2)},
                                      desc:'${firstItem.weather[0].description}'})">
                        👗 What to Wear
                    </button>
                    <button class="day-action"
                        onclick="event.stopPropagation();
                                 shareDay('${dateLabel}',
                                     ${convertTemp(lo)}, ${convertTemp(hi)},
                                     '${ul}',
                                     '${firstItem.weather[0].description}')">
                        📤 Share This Day
                    </button>
                    <button class="day-action"
                        onclick="event.stopPropagation();
                                 goToTab('hourly', document.querySelectorAll('.nav-tab')[2])">
                        ⏰ See Hourly
                    </button>
                </div>
            </div>
        `;

        row.onclick = () => {
            row.classList.toggle('expanded');
            row.querySelector('.day-detail-panel').classList.toggle('open');
        };

        weekList.appendChild(row);
    });

    // Show page
    document.getElementById('spinner').classList.add('gone');
    document.getElementById('allContent').classList.remove('gone');
}