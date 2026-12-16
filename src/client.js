import {
  collection,
  doc,
  addDoc,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import {
  db,
  auth,
  onAuthStateChanged,
  signOut,
  signInWithGoogle,
  handleFirestoreError,
  OperationType,
  getStandaloneUrl,
  normalizeLocalhostOrRedirect,
  isEmbeddedPreview,
} from './firebase.js';

const PHOTO_URLS = {
  puppyToy: '/photos/puppyToy.jpg',
  youngMini: '/photos/youngMini.jpg',
  adultStandard: '/photos/adultStandard.jpg',
  seniorGentle: '/photos/seniorGentle.jpg',
  playfulPark: '/photos/playfulPark.jpg',
  mixFluffy: '/photos/mixFluffy.jpg',
  porchSnowy: '/photos/porchSnowy.jpg',
  couchSweet: '/photos/couchSweet.jpg',
};

const US_CITIES = [
  { city: 'Seattle', state: 'WA', zip: '98101', lat: 47.6062, lng: -122.3321 },
  { city: 'Tacoma', state: 'WA', zip: '98402', lat: 47.2529, lng: -122.4443 },
  { city: 'Spokane', state: 'WA', zip: '99201', lat: 47.6588, lng: -117.4260 },
  { city: 'Portland', state: 'OR', zip: '97201', lat: 45.5152, lng: -122.6784 },
  { city: 'Eugene', state: 'OR', zip: '97401', lat: 44.0521, lng: -123.0868 },
  { city: 'San Francisco', state: 'CA', zip: '94102', lat: 37.7749, lng: -122.4194 },
  { city: 'San Jose', state: 'CA', zip: '95113', lat: 37.3382, lng: -121.8863 },
  { city: 'Sacramento', state: 'CA', zip: '95814', lat: 38.5816, lng: -121.4944 },
  { city: 'Los Angeles', state: 'CA', zip: '90012', lat: 34.0522, lng: -118.2437 },
  { city: 'San Diego', state: 'CA', zip: '92101', lat: 32.7157, lng: -117.1611 },
  { city: 'Irvine', state: 'CA', zip: '92614', lat: 33.6846, lng: -117.8265 },
  { city: 'Las Vegas', state: 'NV', zip: '89101', lat: 36.1699, lng: -115.1398 },
  { city: 'Phoenix', state: 'AZ', zip: '85001', lat: 33.4484, lng: -112.0740 },
  { city: 'Tucson', state: 'AZ', zip: '85701', lat: 32.2226, lng: -110.9747 },
  { city: 'Salt Lake City', state: 'UT', zip: '84101', lat: 40.7608, lng: -111.8910 },
  { city: 'Boise', state: 'ID', zip: '83702', lat: 43.6150, lng: -116.2023 },
  { city: 'Denver', state: 'CO', zip: '80202', lat: 39.7392, lng: -104.9903 },
  { city: 'Boulder', state: 'CO', zip: '80302', lat: 40.0150, lng: -105.2705 },
  { city: 'Colorado Springs', state: 'CO', zip: '80903', lat: 38.8339, lng: -104.8214 },
  { city: 'Albuquerque', state: 'NM', zip: '87102', lat: 35.0844, lng: -106.6504 },
  { city: 'Austin', state: 'TX', zip: '78701', lat: 30.2672, lng: -97.7431 },
  { city: 'Dallas', state: 'TX', zip: '75201', lat: 32.7767, lng: -96.7970 },
  { city: 'Houston', state: 'TX', zip: '77002', lat: 29.7604, lng: -95.3698 },
  { city: 'San Antonio', state: 'TX', zip: '78205', lat: 29.4241, lng: -98.4936 },
  { city: 'Oklahoma City', state: 'OK', zip: '73102', lat: 35.4676, lng: -97.5164 },
  { city: 'Kansas City', state: 'MO', zip: '64106', lat: 39.0997, lng: -94.5786 },
  { city: 'St. Louis', state: 'MO', zip: '63101', lat: 38.6270, lng: -90.1994 },
  { city: 'Minneapolis', state: 'MN', zip: '55401', lat: 44.9778, lng: -93.2650 },
  { city: 'Des Moines', state: 'IA', zip: '50309', lat: 41.5868, lng: -93.6250 },
  { city: 'Omaha', state: 'NE', zip: '68102', lat: 41.2565, lng: -95.9345 },
  { city: 'Milwaukee', state: 'WI', zip: '53202', lat: 43.0389, lng: -87.9065 },
  { city: 'Madison', state: 'WI', zip: '53703', lat: 43.0731, lng: -89.4012 },
  { city: 'Chicago', state: 'IL', zip: '60601', lat: 41.8781, lng: -87.6298 },
  { city: 'Indianapolis', state: 'IN', zip: '46204', lat: 39.7684, lng: -86.1581 },
  { city: 'Detroit', state: 'MI', zip: '48226', lat: 42.3314, lng: -83.0458 },
  { city: 'Columbus', state: 'OH', zip: '43215', lat: 39.9612, lng: -82.9988 },
  { city: 'Cleveland', state: 'OH', zip: '44114', lat: 41.4993, lng: -81.6944 },
  { city: 'Cincinnati', state: 'OH', zip: '45202', lat: 39.1031, lng: -84.5120 },
  { city: 'Louisville', state: 'KY', zip: '40202', lat: 38.2527, lng: -85.7585 },
  { city: 'Nashville', state: 'TN', zip: '37201', lat: 36.1627, lng: -86.7816 },
  { city: 'New Orleans', state: 'LA', zip: '70112', lat: 29.9511, lng: -90.0715 },
  { city: 'Atlanta', state: 'GA', zip: '30303', lat: 33.7490, lng: -84.3880 },
  { city: 'Charlotte', state: 'NC', zip: '28202', lat: 35.2271, lng: -80.8431 },
  { city: 'Raleigh', state: 'NC', zip: '27601', lat: 35.7796, lng: -78.6382 },
  { city: 'Charleston', state: 'SC', zip: '29401', lat: 32.7765, lng: -79.9311 },
  { city: 'Jacksonville', state: 'FL', zip: '32202', lat: 30.3322, lng: -81.6557 },
  { city: 'Orlando', state: 'FL', zip: '32801', lat: 28.5383, lng: -81.3792 },
  { city: 'Tampa', state: 'FL', zip: '33602', lat: 27.9506, lng: -82.4572 },
  { city: 'Miami', state: 'FL', zip: '33131', lat: 25.7617, lng: -80.1918 },
  { city: 'Richmond', state: 'VA', zip: '23219', lat: 37.5407, lng: -77.4360 },
  { city: 'Washington', state: 'DC', zip: '20001', lat: 38.9072, lng: -77.0369 },
  { city: 'Baltimore', state: 'MD', zip: '21201', lat: 39.2904, lng: -76.6122 },
  { city: 'Pittsburgh', state: 'PA', zip: '15222', lat: 40.4406, lng: -79.9959 },
  { city: 'Philadelphia', state: 'PA', zip: '19102', lat: 39.9526, lng: -75.1652 },
  { city: 'Newark', state: 'NJ', zip: '07102', lat: 40.7357, lng: -74.1724 },
  { city: 'New York', state: 'NY', zip: '10001', lat: 40.7128, lng: -74.0060 },
  { city: 'Buffalo', state: 'NY', zip: '14202', lat: 42.8864, lng: -78.8784 },
  { city: 'Hartford', state: 'CT', zip: '06103', lat: 41.7658, lng: -72.6734 },
  { city: 'Providence', state: 'RI', zip: '02903', lat: 41.8240, lng: -71.4128 },
  { city: 'Boston', state: 'MA', zip: '02108', lat: 42.3601, lng: -71.0589 },
  { city: 'Burlington', state: 'VT', zip: '05401', lat: 44.4759, lng: -73.2121 },
  { city: 'Portland', state: 'ME', zip: '04101', lat: 43.6591, lng: -70.2568 },
  { city: 'Anchorage', state: 'AK', zip: '99501', lat: 61.2181, lng: -149.9003 },
  { city: 'Honolulu', state: 'HI', zip: '96813', lat: 21.3069, lng: -157.8583 },
];

const ZIP2_CENTROIDS = {
  '01': [42.26, -71.80, 'Central MA', 'MA'], '02': [42.36, -71.06, 'Boston Area', 'MA'], '03': [43.00, -71.45, 'New Hampshire', 'NH'],
  '04': [43.66, -70.26, 'Maine', 'ME'], '05': [44.26, -72.58, 'Vermont', 'VT'], '06': [41.55, -72.65, 'Connecticut', 'CT'],
  '07': [40.74, -74.17, 'Northern NJ', 'NJ'], '08': [39.95, -74.75, 'Southern NJ', 'NJ'], '10': [40.73, -73.99, 'New York City', 'NY'],
  '11': [40.72, -73.60, 'Long Island', 'NY'], '12': [42.65, -73.76, 'Albany Area', 'NY'], '13': [43.05, -76.15, 'Syracuse Area', 'NY'],
  '14': [42.89, -78.87, 'Western NY', 'NY'], '15': [40.44, -79.99, 'Pittsburgh Area', 'PA'], '16': [41.40, -79.70, 'NW Pennsylvania', 'PA'],
  '17': [40.27, -76.88, 'Central PA', 'PA'], '18': [40.80, -75.60, 'Eastern PA', 'PA'], '19': [39.95, -75.17, 'Philadelphia Area', 'PA'],
  '20': [38.91, -77.04, 'Washington DC', 'DC'], '21': [39.29, -76.61, 'Baltimore Area', 'MD'], '22': [38.80, -77.30, 'Northern VA', 'VA'],
  '23': [37.54, -77.44, 'Richmond Area', 'VA'], '24': [37.27, -79.94, 'SW Virginia', 'VA'], '25': [38.35, -81.63, 'West Virginia', 'WV'],
  '26': [39.29, -80.34, 'Northern WV', 'WV'], '27': [35.78, -78.64, 'Raleigh-Durham', 'NC'], '28': [35.23, -80.84, 'Charlotte Area', 'NC'],
  '29': [33.84, -81.16, 'South Carolina', 'SC'], '30': [33.75, -84.39, 'Atlanta Metro', 'GA'], '31': [32.46, -83.63, 'Central GA', 'GA'],
  '32': [30.33, -81.66, 'North Florida', 'FL'], '33': [26.12, -80.14, 'South Florida', 'FL'], '34': [27.95, -82.46, 'Tampa FL', 'FL'],
  '35': [33.52, -86.80, 'Birmingham Area', 'AL'], '36': [32.37, -86.30, 'South Alabama', 'AL'], '37': [36.16, -86.78, 'Nashville Area', 'TN'],
  '38': [35.15, -89.97, 'Memphis Area', 'TN'], '39': [32.30, -90.18, 'Mississippi', 'MS'], '40': [38.25, -85.76, 'Louisville Area', 'KY'],
  '41': [37.80, -83.80, 'Eastern KY', 'KY'], '42': [37.10, -86.45, 'Western KY', 'KY'], '43': [39.96, -83.00, 'Columbus Area', 'OH'],
  '44': [41.50, -81.69, 'Cleveland Area', 'OH'], '45': [39.10, -84.51, 'Cincinnati Area', 'OH'], '46': [39.77, -86.16, 'Indianapolis Area', 'IN'],
  '47': [38.80, -86.50, 'Southern IN', 'IN'], '48': [42.33, -83.05, 'Detroit Metro', 'MI'], '49': [43.00, -85.67, 'Western MI', 'MI'],
  '50': [41.59, -93.63, 'Des Moines Area', 'IA'], '51': [42.50, -96.40, 'Western IA', 'IA'], '52': [41.98, -91.67, 'Eastern IA', 'IA'],
  '53': [43.04, -88.20, 'SE Wisconsin', 'WI'], '54': [44.50, -89.50, 'Northern WI', 'WI'], '55': [44.98, -93.27, 'Twin Cities', 'MN'],
  '56': [46.50, -94.50, 'Northern MN', 'MN'], '57': [43.55, -96.73, 'South Dakota', 'SD'], '58': [46.88, -96.79, 'North Dakota', 'ND'],
  '59': [46.87, -113.99, 'Montana', 'MT'], '60': [41.88, -87.63, 'Chicago Metro', 'IL'], '61': [40.69, -89.59, 'Central IL', 'IL'],
  '62': [38.62, -89.50, 'Southern IL', 'IL'], '63': [38.63, -90.20, 'St. Louis Area', 'MO'], '64': [39.10, -94.58, 'Kansas City Area', 'MO'],
  '65': [38.58, -92.17, 'Central MO', 'MO'], '66': [39.05, -95.68, 'Eastern KS', 'KS'], '67': [37.69, -97.34, 'Wichita KS', 'KS'],
  '68': [41.26, -96.00, 'Eastern NE', 'NE'], '69': [41.13, -100.77, 'Western NE', 'NE'], '70': [29.95, -90.07, 'New Orleans Area', 'LA'],
  '71': [32.52, -93.75, 'Northern LA', 'LA'], '72': [34.75, -92.29, 'Arkansas', 'AR'], '73': [35.47, -97.52, 'Oklahoma City', 'OK'],
  '74': [36.15, -95.99, 'Tulsa Area', 'OK'], '75': [32.78, -96.80, 'Dallas Metro', 'TX'], '76': [32.75, -97.33, 'Fort Worth Area', 'TX'],
  '77': [29.76, -95.37, 'Houston Metro', 'TX'], '78': [30.27, -97.74, 'Austin Area', 'TX'], '79': [31.76, -102.08, 'West Texas', 'TX'],
  '80': [39.74, -104.99, 'Denver Metro', 'CO'], '81': [38.50, -107.00, 'Western CO', 'CO'], '82': [42.85, -106.32, 'Wyoming', 'WY'],
  '83': [43.62, -116.20, 'Idaho', 'ID'], '84': [40.76, -111.89, 'Salt Lake City', 'UT'], '85': [33.45, -112.07, 'Phoenix Metro', 'AZ'],
  '86': [35.20, -111.65, 'Northern AZ', 'AZ'], '87': [35.08, -106.65, 'Albuquerque Area', 'NM'], '88': [32.31, -106.78, 'Southern NM', 'NM'],
  '89': [36.17, -115.14, 'Nevada', 'NV'], '90': [34.05, -118.24, 'Los Angeles Metro', 'CA'], '91': [34.15, -118.14, 'Pasadena Area', 'CA'],
  '92': [32.72, -117.16, 'San Diego Area', 'CA'], '93': [35.37, -119.02, 'Central CA', 'CA'], '94': [37.77, -122.42, 'SF Bay Area', 'CA'],
  '95': [38.58, -121.49, 'Sacramento Area', 'CA'], '96': [21.31, -157.86, 'Hawaii', 'HI'], '97': [45.52, -122.68, 'Portland Area', 'OR'],
  '98': [47.61, -122.33, 'Seattle Area', 'WA'], '99': [47.66, -117.43, 'Eastern WA', 'WA'],
};

const STATE_SLUGS = {
  AL: 'alabama', AK: 'alaska', AZ: 'arizona', AR: 'arkansas', CA: 'california', CO: 'colorado', CT: 'connecticut', DE: 'delaware', DC: 'district-of-columbia',
  FL: 'florida', GA: 'georgia', HI: 'hawaii', ID: 'idaho', IL: 'illinois', IN: 'indiana', IA: 'iowa', KS: 'kansas', KY: 'kentucky', LA: 'louisiana', ME: 'maine',
  MD: 'maryland', MA: 'massachusetts', MI: 'michigan', MN: 'minnesota', MS: 'mississippi', MO: 'missouri', MT: 'montana', NE: 'nebraska', NV: 'nevada',
  NH: 'new-hampshire', NJ: 'new-jersey', NM: 'new-mexico', NY: 'new-york', NC: 'north-carolina', ND: 'north-dakota', OH: 'ohio', OK: 'oklahoma', OR: 'oregon',
  PA: 'pennsylvania', RI: 'rhode-island', SC: 'south-carolina', SD: 'south-dakota', TN: 'tennessee', TX: 'texas', UT: 'utah', VT: 'vermont', VA: 'virginia',
  WA: 'washington', WV: 'west-virginia', WI: 'wisconsin', WY: 'wyoming',
};

let listings = [];
let listingsLoaded = false;
let currentUser = null;
let savedIds = new Set();
let myInquiries = [];
let unsubFavorites = null;
let unsubInquiries = null;
let radarPoints = [];

const state = {
  location: { label: 'Seattle, WA', city: 'Seattle', state: 'WA', zip: '98101', lat: 47.6062, lng: -122.3321 },
  radiusMiles: 250,
  nationwide: false,
  source: 'all',
  sex: 'any',
  ageGroups: new Set(),
  size: 'all',
  purity: 'all',
  traits: { kids: false, dogs: false, cats: false, housetrained: false },
  keyword: '',
  sort: 'distance',
  savedOnly: false,
  radarOpen: true,
};

function haversineMiles(lat1, lon1, lat2, lon2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 3958.8;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function resolveLocation(rawInput) {
  const q = (rawInput || '').trim();
  if (!q) return null;

  const zipMatch = q.match(/\b(\d{5})\b/);
  if (zipMatch) {
    const zip = zipMatch[1];
    const exactCity = US_CITIES.find((c) => c.zip === zip);
    if (exactCity) {
      return {
        label: `${exactCity.city}, ${exactCity.state} ${zip}`,
        city: exactCity.city,
        state: exactCity.state,
        zip,
        lat: exactCity.lat,
        lng: exactCity.lng,
      };
    }
    const p2 = zip.slice(0, 2);
    if (ZIP2_CENTROIDS[p2]) {
      const [lat, lng, area, st] = ZIP2_CENTROIDS[p2];
      const d3 = parseInt(zip.slice(2), 10);
      const latOff = (((d3 % 31) - 15) / 15) * 0.12;
      const lngOff = (((Math.floor(d3 / 31) % 31) - 15) / 15) * 0.15;
      return {
        label: `ZIP ${zip} (${area}, ${st})`,
        city: area,
        state: st,
        zip,
        lat: Number((lat + latOff).toFixed(4)),
        lng: Number((lng + lngOff).toFixed(4)),
      };
    }
  }

  const clean = q.toLowerCase().replace(/[^a-z0-9\s,]/g, '').trim();
  const parts = clean.split(',').map((s) => s.trim()).filter(Boolean);
  const cityQuery = parts[0] || clean;
  const stateQuery = parts[1] || '';

  let match = US_CITIES.find(
    (c) =>
      c.city.toLowerCase() === cityQuery &&
      (!stateQuery ||
        c.state.toLowerCase() === stateQuery ||
        (STATE_SLUGS[c.state] || '') === stateQuery.replace(/\s+/g, '-'))
  );
  if (!match) {
    match = US_CITIES.find(
      (c) =>
        `${c.city} ${c.state}`.toLowerCase() === clean ||
        c.city.toLowerCase().startsWith(cityQuery)
    );
  }
  if (!match) {
    const stCode = Object.keys(STATE_SLUGS).find(
      (k) => k.toLowerCase() === clean || STATE_SLUGS[k].replace(/-/g, ' ') === clean
    );
    if (stCode) match = US_CITIES.find((c) => c.state === stCode);
  }
  if (match) {
    return {
      label: `${match.city}, ${match.state}`,
      city: match.city,
      state: match.state,
      zip: match.zip,
      lat: match.lat,
      lng: match.lng,
    };
  }
  return null;
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (m) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[m]));
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.add('hidden'), 3600);
}

