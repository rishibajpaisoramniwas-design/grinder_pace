// ── TAB NAVIGATION ───────────────────────────────────────────────────
function goToTab(which, btn) {
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('picked'));
    document.querySelectorAll('.tab-page').forEach(p => p.classList.remove('showing'));
    if (btn) btn.classList.add('picked');
    document.getElementById(which).classList.add('showing');
}

// ── DETAIL EXPAND (Details tab rows) ────────────────────────────────
function toggleDetail(line) {
    const next = line.nextElementSibling;
    if (!next || !next.classList.contains('detail-expand')) return;
    next.classList.toggle('open');
    const arrow = line.querySelector('.detail-arrow');
    if (arrow) arrow.textContent = next.classList.contains('open') ? '⌄' : '›';
}

// ── MINI BOX FLIP ────────────────────────────────────────────────────
function flipBox(el) {
    el.classList.toggle('open');
}

// ── UNIT TOGGLE ──────────────────────────────────────────────────────
function toggleUnit() {
    isCelsius = !isCelsius;
    document.getElementById('unitToggle').textContent =
        isCelsius ? 'Switch to °F' : 'Switch to °C';
    if (savedWeather && savedForecast) fillPage(savedWeather, savedForecast);
}

// ── TOAST ────────────────────────────────────────────────────────────
function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('visible');
    setTimeout(() => t.classList.remove('visible'), 3000);
}

// ── SHARE CURRENT WEATHER ────────────────────────────────────────────
function shareWeather() {
    if (!savedWeather) return;
    const w    = savedWeather;
    const text = `🌸 Weather in ${w.name}: ${convertTemp(w.main.temp)}${unitLabel()}, `
               + `${w.weather[0].description} — via VisteriaCloud Pro`;
    if (navigator.share) {
        navigator.share({ title: 'VisteriaCloud Pro', text }).catch(() => {});
    } else {
        navigator.clipboard.writeText(text)
            .then(()  => showToast('📋 Copied to clipboard!'))
            .catch(()  => showToast('📋 ' + text));
    }
}

// ── SHARE A DAY ──────────────────────────────────────────────────────
function shareDay(name, lo, hi, ul, desc) {
    const text = `🌸 ${name}: ${lo}${ul} – ${hi}${ul}, ${desc} — via VisteriaCloud Pro`;
    if (navigator.share) {
        navigator.share({ title: 'VisteriaCloud Pro', text }).catch(() => {});
    } else {
        navigator.clipboard.writeText(text)
            .then(() => showToast('📋 Copied!'))
            .catch(() => {});
    }
}

// ── TEMPERATURE CHART ────────────────────────────────────────────────
function drawChart(hours) {
    const svg   = document.getElementById('tempChart');
    const temps = hours.map(h => h.temp);
    const mn    = Math.min(...temps) - 2;
    const mx    = Math.max(...temps) + 2;
    const W     = 800, H = 120, pad = 15;

    const x = i => pad + (i / (temps.length - 1)) * (W - pad * 2);
    const y = t => H - pad - ((t - mn) / (mx - mn)) * (H - pad * 2);

    let path = `M ${x(0)} ${y(temps[0])}`;
    for (let i = 1; i < temps.length; i++) {
        const cpx = (x(i - 1) + x(i)) / 2;
        path += ` C ${cpx} ${y(temps[i - 1])}, ${cpx} ${y(temps[i])}, ${x(i)} ${y(temps[i])}`;
    }

    const fill = path + ` L ${x(temps.length - 1)} ${H} L ${x(0)} ${H} Z`;

    svg.innerHTML = `
        <defs>
            <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stop-color="#a0d4ff" stop-opacity="0.4"/>
                <stop offset="100%" stop-color="#a0d4ff" stop-opacity="0.02"/>
            </linearGradient>
        </defs>
        <path d="${fill}" fill="url(#chartGrad)"/>
        <path d="${path}" fill="none" stroke="#a0d4ff" stroke-width="2.5" stroke-linecap="round"/>
        ${temps.map((t, i) => `
            <circle cx="${x(i)}" cy="${y(t)}" r="3" fill="#a0d4ff" opacity="0.7"/>
            ${i % 4 === 0
                ? `<text x="${x(i)}" y="${y(t) - 8}" fill="rgba(200,230,255,0.7)"
                         font-size="9" text-anchor="middle" font-weight="bold">
                       ${convertTemp(t)}${unitLabel()}
                   </text>`
                : ''}
        `).join('')}
    `;
}

