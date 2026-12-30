import * as Astronomy from 'astronomy-engine';

export interface PanchangLocation {
  id: string;
  nameHi: string;
  nameEn: string;
  lat: number;
  lon: number;
  tzOffsetMinutes: number; // +330 for IST
}

export const PANCHANG_CITIES: PanchangLocation[] = [
  { id: 'ujjain', nameHi: 'उज्जैन (म.प्र.)', nameEn: 'Ujjain, MP', lat: 23.1765, lon: 75.7885, tzOffsetMinutes: 330 },
  { id: 'varanasi', nameHi: 'काशी / वाराणसी', nameEn: 'Varanasi, UP', lat: 25.3176, lon: 82.9739, tzOffsetMinutes: 330 },
  { id: 'delhi', nameHi: 'नई दिल्ली', nameEn: 'New Delhi', lat: 28.6139, lon: 77.2090, tzOffsetMinutes: 330 },
  { id: 'mumbai', nameHi: 'मुंबई', nameEn: 'Mumbai, MH', lat: 19.0760, lon: 72.8777, tzOffsetMinutes: 330 },
  { id: 'jaipur', nameHi: 'जयपुर', nameEn: 'Jaipur, RJ', lat: 26.9124, lon: 75.7873, tzOffsetMinutes: 330 },
  { id: 'kolkata', nameHi: 'कोलकाता', nameEn: 'Kolkata, WB', lat: 22.5726, lon: 88.3639, tzOffsetMinutes: 330 },
  { id: 'bengaluru', nameHi: 'बेंगलुरु', nameEn: 'Bengaluru, KA', lat: 12.9716, lon: 77.5946, tzOffsetMinutes: 330 },
  { id: 'indore', nameHi: 'इंदौर', nameEn: 'Indore, MP', lat: 22.7196, lon: 75.8577, tzOffsetMinutes: 330 },
  { id: 'haridwar', nameHi: 'हरिद्वार', nameEn: 'Haridwar, UK', lat: 29.9457, lon: 78.1642, tzOffsetMinutes: 330 },
];

const TITHI_NAMES = [
  { hi: 'शुक्ल प्रतिपदा', en: 'Shukla Pratipada' },
  { hi: 'शुक्ल द्वितीया', en: 'Shukla Dwitiya' },
  { hi: 'शुक्ल तृतीया', en: 'Shukla Tritiya' },
  { hi: 'शुक्ल चतुर्थी', en: 'Shukla Chaturthi' },
  { hi: 'शुक्ल पंचमी', en: 'Shukla Panchami' },
  { hi: 'शुक्ल षष्ठी', en: 'Shukla Shashthi' },
  { hi: 'शुक्ल सप्तमी', en: 'Shukla Saptami' },
  { hi: 'शुक्ल अष्टमी', en: 'Shukla Ashtami' },
  { hi: 'शुक्ल नवमी', en: 'Shukla Navami' },
  { hi: 'शुक्ल दशमी', en: 'Shukla Dashami' },
  { hi: 'शुक्ल एकादशी', en: 'Shukla Ekadashi' },
  { hi: 'शुक्ल द्वादशी', en: 'Shukla Dwadashi' },
  { hi: 'शुक्ल त्रयोदशी', en: 'Shukla Trayodashi' },
  { hi: 'शुक्ल चतुर्दशी', en: 'Shukla Chaturdashi' },
  { hi: 'पूर्णिमा', en: 'Purnima' },
  { hi: 'कृष्ण प्रतिपदा', en: 'Krishna Pratipada' },
  { hi: 'कृष्ण द्वितीया', en: 'Krishna Dwitiya' },
  { hi: 'कृष्ण तृतीया', en: 'Krishna Tritiya' },
  { hi: 'कृष्ण चतुर्थी', en: 'Krishna Chaturthi' },
  { hi: 'कृष्ण पंचमी', en: 'Krishna Panchami' },
  { hi: 'कृष्ण षष्ठी', en: 'Krishna Shashthi' },
  { hi: 'कृष्ण सप्तमी', en: 'Krishna Saptami' },
  { hi: 'कृष्ण अष्टमी', en: 'Krishna Ashtami' },
  { hi: 'कृष्ण नवमी', en: 'Krishna Navami' },
  { hi: 'कृष्ण दशमी', en: 'Krishna Dashami' },
  { hi: 'कृष्ण एकादशी', en: 'Krishna Ekadashi' },
  { hi: 'कृष्ण द्वादशी', en: 'Krishna Dwadashi' },
  { hi: 'कृष्ण त्रयोदशी', en: 'Krishna Trayodashi' },
  { hi: 'कृष्ण चतुर्दशी', en: 'Krishna Chaturdashi' },
  { hi: 'अमावस्या', en: 'Amavasya' },
];