function showAuthBanner(message) {
  const banner = document.getElementById('auth-banner');
  const text = document.getElementById('auth-banner-text');
  const link = document.getElementById('auth-banner-link');
  text.textContent = message;
  link.href = getStandaloneUrl().toString();
  banner.classList.remove('hidden');
}

async function ensureSignedIn() {
  if (auth.currentUser) return auth.currentUser;
  try {
    const user = await signInWithGoogle();
    return user;
  } catch (err) {
    const code = err?.code || '';
    if (
      isEmbeddedPreview() ||
      code === 'auth/popup-blocked' ||
      code === 'auth/popup-closed-by-user' ||
      code === 'auth/cancelled-popup-request' ||
      code === 'auth/unauthorized-domain'
    ) {
      showAuthBanner(
        'Sign-in popup could not complete in this window. Open EskieHaven in a full browser tab to sign in with Google.'
      );
    } else {
      showToast(`Sign-in error: ${err?.message || 'Unable to sign in'}`);
    }
    return null;
  }
}

function sourceMeta(src) {
  if (src === 'shelter') return { label: 'Animal Shelter', cls: 'badge-shelter' };
  if (src === 'rescue') return { label: '501(c)(3) Breed Rescue', cls: 'badge-rescue' };
  return { label: 'Screened Individual', cls: 'badge-individual' };
}

