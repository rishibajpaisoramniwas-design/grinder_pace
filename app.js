// ── CLOCK ────────────────────────────────────────────────────────────
setInterval(() => {
    const now = new Date();
    const el  = document.getElementById('clock');
    if (el) el.innerText =
        `🕐 ${now.toLocaleTimeString('en-US', {
            hour  : '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        })}`;
}, 1000);

// ── AUTO-REFRESH every 5 minutes ─────────────────────────────────────
setInterval(() => {
    if (savedPosition) fetchWeather(savedPosition);
}, 300000);

// ── MARK LAST UPDATED TIME ───────────────────────────────────────────
function markUpdated() {
    const now = new Date();
    const el  = document.getElementById('updateTime');
    if (el) el.innerText =
        `Updated: ${now.toLocaleTimeString([], {
            hour  : '2-digit',
            minute: '2-digit'
        })}`;
}

// ── ERROR DISPLAY ────────────────────────────────────────────────────
function showError(msg, isPermission) {
    const note    = document.getElementById('errorNote');
    const spinner = document.getElementById('spinner');

    if (spinner) spinner.classList.add('gone');

    if (!note) return;

    note.classList.remove('gone');

    if (isPermission) {
        note.innerHTML = `
            <div style="
                max-width: 520px;
                margin: 0 auto;
                background: rgba(15,30,50,0.60);
                border: 1px solid rgba(255,160,160,0.4);
                border-radius: 16px;
                padding: 30px;
                backdrop-filter: blur(8px);
            ">
                <div style="font-size:48px; margin-bottom:16px;">📍</div>

                <div style="
                    font-size: 18px;
                    font-weight: bold;
                    color: #ffb3b3;
                    margin-bottom: 12px;
                ">Location Access Blocked</div>

                <div style="
                    font-size: 13px;
                    color: rgba(220,240,255,0.85);
                    line-height: 1.8;
                    margin-bottom: 20px;
                ">
                    VisteriaCloud Pro needs your location to fetch local weather data.
                    Your browser has blocked location access because the prompt was
                    dismissed too many times.
                </div>

                <div style="
                    background: rgba(255,200,80,0.10);
                    border: 1px solid rgba(255,200,80,0.30);
                    border-radius: 10px;
                    padding: 16px;
                    margin-bottom: 20px;
                    text-align: left;
                ">
                    <div style="
                        font-size: 11px;
                        font-weight: bold;
                        color: #ffc850;
                        letter-spacing: 2px;
                        margin-bottom: 10px;
                    ">🔧 HOW TO FIX</div>

                    <div style="
                        font-size: 12px;
                        color: rgba(220,240,255,0.85);
                        line-height: 2;
                    ">
                        <strong style="color:#a0d4ff;">Chrome / Edge:</strong><br>
                        Click the 🔒 lock icon next to the URL →
                        <em>Site settings</em> →
                        Set <strong>Location</strong> to <strong>Allow</strong>
                        → Refresh<br><br>

                        <strong style="color:#a0d4ff;">Firefox:</strong><br>
                        Click the 🔒 lock icon → <em>Connection Secure</em>
                        → <em>More Information</em>
                        → <em>Permissions</em> tab
                        → Allow Location<br><br>

                        <strong style="color:#a0d4ff;">Safari:</strong><br>
                        Safari menu → <em>Settings for This Website</em>
                        → Set Location to Allow
                    </div>
                </div>

                <div style="
                    display: flex;
                    gap: 10px;
                    flex-wrap: wrap;
                    justify-content: center;
                ">
                    <button onclick="retryLocation()" style="
                        background: rgba(60,100,150,0.70);
                        border: 1px solid rgba(160,212,255,0.40);
                        color: #a0d4ff;
                        padding: 10px 22px;
                        border-radius: 20px;
                        font-size: 12px;
                        font-weight: bold;
                        cursor: pointer;
                        transition: all 0.3s;
                    ">🔄 Try Again</button>

                    <button onclick="showCitySearch()" style="
                        background: rgba(40,70,110,0.60);
                        border: 1px solid rgba(160,212,255,0.30);
                        color: rgba(200,230,255,0.9);
                        padding: 10px 22px;
                        border-radius: 20px;
                        font-size: 12px;
                        font-weight: bold;
                        cursor: pointer;
                        transition: all 0.3s;
                    ">🔍 Search City Instead</button>
                </div>

                <!-- City search fallback -->
                <div id="citySearchBox" style="display:none; margin-top:20px;">
                    <div style="
                        font-size: 11px;
                        font-weight: bold;
                        color: rgba(160,212,255,0.7);
                        letter-spacing: 2px;
                        margin-bottom: 10px;
                    ">ENTER YOUR CITY</div>
                    <div style="display:flex; gap:8px;">
                        <input
                            id="cityInput"
                            type="text"
                            placeholder="e.g. London, Tokyo, New York..."
                            onkeydown="if(event.key==='Enter') searchCity()"
                            style="
                                flex: 1;
                                background: rgba(20,40,70,0.60);
                                border: 1px solid rgba(160,212,255,0.35);
                                border-radius: 8px;
                                padding: 10px 14px;
                                color: white;
                                font-size: 13px;
                                font-weight: bold;
                                outline: none;
                            "
                        />
                        <button onclick="searchCity()" style="
                            background: rgba(60,100,150,0.70);
                            border: 1px solid rgba(160,212,255,0.40);
                            color: #a0d4ff;
                            padding: 10px 18px;
                            border-radius: 8px;
                            font-size: 13px;
                            font-weight: bold;
                            cursor: pointer;
                        ">Go</button>
                    </div>
                    <div id="citySearchError" style="
                        display:none;
                        margin-top: 8px;
                        font-size: 11px;
                        color: #ffb3b3;
                        font-weight: bold;
                    "></div>
                </div>

            </div>
        `;
    } else {
        note.innerHTML = `
            <div style="
                max-width: 400px;
                margin: 0 auto;
                background: rgba(15,30,50,0.60);
                border: 1px solid rgba(255,160,160,0.4);
                border-radius: 16px;
                padding: 25px;
                backdrop-filter: blur(8px);
            ">
                <div style="font-size:36px; margin-bottom:12px;">❌</div>
                <div style="
                    font-size:15px;
                    font-weight:bold;
                    color:#ffb3b3;
                    margin-bottom:12px;
                ">${msg}</div>
                <button onclick="retryLocation()" style="
                    background: rgba(60,100,150,0.70);
                    border: 1px solid rgba(160,212,255,0.40);
                    color: #a0d4ff;
                    padding: 10px 22px;
                    border-radius: 20px;
                    font-size: 12px;
                    font-weight: bold;
                    cursor: pointer;
                    margin-right: 10px;
                ">🔄 Try Again</button>
                <button onclick="showCitySearch()" style="
                    background: rgba(40,70,110,0.60);
                    border: 1px solid rgba(160,212,255,0.30);
                    color: rgba(200,230,255,0.9);
                    padding: 10px 22px;
                    border-radius: 20px;
                    font-size: 12px;
                    font-weight: bold;
                    cursor: pointer;
                    margin-top: 10px;
                ">🔍 Search City</button>

                <div id="citySearchBox" style="display:none; margin-top:20px;">
                    <div style="
                        font-size: 11px;
                        font-weight: bold;
                        color: rgba(160,212,255,0.7);
                        letter-spacing: 2px;
                        margin-bottom: 10px;
                    ">ENTER YOUR CITY</div>
                    <div style="display:flex; gap:8px;">
                        <input
                            id="cityInput"
                            type="text"
                            placeholder="e.g. London, Tokyo..."
                            onkeydown="if(event.key==='Enter') searchCity()"
                            style="
                                flex: 1;
                                background: rgba(20,40,70,0.60);
                                border: 1px solid rgba(160,212,255,0.35);
                                border-radius: 8px;
                                padding: 10px 14px;
                                color: white;
                                font-size: 13px;
                                font-weight: bold;
                                outline: none;
                            "
                        />
                        <button onclick="searchCity()" style="
                            background: rgba(60,100,150,0.70);
                            border: 1px solid rgba(160,212,255,0.40);
                            color: #a0d4ff;
                            padding: 10px 18px;
                            border-radius: 8px;
                            font-size: 13px;
                            font-weight: bold;
                            cursor: pointer;
                        ">Go</button>
                    </div>
                    <div id="citySearchError" style="
                        display:none;
                        margin-top: 8px;
                        font-size: 11px;
                        color: #ffb3b3;
                        font-weight: bold;
                    "></div>
                </div>
            </div>
        `;
    }
}