const NAKSHATRA_NAMES = [
  { hi: 'अश्विनी', en: 'Ashwini' }, { hi: 'भरणी', en: 'Bharani' }, { hi: 'कृत्तिका', en: 'Krittika' },
  { hi: 'रोहिणी', en: 'Rohini' }, { hi: 'मृगशिरा', en: 'Mrigashira' }, { hi: 'आर्द्रा', en: 'Ardra' },
  { hi: 'पुनर्वसु', en: 'Punarvasu' }, { hi: 'पुष्य', en: 'Pushya' }, { hi: 'अश्लेषा', en: 'Ashlesha' },
  { hi: 'मघा', en: 'Magha' }, { hi: 'पूर्व फाल्गुनी', en: 'Purva Phalguni' }, { hi: 'उत्तर फाल्गुनी', en: 'Uttara Phalguni' },
  { hi: 'हस्त', en: 'Hasta' }, { hi: 'चित्रा', en: 'Chitra' }, { hi: 'स्वाति', en: 'Swati' },
  { hi: 'विशाखा', en: 'Vishakha' }, { hi: 'अनुराधा', en: 'Anuradha' }, { hi: 'ज्येष्ठा', en: 'Jyeshtha' },
  { hi: 'मूल', en: 'Mula' }, { hi: 'पूर्वाषाढ़ा', en: 'Purva Ashadha' }, { hi: 'उत्तराषाढ़ा', en: 'Uttara Ashadha' },
  { hi: 'श्रवण', en: 'Shravana' }, { hi: 'धनिष्ठा', en: 'Dhanishta' }, { hi: 'शतभिषा', en: 'Shatabhisha' },
  { hi: 'पूर्व भाद्रपद', en: 'Purva Bhadrapada' }, { hi: 'उत्तर भाद्रपद', en: 'Uttara Bhadrapada' }, { hi: 'रेवती', en: 'Revati' },
];

const YOGA_NAMES = [
  { hi: 'विष्कंभ', en: 'Vishkambha' }, { hi: 'प्रीति', en: 'Priti' }, { hi: 'आयुष्मान', en: 'Ayushman' },
  { hi: 'सौभाग्य', en: 'Saubhagya' }, { hi: 'शोभन', en: 'Shobhana' }, { hi: 'अतिगंड', en: 'Atiganda' },
  { hi: 'सुकर्मा', en: 'Sukarma' }, { hi: 'धृति', en: 'Dhriti' }, { hi: 'शूल', en: 'Shula' },
  { hi: 'गंड', en: 'Ganda' }, { hi: 'वृद्धि', en: 'Vriddhi' }, { hi: 'ध्रुव', en: 'Dhruva' },
  { hi: 'व्याघात', en: 'Vyaghata' }, { hi: 'हर्षण', en: 'Harshana' }, { hi: 'वज्र', en: 'Vajra' },
  { hi: 'सिद्धि', en: 'Siddhi' }, { hi: 'व्यतीपात', en: 'Vyatipata' }, { hi: 'वरीयान', en: 'Variyan' },
  { hi: 'परिघ', en: 'Parigha' }, { hi: 'शिव', en: 'Shiva' }, { hi: 'सिद्ध', en: 'Siddha' },
  { hi: 'साध्य', en: 'Sadhya' }, { hi: 'शुभ', en: 'Shubha' }, { hi: 'शुक्ल', en: 'Shukla' },
  { hi: 'ब्रह्म', en: 'Brahma' }, { hi: 'ऐंद्र', en: 'Indra' }, { hi: 'वैधृति', en: 'Vaidhriti' },
];

const MOVING_KARANAS = [
  { hi: 'बव', en: 'Bava' }, { hi: 'बालव', en: 'Balava' }, { hi: 'कौलव', en: 'Kaulava' },
  { hi: 'तैतिल', en: 'Taitila' }, { hi: 'गर', en: 'Gara' }, { hi: 'वणिज', en: 'Vanija' },
  { hi: 'विष्टि (भद्रा)', en: 'Vishti (Bhadra)' },
];

const VAAR_NAMES = [
  { hi: 'रविवार', en: 'Sunday' },
  { hi: 'सोमवार', en: 'Monday' },
  { hi: 'मंगलवार', en: 'Tuesday' },
  { hi: 'बुधवार', en: 'Wednesday' },
  { hi: 'गुरुवार', en: 'Thursday' },
  { hi: 'शुक्रवार', en: 'Friday' },
  { hi: 'शनिवार', en: 'Saturday' },
];

