// ── UNIT HELPERS ────────────────────────────────────────────────────
function convertTemp(c) {
    return isCelsius ? Math.round(c) : Math.round(c * 9 / 5 + 32);
}

function unitLabel() {
    return isCelsius ? '°C' : '°F';
}

// ── WEATHER EMOJI MAP ───────────────────────────────────────────────
function weatherEmoji(type) {
    const map = {
        'Clear'       : '☀️',
        'Clouds'      : '☁️',
        'Rain'        : '🌧️',
        'Drizzle'     : '🌦️',
        'Thunderstorm': '⛈️',
        'Snow'        : '❄️',
        'Mist'        : '🌫️',
        'Fog'         : '🌫️',
        'Haze'        : '🌫️'
    };
    return map[type] || '🌤️';
}

// ── SIMPLE CONDITION WORD ───────────────────────────────────────────
function simpleWord(desc) {
    if (desc.includes('cloud'))                                      return 'Cloudy';
    if (desc.includes('rain'))                                       return 'Rainy';
    if (desc.includes('thunder'))                                    return 'Stormy';
    if (desc.includes('clear'))                                      return 'Sunny';
    if (desc.includes('snow'))                                       return 'Snowy';
    if (desc.includes('mist') || desc.includes('fog')
                               || desc.includes('haze'))             return 'Foggy';
    return desc;
}

// ── COMPASS DIRECTION ───────────────────────────────────────────────
function compassDir(deg) {
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return dirs[Math.round(deg / 45) % 8];
}

// ── DEW POINT ───────────────────────────────────────────────────────
function dewPoint(temp, humidity) {
    const a = 17.27, b = 237.7;
    const alpha = ((a * temp) / (b + temp)) + Math.log(humidity / 100);
    return Math.round((b * alpha) / (a - alpha));
}

// ── DRESSING ADVICE ─────────────────────────────────────────────────
function dressingAdvice(temp, desc) {
    if (temp >= 30) return {
        emoji : '🩳',
        outfit: 'Light shorts and a breathable t-shirt. Stay hydrated! Sunscreen is essential.',
        extra : 'UV risk is HIGH — wear sunscreen SPF 30+. Use a hat and sunglasses.'
    };
    if (temp >= 22) return {
        emoji : '👕',
        outfit: 'Light clothing — t-shirt and jeans or light trousers are perfect.',
        extra : 'A light layer for evening is smart. Comfortable walking shoes recommended.'
    };
    if (temp >= 15) return {
        emoji : '🧥',
        outfit: 'A light jacket or hoodie over a t-shirt. Jeans are ideal.',
        extra : 'Layers are your friend today. Mornings may be chilly.'
    };
    if (temp >= 8) return {
        emoji : '🧣',
        outfit: 'Warm jacket, scarf and warm trousers. Consider gloves if windy.',
        extra : 'Dress in layers. Wind chill can make it feel colder than the reading.'
    };
    return {
        emoji : '🧤',
        outfit: 'Heavy winter coat, thermal layers, gloves, hat and warm boots.',
        extra : 'Cover exposed skin. Limit time outdoors if possible.'
    };
}

// ── BADGE CLASS + LABEL ──────────────────────────────────────────────
function badgeClass(val, type) {
    if (type === 'humidity') {
        if (val < 30 || val > 70) return ['badge-bad', val < 30 ? 'DRY' : 'HUMID'];
        if (val > 60)             return ['badge-ok',  'HIGH'];
        return ['badge-good', 'GOOD'];
    }
    if (type === 'wind') {
        if (val > 60) return ['badge-bad', 'STRONG'];
        if (val > 30) return ['badge-ok',  'BREEZY'];
        return ['badge-good', 'LIGHT'];
    }
    if (type === 'vis') {
        if (val < 5)  return ['badge-bad', 'POOR'];
        if (val < 10) return ['badge-ok',  'FAIR'];
        return ['badge-good', 'CLEAR'];
    }
    if (type === 'pressure') {
        if (val < 1000) return ['badge-bad', 'LOW'];
        if (val > 1020) return ['badge-ok',  'HIGH'];
        return ['badge-good', 'NORMAL'];
    }
    return ['badge-good', 'OK'];
}

// ── BUILD HOURLY LIST ────────────────────────────────────────────────
function buildHourly(forecastList) {
    const now    = new Date();
    const future = forecastList.filter(i => new Date(i.dt * 1000) >= now);
    const hours  = [];

    for (let i = 0; i < future.length - 1; i++) {
        const a     = future[i];
        const b     = future[i + 1];
        const aTime = new Date(a.dt * 1000);
        const aTemp = a.main.temp;
        const bTemp = b.main.temp;

        hours.push({
            time: new Date(aTime),
            temp: aTemp,
            type: a.weather[0].main,
            desc: a.weather[0].description,
            rain: (a.rain && a.rain['3h']) ? a.rain['3h'] : 0
        });
        hours.push({
            time: new Date(aTime.getTime() + 3600000),
            temp: aTemp + (bTemp - aTemp) / 3,
            type: a.weather[0].main,
            desc: a.weather[0].description,
            rain: 0
        });
        hours.push({
            time: new Date(aTime.getTime() + 7200000),
            temp: aTemp + (bTemp - aTemp) * 2 / 3,
            type: a.weather[0].main,
            desc: a.weather[0].description,
            rain: 0
        });
    }

    return hours.filter(h => h.time >= now).slice(0, 24);
}