// ── POPUP SYSTEM ─────────────────────────────────────────────────────
function openPopup(type, extra) {
    const bg   = document.getElementById('popupBg');
    const head = document.getElementById('popupHeading');
    const body = document.getElementById('popupBody');
    const w    = savedWeather;
    const ul   = unitLabel();

    bg.classList.add('showing');

    // ─── current ───
    if (type === 'current' && w) {
        head.innerHTML = `${weatherEmoji(w.weather[0].main)} Current Weather`;
        body.innerHTML = `
            <p class="popup-line"><strong>📍 Location:</strong> ${w.name}, ${w.sys.country}</p>
            <p class="popup-line"><strong>🌡️ Temperature:</strong> ${convertTemp(w.main.temp)}${ul}</p>
            <p class="popup-line"><strong>🤔 Feels Like:</strong> ${convertTemp(w.main.feels_like)}${ul}</p>
            <p class="popup-line"><strong>⬇️ Min / ⬆️ Max:</strong>
                ${convertTemp(w.main.temp_min)}${ul} / ${convertTemp(w.main.temp_max)}${ul}</p>
            <p class="popup-line"><strong>🌤️ Condition:</strong> ${w.weather[0].description}</p>
            <p class="popup-line"><strong>💧 Humidity:</strong> ${w.main.humidity}%</p>
            <p class="popup-line"><strong>💨 Wind:</strong>
                ${Math.round(w.wind.speed * 3.6)} km/h from ${compassDir(w.wind.deg)}</p>
            <p class="popup-line"><strong>👁️ Visibility:</strong>
                ${(w.visibility / 1000).toFixed(1)} km</p>
            <p class="popup-line"><strong>⏱️ Data Recorded:</strong>
                ${new Date(w.dt * 1000).toLocaleString()}</p>
            <div class="popup-divider"></div>
            <div class="popup-btn-row">
                <button class="popup-btn" onclick="shareWeather(); closePopup();">📤 Share</button>
                <button class="popup-btn"
                    onclick="closePopup(); openPopup('dressing')">👗 Outfit Tips</button>
                <button class="popup-btn"
                    onclick="closePopup();
                             goToTab('details', document.querySelectorAll('.nav-tab')[1])">
                    🌡️ Full Details
                </button>
            </div>
        `;

    // ─── dressing ───
    } else if (type === 'dressing' && w) {
        const adv = dressingAdvice(w.main.temp, w.weather[0].description);
        head.innerHTML = `${adv.emoji} What to Wear Today`;
        body.innerHTML = `
            <p class="popup-line">
                <strong>📍 ${w.name} — ${convertTemp(w.main.temp)}${ul},
                ${w.weather[0].description}</strong>
            </p>
            <div class="popup-divider"></div>
            <p class="popup-line"><strong>👔 Outfit Suggestion:</strong><br>${adv.outfit}</p>
            <p class="popup-line"><strong>💡 Extra Tip:</strong><br>${adv.extra}</p>
            ${w.rain
                ? `<p class="popup-line"><strong>☔ Rain Alert:</strong>
                   Carry an umbrella! Rain detected.</p>` : ''}
            <div class="popup-divider"></div>
            <div class="popup-btn-row">
                <button class="popup-btn"
                    onclick="shareWeather(); closePopup();">📤 Share Weather</button>
                <button class="popup-btn" onclick="closePopup()">✕ Close</button>
            </div>
        `;

    // ─── dressing_day ───
    } else if (type === 'dressing_day' && extra) {
        const adv = dressingAdvice(extra.temp, extra.desc);
        head.innerHTML = `${adv.emoji} Outfit for this Day`;
        body.innerHTML = `
            <p class="popup-line">
                <strong>🌡️ Avg Temp:</strong> ${convertTemp(extra.temp)}${ul}
            </p>
            <p class="popup-line">
                <strong>🌤️ Condition:</strong> ${extra.desc}
            </p>
            <div class="popup-divider"></div>
            <p class="popup-line"><strong>👔 Suggestion:</strong><br>${adv.outfit}</p>
            <p class="popup-line"><strong>💡 Tip:</strong><br>${adv.extra}</p>
            <div class="popup-btn-row">
                <button class="popup-btn" onclick="closePopup()">✕ Close</button>
            </div>
        `;

    // ─── map ───
    } else if (type === 'map' && w) {
        const lat = savedPosition.coords.latitude.toFixed(4);
        const lon = savedPosition.coords.longitude.toFixed(4);
        head.innerHTML = '🗺️ Location Info';
        body.innerHTML = `
            <p class="popup-line"><strong>📍 City:</strong> ${w.name}, ${w.sys.country}</p>
            <p class="popup-line">
                <strong>🌐 Coordinates:</strong> ${lat}°N, ${lon}°E
            </p>
            <p class="popup-line">
                <strong>🕐 Local Time:</strong> ${new Date().toLocaleString()}
            </p>
            <div class="popup-divider"></div>
            <div class="popup-btn-row">
                <a class="popup-btn"
                   href="https://www.google.com/maps/@${lat},${lon},13z"
                   target="_blank" rel="noopener">🗺️ Google Maps</a>
                <a class="popup-btn"
                   href="https://www.windy.com/?${lat},${lon},10"
                   target="_blank" rel="noopener">🌬️ Windy Map</a>
                <a class="popup-btn"
                   href="https://zoom.earth/#view=${lat},${lon},9z"
                   target="_blank" rel="noopener">🛰️ Satellite View</a>
            </div>
        `;

    // ─── sunrise ───
    } else if (type === 'sunrise' && w) {
        head.innerHTML = '🌅 Sunrise Info';
        body.innerHTML = `
            <p class="popup-line"><strong>🌅 Sunrise:</strong>
                ${new Date(w.sys.sunrise * 1000)
                    .toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })}
            </p>
            <p class="popup-line"><strong>📍 Location:</strong> ${w.name}</p>
            <p class="popup-line">
                Sunrise is the moment the upper edge of the Sun appears on the horizon.
                Light typically begins brightening the sky 30–60 minutes before this time
                (civil twilight).
            </p>
            <div class="popup-btn-row">
                <button class="popup-btn"
                    onclick="closePopup(); openPopup('daylight')">☀️ Daylight Info</button>
                <button class="popup-btn" onclick="closePopup()">✕ Close</button>
            </div>
        `;

    // ─── sunset ───
    } else if (type === 'sunset' && w) {
        head.innerHTML = '🌇 Sunset Info';
        body.innerHTML = `
            <p class="popup-line"><strong>🌇 Sunset:</strong>
                ${new Date(w.sys.sunset * 1000)
                    .toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })}
            </p>
            <p class="popup-line"><strong>📍 Location:</strong> ${w.name}</p>
            <p class="popup-line">
                Sunset is when the Sun dips below the horizon. Twilight continues
                for around 30–60 minutes after sunset.
            </p>
            <div class="popup-btn-row">
                <button class="popup-btn"
                    onclick="closePopup(); openPopup('daylight')">☀️ Daylight Info</button>
                <button class="popup-btn" onclick="closePopup()">✕ Close</button>
            </div>
        `;

    // ─── daylight ───
    } else if (type === 'daylight' && w) {
        const riseMs = w.sys.sunrise * 1000;
        const setMs  = w.sys.sunset  * 1000;
        const hrs    = ((setMs - riseMs) / 3600000).toFixed(2);
        const nowMs  = Date.now();
        const pct    = nowMs > setMs  ? 100
                     : nowMs < riseMs ? 0
                     : Math.round(((nowMs - riseMs) / (setMs - riseMs)) * 100);
        head.innerHTML = '☀️ Daylight Summary';
        body.innerHTML = `
            <p class="popup-line"><strong>🌅 Sunrise:</strong>
                ${new Date(riseMs).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })}</p>
            <p class="popup-line"><strong>🌇 Sunset:</strong>
                ${new Date(setMs).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })}</p>
            <p class="popup-line"><strong>⏱️ Total Daylight:</strong> ${hrs} hours</p>
            <p class="popup-line"><strong>📊 Day Progress:</strong> ${pct}% of daylight passed</p>
            <div class="mini-bar" style="margin:15px 0; height:8px;">
                <div class="mini-bar-fill"
                     style="width:${pct}%;
                            background:linear-gradient(90deg,#ffc850,#ff9950);">
                </div>
            </div>
            <p class="popup-line">
                Longer days in summer mean more UV exposure. Shorter winter days can
                affect mood and vitamin D levels.
            </p>
            <div class="popup-btn-row">
                <button class="popup-btn" onclick="closePopup()">✕ Close</button>
            </div>
        `;

    // ─── aqi ───
    } else if (type === 'aqi') {
        head.innerHTML = '🌬️ Air Quality Index';
        if (savedAQI) {
            const aqi    = savedAQI.list[0].main.aqi;
            const comp   = savedAQI.list[0].components;
            const labels = ['', 'Good 🟢', 'Fair 🟡', 'Moderate 🟠', 'Poor 🔴', 'Very Poor 🟣'];
            body.innerHTML = `
                <p class="popup-line">
                    <strong>Overall AQI:</strong> ${labels[aqi] || 'Unknown'}
                </p>
                <div class="popup-divider"></div>
                <p class="popup-line">
                    <strong>CO (Carbon Monoxide):</strong> ${comp.co.toFixed(1)} μg/m³</p>
                <p class="popup-line">
                    <strong>NO₂ (Nitrogen Dioxide):</strong> ${comp.no2.toFixed(1)} μg/m³</p>
                <p class="popup-line">
                    <strong>O₃ (Ozone):</strong> ${comp.o3.toFixed(1)} μg/m³</p>
                <p class="popup-line">
                    <strong>PM2.5 (Fine particles):</strong> ${comp.pm2_5.toFixed(1)} μg/m³</p>
                <p class="popup-line">
                    <strong>PM10 (Coarse particles):</strong> ${comp.pm10.toFixed(1)} μg/m³</p>
                <div class="popup-divider"></div>
                <p class="popup-line" style="font-size:11px; color:rgba(200,230,255,0.6);">
                    Data from OpenWeatherMap Air Pollution API</p>
                <div class="popup-btn-row">
                    <a class="popup-btn" href="https://www.iqair.com/"
                       target="_blank" rel="noopener">🌍 IQAir Global Map</a>
                    <button class="popup-btn" onclick="closePopup()">✕ Close</button>
                </div>
            `;
        } else {
            body.innerHTML = `
                <p class="popup-line">
                    Air quality data is loading or unavailable for your location.
                </p>
                <div class="popup-btn-row">
                    <button class="popup-btn" onclick="closePopup()">✕ Close</button>
                </div>
            `;
        }

    // ─── pressure ───
    } else if (type === 'pressure' && w) {
        const press = w.main.pressure;
        const trend = press > 1020
            ? '↑ High — Clear skies expected'
            : press < 1000
                ? '↓ Low — Stormy conditions possible'
                : '→ Normal — Stable conditions';
        head.innerHTML = '🌡️ Pressure Explained';
        body.innerHTML = `
            <p class="popup-line"><strong>Current Pressure:</strong> ${press} hPa</p>
            <p class="popup-line"><strong>Trend:</strong> ${trend}</p>
            <div class="popup-divider"></div>
            <p class="popup-line">
                Atmospheric pressure is the weight of the atmosphere above you.
                Standard sea-level pressure is <strong>1013.25 hPa</strong>.
            </p>
            <p class="popup-line">
                🔼 <strong>High pressure (above 1020 hPa):</strong>
                air is sinking, skies clear, weather is settled.
            </p>
            <p class="popup-line">
                🔽 <strong>Low pressure (below 1000 hPa):</strong>
                air rises, clouds form, storms develop.
            </p>
            <div class="popup-btn-row">
                <button class="popup-btn"
                    onclick="closePopup();
                             goToTab('details', document.querySelectorAll('.nav-tab')[1])">
                    🌡️ Full Details
                </button>
                <button class="popup-btn" onclick="closePopup()">✕ Close</button>
            </div>
        `;

    // ─── visibility tips ───
    } else if (type === 'vis') {
        head.innerHTML = '👁️ Visibility & Driving Tips';
        body.innerHTML = `
            <p class="popup-line">
                Current visibility:
                <strong>${document.getElementById('visVal').innerText}</strong>
            </p>
            <div class="popup-divider"></div>
            <p class="popup-line">🟢 <strong>Above 10 km</strong> — Excellent. Drive normally.</p>
            <p class="popup-line">🟡 <strong>5–10 km</strong> — Good. Light haze may be present.</p>
            <p class="popup-line">🟠 <strong>2–5 km</strong> — Moderate. Use fog lights if needed.</p>
            <p class="popup-line">🔴 <strong>Below 2 km</strong> — Poor. Reduce speed. Use hazard lights.</p>
            <div class="popup-btn-row">
                <button class="popup-btn" onclick="closePopup()">✕ Close</button>
            </div>
        `;

    // ─── time ───
    } else if (type === 'time') {
        const now = new Date();
        head.innerHTML = '🕐 Date & Time';
        body.innerHTML = `
            <p class="popup-line"><strong>📅 Date:</strong>
                ${now.toLocaleDateString([], {
                    weekday:'long', year:'numeric', month:'long', day:'numeric'
                })}
            </p>
            <p class="popup-line"><strong>🕐 Local Time:</strong> ${now.toLocaleTimeString()}</p>
            <p class="popup-line"><strong>🌐 UTC Time:</strong> ${now.toUTCString()}</p>
            <p class="popup-line"><strong>📌 Timezone:</strong>
                ${Intl.DateTimeFormat().resolvedOptions().timeZone}
            </p>
            <div class="popup-btn-row">
                <button class="popup-btn" onclick="closePopup()">✕ Close</button>
            </div>
        `;

    // ─── hourDetail ───
    } else if (type === 'hourDetail' && extra) {
        head.innerHTML = `${extra.emoji} ${extra.time}`;
        body.innerHTML = `
            <p class="popup-line"><strong>🌡️ Temperature:</strong> ${extra.temp}</p>
            <p class="popup-line"><strong>🌤️ Condition:</strong> ${extra.desc}</p>
            ${extra.rain > 0
                ? `<p class="popup-line">
                       <strong>🌧️ Rainfall:</strong> ${extra.rain} mm
                   </p>` : ''}
            <div class="popup-btn-row">
                <button class="popup-btn"
                    onclick="closePopup(); openPopup('dressing')">👗 What to Wear</button>
                <button class="popup-btn" onclick="closePopup()">✕ Close</button>
            </div>
        `;

    // ─── about ───
    } else if (type === 'about') {
        head.innerHTML = '🌸 About VisteriaCloud Pro';
        body.innerHTML = `
            <p class="popup-line">
                VisteriaCloud Pro is a real-time weather application that uses the
                <strong>OpenWeatherMap API</strong> to deliver current conditions,
                hourly forecasts, and 7-day outlooks.
            </p>
            <p class="popup-line">
                All data is fetched live from your browser's geolocation —
                no account or sign-in required.
            </p>
            <div class="popup-divider"></div>
            <p class="popup-line"><strong>⚡ Features:</strong></p>
            <p class="popup-line">
                • Real-time temperature, wind, humidity, pressure<br>
                • Hourly forecast with temperature chart<br>
                • 7-day weekly outlook with expandable day details<br>
                • Air Quality Index (AQI)<br>
                • Outfit / dressing advisor<br>
                • Map &amp; satellite links<br>
                • Share weather with one tap<br>
                • °C / °F toggle<br>
                • Auto-refresh every 5 minutes
            </p>
            <div class="popup-divider"></div>
            <p class="popup-line"
               style="font-size:11px; color:rgba(200,230,255,0.5);">
                Weather data © OpenWeatherMap. Background image © StockCake.
            </p>
            <div class="popup-btn-row">
                <a class="popup-btn" href="https://openweathermap.org"
                   target="_blank" rel="noopener">🌍 OpenWeatherMap</a>
                <button class="popup-btn" onclick="closePopup()">✕ Close</button>
            </div>
        `;

    // ─── privacy ───
    } else if (type === 'privacy') {
        head.innerHTML = '🔒 Privacy Notice';
        body.innerHTML = `
            <p class="popup-line">
                VisteriaCloud Pro uses your device's GPS coordinates <strong>only</strong>
                to fetch local weather data from OpenWeatherMap.
            </p>
            <p class="popup-line">
                Your location is <strong>never stored, logged, or shared</strong>
                by this application. No cookies or tracking scripts are used.
            </p>
            <p class="popup-line">
                Coordinates are transmitted directly to the OpenWeatherMap API over HTTPS.
                Please review their
                <a href="https://openweathermap.org/privacy-policy"
                   target="_blank" style="color:#a0d4ff;">privacy policy</a>
                for details on how they handle location data.
            </p>
            <div class="popup-btn-row">
                <button class="popup-btn" onclick="closePopup()">✕ Close</button>
            </div>
        `;

    // ─── fallback ───
    } else {
        head.innerHTML = '❌ Not Available';
        body.innerHTML = `
            <p class="popup-line">
                Weather data is not yet loaded. Please wait and try again.
            </p>
            <div class="popup-btn-row">
                <button class="popup-btn" onclick="closePopup()">✕ Close</button>
            </div>
        `;
    }
}

function closePopup() {
    document.getElementById('popupBg').classList.remove('showing');
}

function handlePopupBgClick(e) {
    if (e.target === document.getElementById('popupBg')) closePopup();
}