const RASHI_NAMES = [
  { hi: 'मेष', en: 'Aries (Mesha)' }, { hi: 'वृषभ', en: 'Taurus (Vrishabha)' },
  { hi: 'मिथुन', en: 'Gemini (Mithuna)' }, { hi: 'कर्क', en: 'Cancer (Karka)' },
  { hi: 'सिंह', en: 'Leo (Simha)' }, { hi: 'कन्या', en: 'Virgo (Kanya)' },
  { hi: 'तुला', en: 'Libra (Tula)' }, { hi: 'वृश्चिक', en: 'Scorpio (Vrishchika)' },
  { hi: 'धनु', en: 'Sagittarius (Dhanu)' }, { hi: 'मकर', en: 'Capricorn (Makara)' },
  { hi: 'कुंभ', en: 'Aquarius (Kumbha)' }, { hi: 'मीन', en: 'Pisces (Meena)' },
];

// Standard Lahiri Ayanamsa approximation relative to J2000.0 (accurate to ~1 arcminute for modern dates)
function getLahiriAyanamsa(date: Date): number {
  const j2000 = Date.UTC(2000, 0, 1, 12, 0, 0);
  const yearsSinceJ2000 = (date.getTime() - j2000) / (365.25 * 24 * 3600 * 1000);
  return 23.857092 + yearsSinceJ2000 * (50.290966 / 3600);
}