function photoForDog(dog) {
  return PHOTO_URLS[dog.photoKey] || PHOTO_URLS.youngMini;
}

function getFilteredDogs() {
  const kw = state.keyword.trim().toLowerCase();
  const list = listings.map((d) => ({
    ...d,
    distance: Math.round(haversineMiles(state.location.lat, state.location.lng, d.lat, d.lng)),
  }));

  const filtered = list.filter((d) => {
    if (state.savedOnly && !savedIds.has(d.id)) return false;
    if (!state.nationwide && d.distance > state.radiusMiles) return false;
    if (state.source !== 'all' && d.source !== state.source) return false;
    if (state.sex !== 'any' && d.sex !== state.sex) return false;
    if (state.ageGroups.size > 0 && !state.ageGroups.has(d.ageGroup)) return false;
    if (state.size !== 'all' && d.size !== state.size) return false;
    if (state.purity === 'purebred' && !d.purebred) return false;
    if (state.purity === 'mix' && d.purebred) return false;
    if (state.traits.kids && !d.goodKids) return false;
    if (state.traits.dogs && !d.goodDogs) return false;
    if (state.traits.cats && !d.goodCats) return false;
    if (state.traits.housetrained && !d.houseTrained) return false;
    if (kw) {
      const hay = `${d.name} ${d.city} ${d.state} ${d.orgName} ${d.breedLabel} ${d.size} ${d.bio} ${d.reason}`.toLowerCase();
      if (!hay.includes(kw)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    if (state.sort === 'distance') return a.distance - b.distance;
    if (state.sort === 'age-asc') return a.ageMonths - b.ageMonths;
    if (state.sort === 'age-desc') return b.ageMonths - a.ageMonths;
    if (state.sort === 'fee-asc') return a.fee - b.fee;
    if (state.sort === 'recent') return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    return a.distance - b.distance;
  });

  return filtered;
}

function renderExternalLinks() {
  const loc = state.location;
  const stSlug = STATE_SLUGS[loc.state] || 'washington';
  const citySlug = (loc.city || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const hasCleanCity = US_CITIES.some((c) => c.city.toLowerCase() === (loc.city || '').toLowerCase());

  const adoptPetUrl = hasCleanCity
    ? `https://www.adoptapet.com/s/adopt-an-american-eskimo-dog/${stSlug}/${citySlug}`
    : `https://www.adoptapet.com/s/adopt-an-american-eskimo-dog/${stSlug}`;
  const petfinderUrl = hasCleanCity
    ? `https://www.petfinder.com/dogs-and-puppies/breeds/american-eskimo-dog/us/${stSlug}/${citySlug}/`
    : `https://www.petfinder.com/dogs-and-puppies/breeds/american-eskimo-dog/us/${stSlug}/`;

  const links = [
    { label: 'Adopt-a-Pet (Shelters)', url: adoptPetUrl },
    { label: 'Rehome by Adopt-a-Pet (Individuals)', url: 'https://rehome.adoptapet.com/' },
    { label: 'Petfinder (Shelters & Rescues)', url: petfinderUrl },
    { label: 'Heart Bandits Eskie Rescue', url: 'https://heartbandits.com/' },
    { label: 'Eskie Rescuers United', url: 'https://www.eskierescuers.org/' },
    { label: 'AEDCA Rescue Directory', url: 'https://aedca.org/aedca_rescue.php' },
  ];

  document.getElementById('live-loc-label').textContent = loc.label;
  document.getElementById('external-links').innerHTML = links
    .map(
      (l) => `
    <a href="${l.url}" target="_blank" rel="noopener noreferrer"
       class="eh-pill inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs no-underline">
      <span>${escapeHtml(l.label)}</span>
      <svg class="w-3 h-3 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
    </a>
  `
    )
    .join('');
}

function drawRadar(dogs) {
  const canvas = document.getElementById('radius-canvas');
  if (!canvas || !state.radarOpen) return;
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const cs = getComputedStyle(document.documentElement);
  const cBg = cs.getPropertyValue('--content').trim() || '#f1f5f9';
  const cBorder = cs.getPropertyValue('--border').trim() || '#cbd5e1';
  const cFg = cs.getPropertyValue('--foreground').trim() || '#0f172a';
  const cMuted = cs.getPropertyValue('--muted-foreground').trim() || '#475569';
  const cPrimary = cs.getPropertyValue('--primary').trim() || '#0f766e';
  const cShelter = cs.getPropertyValue('--chart-1').trim() || '#0284c7';
  const cRescue = cs.getPropertyValue('--success').trim() || '#15803d';
  const cIndiv = cs.getPropertyValue('--warning').trim() || '#b45309';

  const w = rect.width;
  const h = rect.height;
  const cx = w / 2;
  const cy = h / 2;
  const maxR = Math.min(w, h) * 0.41;

  ctx.fillStyle = cBg;
  ctx.fillRect(0, 0, w, h);

  const effectiveMaxMiles = state.nationwide ? 2800 : state.radiusMiles;
  const rings = [0.33, 0.66, 1.0];
  ctx.textAlign = 'center';
  ctx.font = '12px system-ui, -apple-system, sans-serif';

  rings.forEach((frac, i) => {
    const r = maxR * frac;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = i === 2 ? cPrimary : cBorder;
    ctx.lineWidth = i === 2 ? 1.5 : 1;
    ctx.setLineDash(i < 2 ? [4, 4] : []);
    ctx.stroke();

    const miVal = Math.round(effectiveMaxMiles * frac);
    ctx.fillStyle = cMuted;
    ctx.fillText(`${miVal} mi`, cx, cy - r + 13);
  });
  ctx.setLineDash([]);

  ctx.strokeStyle = cBorder;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - maxR, cy);
  ctx.lineTo(cx + maxR, cy);
  ctx.moveTo(cx, cy - maxR);
  ctx.lineTo(cx, cy + maxR);
  ctx.stroke();

  ctx.fillStyle = cMuted;
  ctx.font = '600 12px system-ui, -apple-system, sans-serif';
  ctx.fillText('N', cx, cy - maxR - 6);
  ctx.fillText('S', cx, cy + maxR + 14);
  ctx.fillText('W', cx - maxR - 12, cy + 4);
  ctx.fillText('E', cx + maxR + 12, cy + 4);

  radarPoints = [];
  const uLat = state.location.lat;
  const uLng = state.location.lng;

  dogs.forEach((dog) => {
    const dLat = dog.lat - uLat;
    const dLng = (dog.lng - uLng) * Math.cos((uLat * Math.PI) / 180);
    const angle = Math.atan2(-dLat, dLng);
    const distFrac = Math.min(0.96, dog.distance / Math.max(1, effectiveMaxMiles));
    const r = distFrac * maxR;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    const dotColor = dog.source === 'shelter' ? cShelter : dog.source === 'rescue' ? cRescue : cIndiv;

    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fillStyle = dotColor;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = cBg;
    ctx.stroke();

    radarPoints.push({ x: px, y: py, dog });
  });

  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fillStyle = cPrimary;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = cFg;
  ctx.stroke();
}

function renderAuthArea() {
  const area = document.getElementById('auth-area');
  const inqBtn = document.getElementById('btn-my-inquiries');
  if (currentUser) {
    inqBtn.classList.remove('hidden');
    document.getElementById('inquiries-count').textContent = String(myInquiries.length);
    const displayName = escapeHtml(currentUser.displayName || currentUser.email || 'Signed in');
    area.innerHTML = `
      <span class="hidden sm:inline text-xs text-[var(--muted-foreground)] truncate" style="max-width: 130px" title="${displayName}">${displayName}</span>
      <button id="btn-signout" type="button" class="eh-btn-secondary px-2.5 py-1.5 rounded-lg text-xs font-medium">Sign Out</button>
    `;
    document.getElementById('btn-signout').onclick = async () => {
      await signOut(auth);
      showToast('Signed out');
    };
  } else {
    inqBtn.classList.add('hidden');
    area.innerHTML = `
      <button id="btn-signin" type="button" class="eh-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium">
        Sign in with Google
      </button>
    `;
    document.getElementById('btn-signin').onclick = () => ensureSignedIn();
  }
}

function safeSourceUrl(dog) {
  const raw = String(dog?.sourceUrl || '').trim();
  if (raw.startsWith('https://') || raw.startsWith('http://')) return raw;
  return dog?.source === 'individual' ? 'https://rehome.adoptapet.com/' : 'https://heartbandits.com/';
}

function sourceDomain(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'source page';
  }
}

function render() {
  const dogs = getFilteredDogs();

  document.getElementById('stat-total').textContent = String(dogs.length);
  document.getElementById('stat-shelters').textContent = String(dogs.filter((d) => d.source === 'shelter').length);
  document.getElementById('stat-rescues').textContent = String(dogs.filter((d) => d.source === 'rescue').length);
  document.getElementById('stat-individuals').textContent = String(dogs.filter((d) => d.source === 'individual').length);
  document.getElementById('saved-count').textContent = String(savedIds.size);
  document.getElementById('inquiries-count').textContent = String(myInquiries.length);

  const radiusText = state.nationwide ? 'Nationwide (All US)' : `Within ${state.radiusMiles} miles`;
  document.getElementById('radius-readout').textContent = radiusText;
  document.getElementById('location-status').textContent = `Centered on ${state.location.label} (${state.location.lat.toFixed(2)}°N, ${Math.abs(state.location.lng).toFixed(2)}°W)`;
  document.getElementById('results-heading').textContent = !listingsLoaded
    ? 'Loading American Eskimos...'
    : `${dogs.length} American Eskimo${dogs.length === 1 ? '' : 's'} ${
        state.savedOnly ? 'Saved' : state.nationwide ? 'Nationwide' : `Within ${state.radiusMiles} mi`
      }`;

  let extraCount = 0;
  if (state.size !== 'all') extraCount++;
  if (state.purity !== 'all') extraCount++;
  Object.values(state.traits).forEach((v) => {
    if (v) extraCount++;
  });
  const badgeEl = document.getElementById('extra-filter-badge');
  if (extraCount > 0) {
    badgeEl.textContent = String(extraCount);
    badgeEl.classList.remove('hidden');
  } else {
    badgeEl.classList.add('hidden');
  }

  const grid = document.getElementById('dogs-grid');
  const empty = document.getElementById('empty-state');

  if (!listingsLoaded) {
    grid.innerHTML = '';
    empty.classList.add('hidden');
  } else if (dogs.length === 0) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
  } else {
    empty.classList.add('hidden');
    grid.innerHTML = dogs
      .map((d) => {
        const sm = sourceMeta(d.source);
        const isSaved = savedIds.has(d.id);
        const srcUrl = safeSourceUrl(d);
        const srcHost = sourceDomain(srcUrl);
        return `
        <article class="eh-card eh-card-hover rounded-xl overflow-hidden flex flex-col">
          <div class="relative aspect-[4/3] bg-[var(--content)] overflow-hidden cursor-pointer" data-open-id="${escapeHtml(d.id)}">
            <img src="${photoForDog(d)}" alt="${escapeHtml(d.name)}, ${escapeHtml(d.breedLabel)}" class="w-full h-full object-cover" loading="lazy" />
            <div class="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
              <span class="${sm.cls} px-2.5 py-0.5 rounded-full text-xs font-semibold backdrop-blur-sm bg-[var(--card)]/90">${sm.label}</span>
            </div>
            <button type="button" data-save-id="${escapeHtml(d.id)}" aria-label="${isSaved ? 'Remove from saved' : 'Save dog'}"
              class="absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center bg-[var(--card)]/90 border border-[var(--border)] cursor-pointer hover:border-[var(--primary)]">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="${isSaved ? 'var(--error)' : 'none'}" stroke="${isSaved ? 'var(--error)' : 'currentColor'}" stroke-width="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
            </button>
            <div class="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[var(--card)]/92 text-[var(--foreground)] border border-[var(--border)] tabular-nums">
              ${d.distance === 0 ? '< 1 mi away' : `${d.distance.toLocaleString()} mi away`}
            </div>
          </div>

          <div class="p-4 flex-1 flex flex-col gap-2.5">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="flex items-center gap-2">
                  <h3 class="text-base font-bold text-[var(--foreground)] truncate cursor-pointer hover:underline" data-open-id="${escapeHtml(d.id)}">${escapeHtml(d.name)}</h3>
                  <span class="text-xs font-medium px-2 py-0.5 rounded-md bg-[var(--content)] border border-[var(--border)]">${d.sex === 'Male' ? '♂ Male' : '♀ Female'}</span>
                </div>
                <p class="text-xs text-[var(--muted-foreground)] mt-0.5 truncate">${escapeHtml(d.breedLabel)}</p>
              </div>
              <span class="text-xs font-semibold tabular-nums shrink-0 text-[var(--foreground)]">$${d.fee}</span>
            </div>

            <div class="flex flex-wrap gap-1.5 text-xs">
              <span class="px-2 py-0.5 rounded-md bg-[var(--content)] text-[var(--foreground)] border border-[var(--border)]">${escapeHtml(d.ageGroup)} · ${escapeHtml(d.ageLabel)}</span>
              <span class="px-2 py-0.5 rounded-md bg-[var(--content)] text-[var(--muted-foreground)] border border-[var(--border)]">${escapeHtml(d.size)} · ${d.weightLbs} lb</span>
              <span class="px-2 py-0.5 rounded-md bg-[var(--content)] text-[var(--muted-foreground)] border border-[var(--border)]">${escapeHtml(d.energy)} energy</span>
              ${d.houseTrained ? `<span class="px-2 py-0.5 rounded-md bg-[var(--content)] text-[var(--muted-foreground)] border border-[var(--border)]">House-trained</span>` : ''}
            </div>

            <p class="text-xs text-[var(--foreground)] leading-relaxed line-clamp-2">${escapeHtml(d.bio)}</p>
            <p class="text-xs text-[var(--muted-foreground)] leading-relaxed line-clamp-2">
              <strong>${d.source === 'individual' ? 'Rehoming reason:' : 'Intake note:'}</strong> ${escapeHtml(d.reason)}
            </p>

            <div class="flex flex-wrap gap-1.5 text-xs text-[var(--muted-foreground)]">
              ${d.fixed ? `<span class="badge-verified px-2 py-0.5 rounded-full">✓ Fixed</span>` : ''}
              ${d.vaccinated ? `<span class="badge-verified px-2 py-0.5 rounded-full">✓ Vaxxed</span>` : ''}
              ${d.goodKids ? `<span class="px-2 py-0.5 rounded-full bg-[var(--content)] border border-[var(--border)]">Kid-friendly</span>` : ''}
              ${d.goodDogs ? `<span class="px-2 py-0.5 rounded-full bg-[var(--content)] border border-[var(--border)]">Dog-friendly</span>` : ''}
            </div>

            <div class="mt-auto pt-2.5 border-t border-[var(--border)] space-y-2">
              <div class="flex items-center justify-between gap-2">
                <div class="min-w-0">
                  <div class="text-xs font-medium text-[var(--foreground)] truncate">${escapeHtml(d.orgName)}</div>
                  <div class="text-xs text-[var(--muted-foreground)] truncate">${escapeHtml(d.city)}, ${escapeHtml(d.state)} ${escapeHtml(d.zip || '')}</div>
                </div>
                <a href="${escapeHtml(srcUrl)}" target="_blank" rel="noopener noreferrer"
                   class="text-xs font-medium text-[var(--link)] hover:underline shrink-0 inline-flex items-center gap-1"
                   title="Open original source page on ${escapeHtml(srcHost)}">
                  <span>Source</span>
                  <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                </a>
              </div>
              <div class="flex items-center gap-2">
                <button type="button" data-open-id="${escapeHtml(d.id)}" class="eh-btn-primary flex-1 px-3 py-1.5 rounded-lg text-xs font-semibold">
                  View Full Details
                </button>
                <a href="${escapeHtml(srcUrl)}" target="_blank" rel="noopener noreferrer"
                   class="eh-btn-secondary px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1 shrink-0">
                  <span>Source Page</span>
                  <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                </a>
              </div>
            </div>
          </div>
        </article>
      `;
      })
      .join('');
  }

  renderExternalLinks();
  drawRadar(dogs);
}