// ── SHOW CITY SEARCH BOX ─────────────────────────────────────────────
function showCitySearch() {
    const box = document.getElementById('citySearchBox');
    if (box) {
        box.style.display = 'block';
        const input = document.getElementById('cityInput');
        if (input) input.focus();
    }
}

// ── SEARCH BY CITY NAME ──────────────────────────────────────────────
function searchCity() {
    const input = document.getElementById('cityInput');
    const errEl = document.getElementById('citySearchError');
    if (!input) return;

    const city = input.value.trim();
    if (!city) {
        if (errEl) {
            errEl.style.display = 'block';
            errEl.textContent   = '⚠️ Please enter a city name.';
        }
        return;
    }

    // Show loading state
    input.disabled = true;
    if (errEl) {
        errEl.style.display = 'block';
        errEl.style.color   = 'rgba(160,212,255,0.7)';
        errEl.textContent   = '🌸 Searching...';
    }

    fetch(`https://api.openweathermap.org/data/2.5/weather`
        + `?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`)
        .then(r => {
            if (!r.ok) throw new Error('City not found');
            return r.json();
        })
        .then(data => {
            // Build a fake position object from city coords
            const fakePos = {
                coords: {
                    latitude : data.coord.lat,
                    longitude: data.coord.lon
                }
            };

            // Clear error UI
            document.getElementById('errorNote').classList.add('gone');
            document.getElementById('spinner').classList.remove('gone');

            fetchWeather(fakePos);
        })
        .catch(() => {
            input.disabled = false;
            if (errEl) {
                errEl.style.display = 'block';
                errEl.style.color   = '#ffb3b3';
                errEl.textContent   =
                    `❌ City "${city}" not found. Try a different name or spelling.`;
            }
        });
}