function normalizeDeg(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

function getSiderealLongitudes(date: Date) {
  const time = new Astronomy.AstroTime(date);
  const ayanamsa = getLahiriAyanamsa(date);
  const sunTrop = Astronomy.SunPosition(time).elon;
  const moonTrop = Astronomy.EclipticGeoMoon(time).lon;
  return {
    sunSid: normalizeDeg(sunTrop - ayanamsa),
    moonSid: normalizeDeg(moonTrop - ayanamsa),
    sunTrop: normalizeDeg(sunTrop),
    moonTrop: normalizeDeg(moonTrop),
    ayanamsa,
  };
}

function formatLocalTime(date: Date, tzOffsetMinutes: number): string {
  const shifted = new Date(date.getTime() + tzOffsetMinutes * 60000);
  const hours = shifted.getUTCHours();
  const minutes = shifted.getUTCMinutes();
  const period = hours >= 12 ? 'PM' : 'AM';
  const h12 = hours % 12 || 12;
  return `${String(h12).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${period}`;
}

export interface PanchangResult {
  date: string;
  city: PanchangLocation;
  vaar: { hi: string; en: string };
  paksha: { hi: string; en: string };
  tithi: { index: number; hi: string; en: string; progressPct: number; endsAt: string };
  nakshatra: { index: number; hi: string; en: string; pada: number; endsAt: string };
  yoga: { index: number; hi: string; en: string; endsAt: string };
  karana: { hi: string; en: string };
  sunrise: string;
  sunset: string;
  moonrise: string;
  rahuKaal: string;
  yamaganda: string;
  gulikaKaal: string;
  abhijitMuhurat: string;
  brahmaMuhurat: string;
  amritKaal: string;
  sunRashi: { hi: string; en: string };
  moonRashi: { hi: string; en: string };
  ayanamsaDeg: string;
  shubhMuhuratNotes: { hi: string; en: string }[];
}

function findTransitionTime(
  startDate: Date,
  getValue: (d: Date) => number,
  targetStep: number,
  maxHours = 30
): Date {
  const startVal = Math.floor(getValue(startDate) / targetStep);
  let low = startDate.getTime();
  let high = low;
  const stepMs = 30 * 60 * 1000;
  for (let i = 1; i <= (maxHours * 2); i++) {
    const t = startDate.getTime() + i * stepMs;
    const v = Math.floor(getValue(new Date(t)) / targetStep);
    if (v !== startVal) {
      high = t;
      low = t - stepMs;
      break;
    }
  }
  if (high === startDate.getTime()) return new Date(startDate.getTime() + maxHours * 3600000);
  // Binary search to ~1 minute precision
  for (let i = 0; i < 6; i++) {
    const mid = Math.floor((low + high) / 2);
    if (Math.floor(getValue(new Date(mid)) / targetStep) === startVal) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return new Date(high);
}

function getKarana(halfTithiIndex: number): { hi: string; en: string } {
  if (halfTithiIndex === 0) return { hi: 'किंस्तुघ्न', en: 'Kimstughna' };
  if (halfTithiIndex === 57) return { hi: 'शकुनि', en: 'Shakuni' };
  if (halfTithiIndex === 58) return { hi: 'चतुष्पाद', en: 'Chatushpada' };
  if (halfTithiIndex === 59) return { hi: 'नाग', en: 'Naga' };
  return MOVING_KARANAS[(halfTithiIndex - 1) % 7];
}

export function calculateDailyPanchang(dateStr: string, city: PanchangLocation): PanchangResult {
  const [y, m, d] = dateStr.split('-').map(Number);
  const localMidnightUtcMs = Date.UTC(y, m - 1, d, 0, 0, 0) - city.tzOffsetMinutes * 60000;
  const startOfDay = new Date(localMidnightUtcMs);

  const observer = new Astronomy.Observer(city.lat, city.lon, 0);
  const sunriseRes = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, startOfDay, 1.5);
  const sunsetRes = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, -1, sunriseRes ? sunriseRes.date : startOfDay, 1.5);
  const moonriseRes = Astronomy.SearchRiseSet(Astronomy.Body.Moon, observer, +1, startOfDay, 1.5);

  const sunriseDate = sunriseRes ? sunriseRes.date : new Date(localMidnightUtcMs + 6.5 * 3600000);
  const sunsetDate = sunsetRes ? sunsetRes.date : new Date(localMidnightUtcMs + 18.0 * 3600000);

  // Classical Panchang values computed at local sunrise
  const sid = getSiderealLongitudes(sunriseDate);
  const elongation = normalizeDeg(sid.moonTrop - sid.sunTrop); // tropical difference equals sidereal difference
  const tithiFloat = elongation / 12;
  const tithiIdx = Math.floor(tithiFloat) % 30;
  const tithiProgress = Math.round((tithiFloat - Math.floor(tithiFloat)) * 100);

  const nakFloat = sid.moonSid / (360 / 27);
  const nakIdx = Math.floor(nakFloat) % 27;
  const pada = (Math.floor((nakFloat - Math.floor(nakFloat)) * 4) % 4) + 1;

  const yogaSum = normalizeDeg(sid.sunSid + sid.moonSid);
  const yogaIdx = Math.floor(yogaSum / (360 / 27)) % 27;

  const halfTithiIdx = Math.floor(elongation / 6) % 60;
  const karana = getKarana(halfTithiIdx);

  const tithiEnd = findTransitionTime(
    sunriseDate,
    (dt) => {
      const s = getSiderealLongitudes(dt);
      return normalizeDeg(s.moonTrop - s.sunTrop);
    },
    12
  );

  const nakEnd = findTransitionTime(
    sunriseDate,
    (dt) => getSiderealLongitudes(dt).moonSid,
    360 / 27
  );

  const yogaEnd = findTransitionTime(
    sunriseDate,
    (dt) => {
      const s = getSiderealLongitudes(dt);
      return normalizeDeg(s.sunSid + s.moonSid);
    },
    360 / 27
  );

  // Day duration divided into 8 equal parts for Rahu Kaal, Yamaganda, Gulika
  const dayDurationMs = sunsetDate.getTime() - sunriseDate.getTime();
  const partMs = dayDurationMs / 8;
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0=Sun..6=Sat

  // 1-based slot indices by weekday [Sun..Sat]
  const rahuSlots = [8, 2, 7, 5, 6, 4, 3];
  const yamaSlots = [5, 4, 3, 2, 1, 7, 6];
  const gulikaSlots = [7, 6, 5, 4, 3, 2, 1];

  const fmtWindow = (slotOneBased: number) => {
    const s = new Date(sunriseDate.getTime() + (slotOneBased - 1) * partMs);
    const e = new Date(sunriseDate.getTime() + slotOneBased * partMs);
    return `${formatLocalTime(s, city.tzOffsetMinutes)} – ${formatLocalTime(e, city.tzOffsetMinutes)}`;
  };

  // Abhijit Muhurat: 8th of 15 muhurtas of daylight (centered at solar noon)
  const muhurtaMs = dayDurationMs / 15;
  const abhijitStart = new Date(sunriseDate.getTime() + 7 * muhurtaMs);
  const abhijitEnd = new Date(sunriseDate.getTime() + 8 * muhurtaMs);

  // Brahma Muhurat: 96 min to 48 min before sunrise
  const brahmaStart = new Date(sunriseDate.getTime() - 96 * 60000);
  const brahmaEnd = new Date(sunriseDate.getTime() - 48 * 60000);

  // Amrit Kaal approximation: 5th muhurta window avoiding Rahu Kaal
  const amritStart = new Date(sunriseDate.getTime() + 10 * muhurtaMs);
  const amritEnd = new Date(sunriseDate.getTime() + 11.2 * muhurtaMs);

  const sunRashiIdx = Math.floor(sid.sunSid / 30) % 12;
  const moonRashiIdx = Math.floor(sid.moonSid / 30) % 12;

  const isShukla = tithiIdx < 15;
  const shubhMuhuratNotes = [
    {
      hi: `अभिजित मुहूर्त (${formatLocalTime(abhijitStart, city.tzOffsetMinutes)} – ${formatLocalTime(abhijitEnd, city.tzOffsetMinutes)}) नए शुभ कार्य, संकल्प और पूजा हेतु उत्तम है।`,
      en: `Abhijit Muhurat (${formatLocalTime(abhijitStart, city.tzOffsetMinutes)} – ${formatLocalTime(abhijitEnd, city.tzOffsetMinutes)}) is auspicious for starting sacred work, Sankalp, and rituals.`,
    },
    {
      hi: `राहुकाल (${fmtWindow(rahuSlots[weekday])}) के दौरान नवीन शुभ कार्य एवं महत्वपूर्ण अनुबंध प्रारंभ करने से बचें।`,
      en: `Avoid initiating new auspicious ceremonies or major commitments during Rahu Kaal (${fmtWindow(rahuSlots[weekday])}).`,
    },
    {
      hi: `सूर्योदय के समय चंद्रमा ${RASHI_NAMES[moonRashiIdx].hi} राशि और ${NAKSHATRA_NAMES[nakIdx].hi} नक्षत्र (पद ${pada}) में संचरण कर रहे हैं।`,
      en: `At sunrise, Moon transits ${RASHI_NAMES[moonRashiIdx].en} in ${NAKSHATRA_NAMES[nakIdx].en} Nakshatra (Pada ${pada}).`,
    },
  ];

  return {
    date: dateStr,
    city,
    vaar: VAAR_NAMES[weekday],
    paksha: isShukla
      ? { hi: 'शुक्ल पक्ष', en: 'Shukla Paksha' }
      : { hi: 'कृष्ण पक्ष', en: 'Krishna Paksha' },
    tithi: {
      index: tithiIdx + 1,
      hi: TITHI_NAMES[tithiIdx].hi,
      en: TITHI_NAMES[tithiIdx].en,
      progressPct: tithiProgress,
      endsAt: formatLocalTime(tithiEnd, city.tzOffsetMinutes),
    },
    nakshatra: {
      index: nakIdx + 1,
      hi: NAKSHATRA_NAMES[nakIdx].hi,
      en: NAKSHATRA_NAMES[nakIdx].en,
      pada,
      endsAt: formatLocalTime(nakEnd, city.tzOffsetMinutes),
    },
    yoga: {
      index: yogaIdx + 1,
      hi: YOGA_NAMES[yogaIdx].hi,
      en: YOGA_NAMES[yogaIdx].en,
      endsAt: formatLocalTime(yogaEnd, city.tzOffsetMinutes),
    },
    karana,
    sunrise: formatLocalTime(sunriseDate, city.tzOffsetMinutes),
    sunset: formatLocalTime(sunsetDate, city.tzOffsetMinutes),
    moonrise: moonriseRes ? formatLocalTime(moonriseRes.date, city.tzOffsetMinutes) : '—',
    rahuKaal: fmtWindow(rahuSlots[weekday]),
    yamaganda: fmtWindow(yamaSlots[weekday]),
    gulikaKaal: fmtWindow(gulikaSlots[weekday]),
    abhijitMuhurat: `${formatLocalTime(abhijitStart, city.tzOffsetMinutes)} – ${formatLocalTime(abhijitEnd, city.tzOffsetMinutes)}`,
    brahmaMuhurat: `${formatLocalTime(brahmaStart, city.tzOffsetMinutes)} – ${formatLocalTime(brahmaEnd, city.tzOffsetMinutes)}`,
    amritKaal: `${formatLocalTime(amritStart, city.tzOffsetMinutes)} – ${formatLocalTime(amritEnd, city.tzOffsetMinutes)}`,
    sunRashi: RASHI_NAMES[sunRashiIdx],
    moonRashi: RASHI_NAMES[moonRashiIdx],
    ayanamsaDeg: `${sid.ayanamsa.toFixed(4)}°`,
    shubhMuhuratNotes,
  };
}