async function toggleSave(listingId) {
  const dog = listings.find((d) => d.id === listingId);
  if (!dog) return;
  const user = await ensureSignedIn();
  if (!user) return;

  const favDocId = `${user.uid}_${listingId}`;
  const ref = doc(db, 'favorites', favDocId);
  try {
    if (savedIds.has(listingId)) {
      await deleteDoc(ref);
      showToast(`Removed ${dog.name} from Saved shortlist`);
    } else {
      await setDoc(ref, {
        ownerId: user.uid,
        listingId,
        dogName: dog.name,
        createdAt: new Date().toISOString(),
      });
      showToast(`Saved ${dog.name} to your shortlist`);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `favorites/${favDocId}`);
  }
}

function openDetailModal(id) {
  const dog = listings.find((d) => d.id === id);
  if (!dog) return;
  const dist = Math.round(haversineMiles(state.location.lat, state.location.lng, dog.lat, dog.lng));
  const sm = sourceMeta(dog.source);
  const isSaved = savedIds.has(dog.id);
  const isOwner = Boolean(currentUser && dog.ownerId === currentUser.uid);
  const srcUrl = safeSourceUrl(dog);
  const srcLabel = dog.sourceLabel || sourceDomain(srcUrl);
  const listedDate = dog.createdAt ? new Date(dog.createdAt).toLocaleDateString() : 'Recently listed';

  const modal = document.getElementById('detail-modal');
  const body = document.getElementById('detail-body');

  const defaultMsg = `Hi ${dog.orgName}, I found ${dog.name} on EskieHaven and would love to learn more about adopting this ${dog.ageLabel} ${dog.size} American Eskimo! I live near ${state.location.label} (~${dist} miles away).`;

  body.innerHTML = `
    <div class="relative aspect-[16/10] bg-[var(--content)] overflow-hidden">
      <img src="${photoForDog(dog)}" alt="${escapeHtml(dog.name)}" class="w-full h-full object-cover" />
      <button id="btn-close-detail" type="button" class="absolute top-3 right-3 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--card)]/95 text-[var(--foreground)] border border-[var(--border)] cursor-pointer hover:border-[var(--primary)]">Close</button>
      <div class="absolute bottom-3 left-3 flex flex-wrap gap-2">
        <span class="${sm.cls} px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--card)]/95">${sm.label}</span>
        <span class="badge-verified px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--card)]/95">Verified Non-Breeder</span>
      </div>
    </div>

    <div class="p-5 space-y-4">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="detail-title" class="text-xl font-bold text-[var(--foreground)]">${escapeHtml(dog.name)}</h2>
          <p class="text-xs text-[var(--muted-foreground)] mt-0.5">
            ${escapeHtml(dog.breedLabel)} · ${escapeHtml(dog.city)}, ${escapeHtml(dog.state)} ${escapeHtml(dog.zip || '')} · ${dist === 0 ? '< 1' : dist.toLocaleString()} mi from ${escapeHtml(state.location.label)}
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-sm font-bold px-3 py-1 rounded-lg bg-[var(--content)] border border-[var(--border)] tabular-nums">$${dog.fee} ${dog.source === 'individual' ? 'rehoming fee' : 'adoption fee'}</span>
          <button type="button" id="detail-save-btn" class="eh-btn-secondary px-3 py-1.5 rounded-lg text-xs font-medium">${isSaved ? '♥ Saved' : '♡ Save'}</button>
          ${isOwner ? `<button type="button" id="detail-delete-btn" class="badge-blocked px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer">Remove Listing</button>` : ''}
        </div>
      </div>

      <!-- Direct Source Page Link Card -->
      <div class="eh-surface rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div class="min-w-0 space-y-0.5">
          <div class="text-xs font-semibold text-[var(--foreground)]">Original Source Page · ${escapeHtml(srcLabel)}</div>
          <div class="text-xs text-[var(--muted-foreground)] truncate">
            Listed by <strong>${escapeHtml(dog.orgName)}</strong> · Posted ${escapeHtml(listedDate)}
          </div>
          <a href="${escapeHtml(srcUrl)}" target="_blank" rel="noopener noreferrer" class="text-xs text-[var(--link)] underline block truncate">${escapeHtml(srcUrl)}</a>
        </div>
        <a href="${escapeHtml(srcUrl)}" target="_blank" rel="noopener noreferrer" class="eh-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold shrink-0">
          <span>Visit Source Page</span>
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
        </a>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <div class="eh-surface rounded-lg p-2.5">
          <div class="text-[var(--muted-foreground)]">Sex</div>
          <div class="font-semibold mt-0.5">${dog.sex === 'Male' ? '♂ Male' : '♀ Female'}</div>
        </div>
        <div class="eh-surface rounded-lg p-2.5">
          <div class="text-[var(--muted-foreground)]">Age Group</div>
          <div class="font-semibold mt-0.5">${escapeHtml(dog.ageGroup)} (${escapeHtml(dog.ageLabel)})</div>
        </div>
        <div class="eh-surface rounded-lg p-2.5">
          <div class="text-[var(--muted-foreground)]">Size &amp; Weight</div>
          <div class="font-semibold mt-0.5">${escapeHtml(dog.size)} · ${dog.weightLbs} lb</div>
        </div>
        <div class="eh-surface rounded-lg p-2.5">
          <div class="text-[var(--muted-foreground)]">Energy Level</div>
          <div class="font-semibold mt-0.5">${escapeHtml(dog.energy)}</div>
        </div>
      </div>

      <div class="space-y-2">
        <h3 class="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">About ${escapeHtml(dog.name)}</h3>
        <p class="text-sm text-[var(--foreground)] leading-relaxed">${escapeHtml(dog.bio)}</p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div class="eh-surface rounded-xl p-3 space-y-1">
          <div class="font-semibold text-[var(--foreground)]">Ideal Home Fit</div>
          <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(dog.idealHome || 'Loving indoor home with daily walks and companionship.')}</p>
        </div>
        <div class="eh-surface rounded-xl p-3 space-y-1">
          <div class="font-semibold text-[var(--foreground)]">American Eskimo Coat &amp; Care</div>
          <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(dog.coatNotes || 'Fluffy white double coat — brush 2–3x weekly.')}</p>
        </div>
      </div>

      <div class="eh-surface rounded-xl p-3.5 space-y-1.5">
        <div class="text-xs font-semibold text-[var(--foreground)]">${dog.source === 'individual' ? 'Verified Rehoming Reason (Private Owner)' : 'Shelter / Rescue Intake Story'}</div>
        <p class="text-xs text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(dog.reason)}</p>
        <div class="text-xs text-[var(--muted-foreground)] pt-1"><strong class="text-[var(--foreground)]">Fee includes:</strong> ${escapeHtml(dog.feeIncludes || 'Vaccinations, spay/neuter & vet records')}</div>
      </div>

      <div class="flex flex-wrap gap-2 text-xs">
        ${dog.fixed ? `<span class="badge-verified px-2.5 py-1 rounded-full">✓ Spayed / Neutered</span>` : ''}
        ${dog.vaccinated ? `<span class="badge-verified px-2.5 py-1 rounded-full">✓ Vaccinated</span>` : ''}
        ${dog.microchipped ? `<span class="badge-verified px-2.5 py-1 rounded-full">✓ Microchipped</span>` : ''}
        <span class="px-2.5 py-1 rounded-full bg-[var(--content)] border border-[var(--border)]">${dog.houseTrained ? '✓ House-trained' : 'Working on house-training'}</span>
        <span class="px-2.5 py-1 rounded-full bg-[var(--content)] border border-[var(--border)]">${dog.goodKids ? '✓ Good w/ Kids' : 'Best w/ Adults/Teens'}</span>
        <span class="px-2.5 py-1 rounded-full bg-[var(--content)] border border-[var(--border)]">${dog.goodDogs ? '✓ Good w/ Dogs' : 'Prefers Solo Dog Home'}</span>
        <span class="px-2.5 py-1 rounded-full bg-[var(--content)] border border-[var(--border)]">${dog.goodCats ? '✓ Good w/ Cats' : 'No Cats Recommended'}</span>
      </div>

      <form id="inquiry-form" class="pt-3 border-t border-[var(--border)] space-y-3">
        <div class="eh-surface rounded-xl p-3 space-y-1.5 text-xs">
          <div class="font-semibold text-[var(--foreground)]">How Adoption Inquiries Work</div>
          <p class="text-[var(--muted-foreground)] leading-relaxed">
            <strong>EskieHaven does not send automatic emails behind the scenes.</strong>
            Instead, you can (1) save this draft to your private <strong>My Inquiries</strong> tracker, and (2) deliver it directly to <strong>${escapeHtml(dog.orgName)}</strong> by clicking <strong>Copy &amp; Open Source Page</strong> (to paste into their adoption form) or <strong>Open in Email App</strong> (launches your email client pre-filled).
          </p>
        </div>

        <label for="inquiry-msg" class="block text-xs font-semibold text-[var(--foreground)]">Draft Your Message for ${escapeHtml(dog.orgName)}</label>
        <textarea id="inquiry-msg" required maxlength="1500" rows="3" class="eh-input w-full p-2.5 rounded-lg text-xs">${escapeHtml(defaultMsg)}</textarea>

        <div id="inquiry-saved-banner" class="hidden badge-verified rounded-xl p-3 space-y-2 text-xs">
          <div><strong>✓ Draft saved to My Inquiries</strong> (not emailed automatically). Ready to deliver your inquiry now:</div>
          <div class="flex flex-wrap gap-2">
            <button type="button" id="btn-saved-copy-open" class="eh-btn-primary px-3 py-1.5 rounded-lg text-xs font-semibold">Copy Message &amp; Open Source Page ↗</button>
            <button type="button" id="btn-saved-mailto" class="eh-btn-secondary px-3 py-1.5 rounded-lg text-xs font-medium">Open in Email App</button>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap gap-2">
            <button type="button" id="btn-copy-open-source" class="eh-btn-secondary px-3 py-1.5 rounded-lg text-xs font-medium">Copy &amp; Open Source Page ↗</button>
            <button type="button" id="btn-open-mailto" class="eh-btn-secondary px-3 py-1.5 rounded-lg text-xs font-medium">Open in Email App</button>
          </div>
          <button type="submit" class="eh-btn-primary px-4 py-1.5 rounded-lg text-xs font-semibold">Save Inquiry Draft</button>
        </div>
      </form>
    </div>
  `;

  modal.classList.remove('hidden');

  const contactEmailForDog = (d) => {
    if (String(d.orgName || '').includes('Eskie Rescuers United')) return 'contact@eskierescuers.org';
    return '';
  };

  const buildMailtoHref = (d, msgText) => {
    const to = contactEmailForDog(d);
    const subject = `Adoption Inquiry: ${d.name} (${d.breedLabel})`;
    return `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(msgText)}`;
  };

  const copyAndOpenSource = () => {
    const txt = document.getElementById('inquiry-msg').value;
    if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
    window.open(srcUrl, '_blank', 'noopener,noreferrer');
    showToast(`Message copied — paste it on ${srcLabel}`);
  };

  const launchMailto = () => {
    const txt = document.getElementById('inquiry-msg').value;
    const to = contactEmailForDog(dog);
    window.location.href = buildMailtoHref(dog, txt);
    showToast(to ? `Opening email draft to ${to}` : 'Opening pre-filled email draft in your mail app');
  };

  document.getElementById('btn-close-detail').onclick = () => modal.classList.add('hidden');
  document.getElementById('detail-save-btn').onclick = async () => {
    await toggleSave(dog.id);
    if (listings.some((d) => d.id === dog.id)) openDetailModal(dog.id);
  };
  if (isOwner) {
    document.getElementById('detail-delete-btn').onclick = async () => {
      try {
        await deleteDoc(doc(db, 'listings', dog.id));
        modal.classList.add('hidden');
        showToast(`Removed ${dog.name} from listings`);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `listings/${dog.id}`);
      }
    };
  }
  document.getElementById('btn-copy-open-source').onclick = copyAndOpenSource;
  document.getElementById('btn-open-mailto').onclick = launchMailto;
  document.getElementById('btn-saved-copy-open').onclick = copyAndOpenSource;
  document.getElementById('btn-saved-mailto').onclick = launchMailto;

  document.getElementById('inquiry-form').onsubmit = async (e) => {
    e.preventDefault();
    const message = document.getElementById('inquiry-msg').value.trim();
    if (!message) return;
    const user = await ensureSignedIn();
    if (!user) return;
    try {
      await addDoc(collection(db, 'inquiries'), {
        ownerId: user.uid,
        senderName: (user.displayName || 'Adopter').slice(0, 100),
        senderEmail: (user.email || 'user@example.com').slice(0, 160),
        listingId: dog.id,
        dogName: dog.name,
        orgName: dog.orgName,
        message: message.slice(0, 1500),
        userLocation: state.location.label.slice(0, 100),
        distanceMiles: dist,
        createdAt: new Date().toISOString(),
      });
      document.getElementById('inquiry-saved-banner').classList.remove('hidden');
      showToast(`Saved inquiry draft for ${dog.name} — choose Source Page or Email App to deliver`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'inquiries');
    }
  };
}