// ── RETRY GEOLOCATION ────────────────────────────────────────────────
function retryLocation() {
    const note    = document.getElementById('errorNote');
    const spinner = document.getElementById('spinner');

    if (note)    note.classList.add('gone');
    if (spinner) spinner.classList.remove('gone');

    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            fetchWeather,
            (err) => handleGeoError(err)
        );
    } else {
        showError('Geolocation not supported by your browser.', false);
    }
}

// ── HANDLE GEOLOCATION ERRORS ────────────────────────────────────────
function handleGeoError(err) {
    // err.code:
    // 1 = PERMISSION_DENIED
    // 2 = POSITION_UNAVAILABLE
    // 3 = TIMEOUT

    if (err.code === 1) {
        showError('Location access denied.', true);  // permission UI
    } else if (err.code === 2) {
        showError('Your position could not be determined.', false);
    } else if (err.code === 3) {
        showError('Location request timed out.', false);
    } else {
        showError('An unknown location error occurred.', false);
    }
}

// ── RELOAD WEATHER ───────────────────────────────────────────────────
function reloadWeather() {
    const btn     = document.getElementById('reloadBtn');
    const spinner = document.getElementById('spinner');
    const content = document.getElementById('allContent');

    if (btn) {
        btn.classList.add('spinning');
        setTimeout(() => btn.classList.remove('spinning'), 1500);
    }

    if (savedPosition) {
        if (spinner) spinner.classList.remove('gone');
        if (content) content.classList.add('gone');
        fetchWeather(savedPosition);
    } else {
        retryLocation();
    }
}

// ── INIT ─────────────────────────────────────────────────────────────
if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
        fetchWeather,
        (err) => handleGeoError(err),
        {
            enableHighAccuracy: false,
            timeout           : 10000,   // 10 sec max wait
            maximumAge        : 60000    // accept cached position up to 1 min old
        }
    );
} else {
    showError('Geolocation is not supported by your browser.', false);
}