function openInquiriesModal() {
  const modal = document.getElementById('inquiries-modal');
  const listEl = document.getElementById('inquiries-list');
  if (myInquiries.length === 0) {
    listEl.innerHTML = `<p class="text-xs text-[var(--muted-foreground)]">You haven't saved any adoption inquiry drafts yet. Click any American Eskimo to draft and track an inquiry.</p>`;
  } else {
    listEl.innerHTML = myInquiries
      .map((inq) => {
        const matchedDog = listings.find((d) => d.id === inq.listingId);
        const srcUrl = matchedDog ? safeSourceUrl(matchedDog) : 'https://heartbandits.com/';
        const to = String(inq.orgName || '').includes('Eskie Rescuers United') ? 'contact@eskierescuers.org' : '';
        const mailto = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(`Adoption Inquiry: ${inq.dogName} (American Eskimo)`)}&body=${encodeURIComponent(inq.message)}`;
        return `
      <div class="eh-surface rounded-xl p-3 space-y-2 text-xs">
        <div class="flex items-center justify-between gap-2">
          <strong class="text-[var(--foreground)]">${escapeHtml(inq.dogName)} · ${escapeHtml(inq.orgName)}</strong>
          <span class="text-[var(--muted-foreground)] tabular-nums">${inq.distanceMiles} mi</span>
        </div>
        <div class="text-xs text-[var(--muted-foreground)]">Saved draft (${new Date(inq.createdAt).toLocaleDateString()}) · Not auto-emailed</div>
        <p class="text-[var(--foreground)] leading-relaxed">${escapeHtml(inq.message)}</p>
        <div class="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[var(--border)]">
          <div class="flex flex-wrap gap-1.5">
            <button type="button" data-copy-inquiry="${escapeHtml(inq.id)}" class="eh-btn-secondary px-2.5 py-1 rounded-lg text-xs">Copy Text</button>
            <a href="${escapeHtml(srcUrl)}" target="_blank" rel="noopener noreferrer" class="eh-btn-secondary px-2.5 py-1 rounded-lg text-xs">Source Page ↗</a>
            <a href="${escapeHtml(mailto)}" class="eh-btn-secondary px-2.5 py-1 rounded-lg text-xs">Email App</a>
          </div>
          <button type="button" data-delete-inquiry="${escapeHtml(inq.id)}" class="text-[var(--link)] hover:underline cursor-pointer">Delete</button>
        </div>
      </div>
    `;
      })
      .join('');

    listEl.querySelectorAll('[data-copy-inquiry]').forEach((btn) => {
      btn.onclick = () => {
        const inq = myInquiries.find((x) => x.id === btn.dataset.copyInquiry);
        if (inq && navigator.clipboard) navigator.clipboard.writeText(inq.message).catch(() => {});
        showToast('Inquiry text copied to clipboard');
      };
    });

    listEl.querySelectorAll('[data-delete-inquiry]').forEach((btn) => {
      btn.onclick = async () => {
        const inqId = btn.dataset.deleteInquiry;
        try {
          await deleteDoc(doc(db, 'inquiries', inqId));
          showToast('Inquiry deleted');
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `inquiries/${inqId}`);
        }
      };
    });
  }
  modal.classList.remove('hidden');
}

function subscribePublicListings() {
  // Trigger server-side idempotent catalog seed check once on first load
  fetch('/api/catalog-status').catch(() => {});

  const q = query(collection(db, 'listings'), where('isPublic', '==', true));
  onSnapshot(
    q,
    (snap) => {
      listings = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      listingsLoaded = true;
      render();
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'listings')
  );
}

function bindAuthState() {
  onAuthStateChanged(auth, (user) => {
    currentUser = user;
    if (unsubFavorites) {
      unsubFavorites();
      unsubFavorites = null;
    }
    if (unsubInquiries) {
      unsubInquiries();
      unsubInquiries = null;
    }

    if (!user) {
      savedIds = new Set();
      myInquiries = [];
      renderAuthArea();
      render();
      return;
    }

    const favQ = query(collection(db, 'favorites'), where('ownerId', '==', user.uid));
    unsubFavorites = onSnapshot(
      favQ,
      (snap) => {
        savedIds = new Set(snap.docs.map((d) => d.data().listingId));
        render();
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'favorites')
    );

    const inqQ = query(collection(db, 'inquiries'), where('ownerId', '==', user.uid));
    unsubInquiries = onSnapshot(
      inqQ,
      (snap) => {
        myInquiries = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
        renderAuthArea();
        if (!document.getElementById('inquiries-modal').classList.contains('hidden')) {
          openInquiriesModal();
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'inquiries')
    );

    renderAuthArea();
  });
}

function init() {
  if (normalizeLocalhostOrRedirect()) return;

  const dl = document.getElementById('city-suggestions');
  dl.innerHTML = US_CITIES.map((c) => `<option value="${c.city}, ${c.state}"></option>`).join('');

  const applyLocation = () => {
    const val = document.getElementById('location-input').value;
    const resolved = resolveLocation(val);
    if (!resolved) {
      showToast('Enter any 5-digit US ZIP code or major US city (e.g. 80202 or Chicago, IL)');
      return;
    }
    state.location = resolved;
    render();
    showToast(`Location updated to ${resolved.label}`);
  };

  document.getElementById('btn-set-location').addEventListener('click', applyLocation);
  document.getElementById('location-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      applyLocation();
    }
  });

  document.getElementById('btn-geolocate').addEventListener('click', () => {
    if (!navigator.geolocation) {
      showToast('Geolocation unavailable — type your ZIP code or city instead.');
      return;
    }
    showToast('Checking your current location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        let nearest = US_CITIES[0];
        let bestDist = Infinity;
        US_CITIES.forEach((c) => {
          const d = haversineMiles(latitude, longitude, c.lat, c.lng);
          if (d < bestDist) {
            bestDist = d;
            nearest = c;
          }
        });
        state.location = {
          label: `Near ${nearest.city}, ${nearest.state}`,
          city: nearest.city,
          state: nearest.state,
          zip: nearest.zip,
          lat: latitude,
          lng: longitude,
        };
        document.getElementById('location-input').value = `${nearest.city}, ${nearest.state}`;
        render();
        showToast(`Using your location near ${nearest.city}, ${nearest.state}`);
      },
      () => showToast('Location permission unavailable — enter your 5-digit ZIP or city.'),
      { timeout: 6000 }
    );
  });

  const slider = document.getElementById('radius-slider');
  const btnNationwide = document.getElementById('btn-nationwide');

  function syncRadiusUI() {
    slider.value = String(state.radiusMiles);
    btnNationwide.setAttribute('aria-pressed', String(state.nationwide));
    btnNationwide.classList.toggle('active', state.nationwide);
    document.querySelectorAll('.radius-preset').forEach((btn) => {
      const r = Number(btn.dataset.radius);
      const isActive = !state.nationwide && state.radiusMiles === r;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });
  }

  slider.addEventListener('input', () => {
    state.radiusMiles = Number(slider.value);
    state.nationwide = false;
    syncRadiusUI();
    render();
  });

  document.querySelectorAll('.radius-preset').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.radiusMiles = Number(btn.dataset.radius);
      state.nationwide = false;
      syncRadiusUI();
      render();
    });
  });

  btnNationwide.addEventListener('click', () => {
    state.nationwide = !state.nationwide;
    syncRadiusUI();
    render();
  });

  document.getElementById('btn-toggle-radar').addEventListener('click', () => {
    state.radarOpen = !state.radarOpen;
    document.getElementById('radar-section').classList.toggle('hidden', !state.radarOpen);
    document.getElementById('radar-toggle-label').textContent = state.radarOpen
      ? 'Hide Radius Map'
      : 'Show Radius Map';
    document.getElementById('btn-toggle-radar').setAttribute('aria-expanded', String(state.radarOpen));
    if (state.radarOpen) render();
  });

  document.getElementById('radius-canvas').addEventListener('click', (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    let hit = null;
    let best = 14;
    radarPoints.forEach((p) => {
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < best) {
        best = d;
        hit = p.dog;
      }
    });
    if (hit) openDetailModal(hit.id);
  });

  document.querySelectorAll('.source-filter').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.source = btn.dataset.source;
      document.querySelectorAll('.source-filter').forEach((b) => {
        const on = b.dataset.source === state.source;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      render();
    });
  });

  document.querySelectorAll('.sex-filter').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.sex = btn.dataset.sex;
      document.querySelectorAll('.sex-filter').forEach((b) => {
        const on = b.dataset.sex === state.sex;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      render();
    });
  });

  function syncAgeUI() {
    document.querySelectorAll('.age-filter').forEach((b) => {
      const age = b.dataset.age;
      const on = age === 'all' ? state.ageGroups.size === 0 : state.ageGroups.has(age);
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }

  document.querySelectorAll('.age-filter').forEach((btn) => {
    btn.addEventListener('click', () => {
      const age = btn.dataset.age;
      if (age === 'all') state.ageGroups.clear();
      else if (state.ageGroups.has(age)) state.ageGroups.delete(age);
      else state.ageGroups.add(age);
      syncAgeUI();
      render();
    });
  });

  document.getElementById('btn-more-filters').addEventListener('click', () => {
    const panel = document.getElementById('more-filters-panel');
    const isHidden = panel.classList.toggle('hidden');
    document.getElementById('btn-more-filters').setAttribute('aria-expanded', String(!isHidden));
  });

  document.getElementById('size-select').addEventListener('change', (e) => { state.size = e.target.value; render(); });
  document.getElementById('purity-select').addEventListener('change', (e) => { state.purity = e.target.value; render(); });
  document.getElementById('trait-kids').addEventListener('change', (e) => { state.traits.kids = e.target.checked; render(); });
  document.getElementById('trait-dogs').addEventListener('change', (e) => { state.traits.dogs = e.target.checked; render(); });
  document.getElementById('trait-cats').addEventListener('change', (e) => { state.traits.cats = e.target.checked; render(); });
  document.getElementById('trait-housetrained').addEventListener('change', (e) => { state.traits.housetrained = e.target.checked; render(); });
  document.getElementById('keyword-search').addEventListener('input', (e) => { state.keyword = e.target.value; render(); });
  document.getElementById('sort-select').addEventListener('change', (e) => { state.sort = e.target.value; render(); });

  document.getElementById('btn-saved-toggle').addEventListener('click', async () => {
    if (!currentUser) {
      const u = await ensureSignedIn();
      if (!u) return;
    }
    state.savedOnly = !state.savedOnly;
    const btn = document.getElementById('btn-saved-toggle');
    btn.setAttribute('aria-pressed', String(state.savedOnly));
    btn.classList.toggle('eh-btn-primary', state.savedOnly);
    btn.classList.toggle('eh-btn-secondary', !state.savedOnly);
    render();
  });

  document.getElementById('btn-my-inquiries').addEventListener('click', openInquiriesModal);
  document.getElementById('btn-close-inquiries').addEventListener('click', () => {
    document.getElementById('inquiries-modal').classList.add('hidden');
  });

  function resetAllFilters() {
    state.source = 'all';
    state.sex = 'any';
    state.ageGroups.clear();
    state.size = 'all';
    state.purity = 'all';
    state.traits = { kids: false, dogs: false, cats: false, housetrained: false };
    state.keyword = '';
    state.savedOnly = false;
    document.getElementById('size-select').value = 'all';
    document.getElementById('purity-select').value = 'all';
    document.getElementById('trait-kids').checked = false;
    document.getElementById('trait-dogs').checked = false;
    document.getElementById('trait-cats').checked = false;
    document.getElementById('trait-housetrained').checked = false;
    document.getElementById('keyword-search').value = '';
    document.querySelectorAll('.source-filter').forEach((b) => {
      const on = b.dataset.source === 'all';
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    document.querySelectorAll('.sex-filter').forEach((b) => {
      const on = b.dataset.sex === 'any';
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    syncAgeUI();
    const sb = document.getElementById('btn-saved-toggle');
    sb.setAttribute('aria-pressed', 'false');
    sb.classList.remove('eh-btn-primary');
    sb.classList.add('eh-btn-secondary');
    render();
  }

  document.getElementById('btn-reset-filters').addEventListener('click', resetAllFilters);
  document.getElementById('btn-clear-all').addEventListener('click', resetAllFilters);
  document.getElementById('btn-widen-radius').addEventListener('click', () => {
    state.nationwide = true;
    syncRadiusUI();
    render();
  });

  document.getElementById('dogs-grid').addEventListener('click', (e) => {
    const saveBtn = e.target.closest('[data-save-id]');
    if (saveBtn) {
      e.stopPropagation();
      toggleSave(saveBtn.dataset.saveId);
      return;
    }
    const openEl = e.target.closest('[data-open-id]');
    if (openEl) openDetailModal(openEl.dataset.openId);
  });

  const detailModal = document.getElementById('detail-modal');
  const policyModal = document.getElementById('policy-modal');
  const postModal = document.getElementById('post-modal');
  const inquiriesModal = document.getElementById('inquiries-modal');

  [detailModal, policyModal, postModal, inquiriesModal].forEach((m) => {
    m.addEventListener('click', (e) => {
      if (e.target === m) m.classList.add('hidden');
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      [detailModal, policyModal, postModal, inquiriesModal].forEach((m) => m.classList.add('hidden'));
    }
  });

  document.getElementById('btn-policy').addEventListener('click', () => policyModal.classList.remove('hidden'));
  document.getElementById('btn-close-policy').addEventListener('click', () => policyModal.classList.add('hidden'));

  document.getElementById('btn-open-post').addEventListener('click', () => {
    document.getElementById('post-error').classList.add('hidden');
    postModal.classList.remove('hidden');
  });
  document.getElementById('btn-close-post').addEventListener('click', () => postModal.classList.add('hidden'));
  document.getElementById('btn-cancel-post').addEventListener('click', () => postModal.classList.add('hidden'));

  document.getElementById('post-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errBox = document.getElementById('post-error');
    errBox.classList.add('hidden');

    const name = document.getElementById('post-name').value.trim();
    const source = document.getElementById('post-source').value;
    const sex = document.getElementById('post-sex').value;
    const ageGroup = document.getElementById('post-age-group').value;
    const size = document.getElementById('post-size').value;
    const fee = Number(document.getElementById('post-fee').value);
    const locStr = document.getElementById('post-location').value.trim();
    const orgName = document.getElementById('post-org').value.trim();
    const rawSourceUrl = (document.getElementById('post-source-url')?.value || '').trim();
    const reason = document.getElementById('post-reason').value.trim();
    const chkNotBreeder = document.getElementById('chk-not-breeder').checked;
    const chkFixed = document.getElementById('chk-fixed').checked;

    const lowerReason = `${reason} ${orgName}`.toLowerCase();
    const breederTerms = [
      'litter',
      'stud',
      'akc papers',
      'breeding rights',
      'kennel',
      'champion bloodline',
      'puppies for sale',
      'deposit for pup',
    ];
    const hitTerm = breederTerms.find((t) => lowerReason.includes(t));

    if (source === 'breeder') {
      errBox.innerHTML =
        '<strong>Blocked by Zero-Breeder Policy:</strong> EskieHaven only accepts municipal shelters, 501(c)(3) rescues, and private individuals rehoming a personal companion dog.';
      errBox.classList.remove('hidden');
      return;
    }
    if (!chkNotBreeder) {
      errBox.innerHTML =
        '<strong>Verification Required:</strong> Please confirm this American Eskimo is not from a breeder or commercial litter.';
      errBox.classList.remove('hidden');
      return;
    }
    if (hitTerm) {
      errBox.innerHTML = `<strong>Flagged by Breeder Filter:</strong> Commercial breeding phrasing ("${escapeHtml(hitTerm)}") is not allowed on EskieHaven.`;
      errBox.classList.remove('hidden');
      return;
    }
    if (source === 'individual' && fee > 350) {
      errBox.innerHTML =
        '<strong>Rehoming Fee Cap Exceeded:</strong> Private individual rehoming fees are capped at $350 to deter commercial breeders and puppy resellers.';
      errBox.classList.remove('hidden');
      return;
    }
    if (fee < 0 || fee > 800 || Number.isNaN(fee)) {
      errBox.innerHTML = '<strong>Invalid fee:</strong> Adoption fee must be between $0 and $800.';
      errBox.classList.remove('hidden');
      return;
    }

    const defaultSourceUrl =
      source === 'individual'
        ? 'https://rehome.adoptapet.com/'
        : source === 'rescue'
          ? 'https://heartbandits.com/'
          : 'https://www.adoptapet.com/s/adopt-an-american-eskimo-dog';
    const sourceUrl = rawSourceUrl || defaultSourceUrl;
    if (!(sourceUrl.startsWith('https://') || sourceUrl.startsWith('http://')) || sourceUrl.length > 500) {
      errBox.innerHTML = '<strong>Invalid Source URL:</strong> Enter a valid https:// or http:// link to the adoption or rehoming page.';
      errBox.classList.remove('hidden');
      return;
    }

    const loc = resolveLocation(locStr);
    if (!loc) {
      errBox.innerHTML =
        '<strong>Location not recognized:</strong> Enter a 5-digit US ZIP code or City, State (e.g. Seattle, WA or 98101).';
      errBox.classList.remove('hidden');
      return;
    }

    const user = await ensureSignedIn();
    if (!user) return;

    const photoMap = {
      Puppy: 'puppyToy',
      Young: 'youngMini',
      Adult: size === 'Standard' ? 'adultStandard' : 'couchSweet',
      Senior: 'seniorGentle',
    };
    const ageMonthsMap = { Puppy: 6, Young: 24, Adult: 54, Senior: 102 };
    const ageLabelMap = { Puppy: '6 months', Young: '2 yrs', Adult: '4 yrs 6 mos', Senior: '8 yrs 6 mos' };
    const weightMap = { Toy: 9, Miniature: 15, Standard: 27 };
    const energy = ageGroup === 'Senior' ? 'Low' : ageGroup === 'Puppy' ? 'High' : 'Moderate';

    const payload = {
      name: name.slice(0, 60),
      sex,
      ageMonths: ageMonthsMap[ageGroup],
      ageLabel: ageLabelMap[ageGroup],
      ageGroup,
      size,
      weightLbs: weightMap[size],
      purebred: true,
      breedLabel: `American Eskimo Dog (${size})`,
      source,
      orgName: orgName.slice(0, 100),
      sourceUrl,
      sourceLabel: (rawSourceUrl ? sourceDomain(sourceUrl) : orgName).slice(0, 100),
      city: loc.city.slice(0, 60),
      state: loc.state,
      zip: loc.zip,
      lat: loc.lat,
      lng: loc.lng,
      fee,
      feeIncludes:
        source === 'individual'
          ? 'Vet & vaccine records, current supplies, and direct owner handoff'
          : 'Spay/neuter, vaccinations, microchip & health exam',
      photoKey: photoMap[ageGroup] || 'youngMini',
      fixed: chkFixed,
      vaccinated: true,
      microchipped: true,
      houseTrained: ageGroup !== 'Puppy',
      goodKids: true,
      goodDogs: true,
      goodCats: true,
      energy,
      coatNotes: `Plush white double coat (${size} Eskie) — brush 2–3x/week to prevent mats; naturally clean coat`,
      idealHome:
        energy === 'High'
          ? 'Active home with daily walks, puzzle toys, or fenced play space'
          : energy === 'Low'
            ? 'Calm indoor home or apartment with gentle strolls and companionship'
            : 'Apartment or house with regular neighborhood walks and family company',
      reason: reason.slice(0, 600),
      bio: reason.slice(0, 600),
      notBreederConfirmed: true,
      isPublic: true,
      ownerId: user.uid,
      createdAt: new Date().toISOString(),
    };

    try {
      await addDoc(collection(db, 'listings'), payload);
      postModal.classList.add('hidden');
      document.getElementById('post-form').reset();
      showToast(`${name} passed Zero-Breeder screening and is now live!`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'listings');
    }
  });

  window.addEventListener('resize', () => drawRadar(getFilteredDogs()));
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    drawRadar(getFilteredDogs());
  });

  syncRadiusUI();
  renderAuthArea();
  bindAuthState();
  subscribePublicListings();
}

document.addEventListener('DOMContentLoaded', init);
