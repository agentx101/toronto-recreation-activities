const statusEl = document.getElementById("status");
const resultsEl = document.getElementById("results");
const registrationBannerEl = document.getElementById("registrationBanner");
const favoritesPanelEl = document.getElementById("favoritesPanel");
const controlsEl = document.getElementById("controls");
const addressEl = document.getElementById("address");
const radiusEl = document.getElementById("radiusKm");
const programScopeEls = document.querySelectorAll('input[name="programScope"]');
const activityPickerBtn = document.getElementById("activityPickerBtn");
const activityPickerLabel = document.getElementById("activityPickerLabel");
const activityPickerPanel = document.getElementById("activityPickerPanel");
const activityPickerModalEl = document.getElementById("activityPickerModal");
const activityPickerCloseBtn = document.getElementById("activityPickerClose");
const activityPickerSearchEl = document.getElementById("activityPickerSearch");
const sessionDetailsModalEl = document.getElementById("sessionDetailsModal");
const sessionDetailsContentEl = document.getElementById("sessionDetailsContent");
const sessionDetailsCloseBtn = document.getElementById("sessionDetailsClose");
const skateHighlightsBtn = document.getElementById("skateHighlightsBtn");
const skateHighlightsTitleEl = document.getElementById("skateHighlightsTitle");
const skateHighlightsCopyEl = document.getElementById("skateHighlightsCopy");
const skateHighlightsModalEl = document.getElementById("skateHighlightsModal");
const skateHighlightsContentEl = document.getElementById("skateHighlightsContent");
const skateHighlightsCloseBtn = document.getElementById("skateHighlightsClose");
const programDateEl = document.getElementById("programDate");
const programDateFieldEl = document.getElementById("programDateField");
const weekdayFieldEl = document.getElementById("weekdayField");
const weekdayEls = document.querySelectorAll('#weekdayField input[type="checkbox"]');
const timeRangeFieldEl = document.getElementById("timeRangeField");
const startHourEl = document.getElementById("startHour");
const startMinuteEl = document.getElementById("startMinute");
const startPeriodEl = document.getElementById("startPeriod");
const endHourEl = document.getElementById("endHour");
const endMinuteEl = document.getElementById("endMinute");
const endPeriodEl = document.getElementById("endPeriod");
const addressSuggestionsEl = document.getElementById("addressSuggestions");
const kidOnlyEl = document.getElementById("kidOnly");
const kidAgeFieldEl = document.getElementById("kidAgeField");
const kidAgeEl = document.getElementById("kidAge");
const searchBtn = document.getElementById("searchBtn");
const toggleFiltersBtn = document.getElementById("toggleFiltersBtn");
const contactModalEl = document.getElementById("contactModal");
const contactFormEl = document.getElementById("contactForm");
const contactStatusEl = document.getElementById("contactStatus");
const whatsappUpdatesBtn = document.getElementById("whatsappUpdatesBtn");
const contactModalCloseBtn = document.getElementById("contactModalClose");
const contactSkipBtn = document.getElementById("contactSkip");

const map = L.map("map").setView([43.6532, -79.3832], 11);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap",
}).addTo(map);
const originMarkerIcon = L.divIcon({
  className: "origin-pin-wrap",
  html: '<span class="origin-pin" aria-hidden="true"></span>',
  iconSize: [30, 40],
  iconAnchor: [15, 40],
  popupAnchor: [0, -40],
});

let data = null;
let userMarker = null;
let radiusCircle = null;
let selectedAddress = null;
let addressSuggestionTimer = null;
let renderedSessions = new Map();
let facilityDetailSessions = new Map();
let skateHighlights = [];
let skateLendingEvents = [];
const RENTAL_RINKS = [
  { name: "Hangar Skate at YZD", address: "34 Hanover Rd, Toronto, ON", detail: "Free skating. $5 skate rentals and sharpening; free rentals for children 12 and under.", schedule: "Dec 19, 2026 to Feb 15, 2027", url: "https://www.yzd.ca/visit-yzd", registrationUrl: "https://www.eventbrite.ca/e/hangar-skate-tickets-2003784321847", registrationLabel: "Reserve a spot", featured: true, image: "./assets/rink-yzd.png", imageAlt: "Outdoor skating at Hangar Skate at YZD" },
  { name: "Skate by the Lake at Harbourfront Centre", address: "235 Queens Quay W, Toronto, ON", detail: "Free public skating with on-site skate rentals. Saturday rentals are free while supplies last.", schedule: "Winter season", url: "https://harbourfrontcentre.com/program/skate/", image: "./assets/rink-harbourfront.png", imageAlt: "Skaters by Toronto's waterfront near Harbourfront Centre" },
  { name: "The Bentway", address: "250 Fort York Blvd, Toronto, ON", detail: "Public skating with skate and helmet rentals. Billy Bishop free rental Thursdays run Jan 7 to Feb 25, 5 to 8 PM.", schedule: "Dec 12, 2026 to Feb 28, 2027", url: "https://thebentway.ca/event/winter-skating/", image: "./assets/rink-bentway.png", imageAlt: "Skaters on the Bentway trail beneath the Gardiner Expressway" },
  { name: "Evergreen Brick Works", address: "550 Bayview Ave, Toronto, ON", detail: "Outdoor public skating with on-site skate and helmet rentals.", schedule: "Winter season", url: "https://www.evergreen.ca/evergreen-brick-works/explore/recreation/skating/?form=YEA26", image: "./assets/rink-evergreen.png", imageAlt: "Outdoor skate trail at Evergreen Brick Works" },
  { name: "Nathan Phillips Square", address: "100 Queen St W, Toronto, ON", detail: "Free City drop-in skating with seasonal skate rentals available on site.", schedule: "Winter season", url: "https://www.toronto.ca/explore-enjoy/parks-recreation/program-activities/ice-snow-activities/public-leisure-skating/", image: "./assets/rink-nathan-phillips.png", imageAlt: "Skaters at Nathan Phillips Square in front of Toronto City Hall" },
];
const selectedActivityCategories = new Set();
const selectedActivityGroups = new Set();
const selectedActivitySubsets = new Set();
const markersLayer = L.layerGroup().addTo(map);
const TORONTO_ADDRESS_API = "/api/toronto-addresses";
const NEXT_REGISTERED_SEASON = {
  name: "Winter 2027",
  announced: true,
  startsOn: "2027-01-04",
  browseFrom: "2026-11-17",
  registrationUrl: "https://www.toronto.ca/explore-enjoy/parks-recreation/program-activities/register-for-recreation-activities/",
  dates: [
    { date: "2026-12-01", label: "Free Centres", display: "Tue, Dec 1 at 7 a.m." },
    { date: "2026-12-07", label: "Older Adult programs", display: "Mon, Dec 7 at 10 a.m." },
    { date: "2026-12-08", label: "Toronto, East York and Etobicoke", display: "Tue, Dec 8 at 7 a.m." },
    { date: "2026-12-09", label: "North York and Scarborough", display: "Wed, Dec 9 at 7 a.m." },
  ],
};
const PORTAL_INTAKE_URL = "https://qqxbnadczaocvvryzsfi.supabase.co/functions/v1/portal-intake";
const DEVICE_ID_KEY = "toronto-activity-device-id";
const SAVED_ADDRESS_KEY = "toronto-activity-default-address";
const CONTACT_PROMPT_KEY = "toronto-activity-contact-prompt";
const FILTERS_KEY = "toronto-activity-filters";
const ANALYTICS_QUEUE_KEY = "toronto-activity-analytics";
const FAVORITES_KEY = "toronto-activity-favorites";
let registeredSeasonMode = false;
let selectedRegistrationDate = null;
let favorites = loadFavorites();

const ACTIVITY_CATEGORIES = [
  { name: "Swimming", icon: "&#8767;" },
  { name: "Sports", icon: "&#9679;" },
  { name: "Arts", icon: "&#9835;" },
  { name: "Fitness", icon: "&#9889;" },
  { name: "General", icon: "&#10022;" },
  { name: "Adapted", icon: "+" },
];

// Avoid searches against an uninitialized data set while the JSON is loading.
searchBtn.disabled = true;

const setStatus = (msg) => (statusEl.textContent = msg);
function deviceId() {
  let value = localStorage.getItem(DEVICE_ID_KEY);
  if (!value) { value = crypto.randomUUID().replaceAll("-", ""); localStorage.setItem(DEVICE_ID_KEY, value); }
  return value;
}
function rememberAddress(address, pos) {
  const saved = { address: String(address).trim(), lat: Number(pos.lat), lng: Number(pos.lng) };
  if (!saved.address || !Number.isFinite(saved.lat) || !Number.isFinite(saved.lng)) return;
  localStorage.setItem(SAVED_ADDRESS_KEY, JSON.stringify(saved));
}
function showSavedAddress(address, pos) {
  selectedAddress = { address, lat: Number(pos.lat), lng: Number(pos.lng) };
  addressEl.value = address;
  if (userMarker) map.removeLayer(userMarker);
  userMarker = L.marker([pos.lat, pos.lng], { icon: originMarkerIcon }).addTo(map).bindPopup(originPopup(address));
  map.setView([pos.lat, pos.lng], 14);
}
function restoreSavedAddress() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVED_ADDRESS_KEY) || "null");
    if (!saved?.address || !Number.isFinite(saved.lat) || !Number.isFinite(saved.lng)) return false;
    showSavedAddress(saved.address, saved);
    return true;
  } catch { localStorage.removeItem(SAVED_ADDRESS_KEY); }
  return false;
}
async function restoreContactAddress() {
  try {
    const response = await fetch(PORTAL_INTAKE_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "preferences", deviceId: deviceId() }) });
    const payload = await response.json();
    const address = String(payload?.address || "").trim();
    if (!response.ok || !address) return;
    // Show the preference even if the map lookup needs a fallback.
    addressEl.value = address;
    const pos = await geocodeAddress(address);
    showSavedAddress(address, pos);
    rememberAddress(address, pos);
  } catch {
    // A missing or unavailable saved preference should not interrupt the page.
  }
}
function filterSnapshot() {
  return { scope: effectiveScope(), kidOnly: kidOnlyEl.checked, kidAge: kidOnlyEl.checked ? kidAgeEl.value : "", categories: [...selectedActivityCategories], groups: [...selectedActivityGroups], subsets: [...selectedActivitySubsets], registrationDate: selectedRegistrationDate };
}
function saveFilters() { localStorage.setItem(FILTERS_KEY, JSON.stringify(filterSnapshot())); }
function contactPromptState() {
  try {
    const saved = localStorage.getItem(CONTACT_PROMPT_KEY);
    if (saved === "submitted") return { submitted: true, landings: 0 };
    if (saved === "skipped") return { submitted: false, landings: 6 };
    const parsed = JSON.parse(saved || "null");
    if (parsed && typeof parsed === "object") return { submitted: Boolean(parsed.submitted), landings: Math.max(0, Number(parsed.landings) || 0) };
  } catch { /* Treat malformed local state as a first visit. */ }
  return { submitted: false, landings: 0 };
}
function saveContactPromptState(state) { localStorage.setItem(CONTACT_PROMPT_KEY, JSON.stringify(state)); }
function scheduleContactPrompt() {
  const state = contactPromptState();
  if (state.submitted) return;
  const landings = Math.min(state.landings + 1, 7);
  saveContactPromptState({ submitted: false, landings });
  if (landings === 1 || landings >= 7) setTimeout(openContactModal, 900);
}
function restoreFilters() {
  try {
    const saved = JSON.parse(localStorage.getItem(FILTERS_KEY) || "null");
    if (!saved) return;
    document.querySelector(`input[name="programScope"][value="${saved.scope === "registered" ? "registered" : "dropin"}"]`).checked = true;
    kidOnlyEl.checked = Boolean(saved.kidOnly);
    if ([...kidAgeEl.options].some((option) => option.value === saved.kidAge)) kidAgeEl.value = saved.kidAge;
    (saved.categories || []).forEach((item) => selectedActivityCategories.add(item));
    (saved.groups || []).forEach((item) => selectedActivityGroups.add(item));
    (saved.subsets || []).forEach((item) => selectedActivitySubsets.add(item));
    if (NEXT_REGISTERED_SEASON.dates.some((item) => item.date === saved.registrationDate)) {
      selectedRegistrationDate = saved.registrationDate;
    }
  } catch { localStorage.removeItem(FILTERS_KEY); }
}
async function flushAnalytics() {
  let events;
  try { events = JSON.parse(localStorage.getItem(ANALYTICS_QUEUE_KEY) || "[]"); } catch { events = []; }
  if (!events.length) return;
  try {
    const res = await fetch(PORTAL_INTAKE_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "analytics", deviceId: deviceId(), events }) });
    if (res.ok) localStorage.removeItem(ANALYTICS_QUEUE_KEY);
  } catch { /* Keep the privacy-safe event queue for a later attempt. */ }
}
function track(name, properties = {}) {
  let events;
  try { events = JSON.parse(localStorage.getItem(ANALYTICS_QUEUE_KEY) || "[]"); } catch { events = []; }
  events.push({ name, properties, at: new Date().toISOString() });
  localStorage.setItem(ANALYTICS_QUEUE_KEY, JSON.stringify(events.slice(-50)));
  void flushAnalytics();
}
function openContactModal() {
  contactStatusEl.textContent = "";
  const contactAddressEl = document.getElementById("contactAddress");
  if (contactAddressEl && !contactAddressEl.value) contactAddressEl.value = selectedAddress?.address || addressEl.value.trim();
  contactModalEl.hidden = false;
  track("contact_prompt_opened", filterSnapshot());
}
function closeContactModal() { contactModalEl.hidden = true; }
function shouldPrioritizeNextRegisteredSeason() {
  if (effectiveScope() !== "registered" || !NEXT_REGISTERED_SEASON.announced) return false;
  return (data?.facilities || []).some((facility) =>
    (facility.programs || []).some(
      (program) => program.source === "registered" && program.startDate >= NEXT_REGISTERED_SEASON.startsOn
    )
  );
}

function updateRegistrationBanner() {
  const show = effectiveScope() === "registered" && NEXT_REGISTERED_SEASON.announced;
  registrationBannerEl.hidden = !show;
  if (!show) return;
  const nextSeasonReady = shouldPrioritizeNextRegisteredSeason();
  const availabilityNote = nextSeasonReady
    ? "Showing next-season activities."
    : `Showing current-season activities until ${NEXT_REGISTERED_SEASON.name.toLowerCase()} listings are published.`;
  registrationBannerEl.innerHTML = `<p>Next season registration</p><h2>${NEXT_REGISTERED_SEASON.name} activities</h2><p class="registration-filter-copy">Choose a registration window to filter programs by their City registration start date.</p><div class="registration-dates">${NEXT_REGISTERED_SEASON.dates.map((item) => `<button class="registration-date-card" type="button" data-registration-date="${item.date}" aria-pressed="${String(selectedRegistrationDate === item.date)}"><strong>${esc(item.label)}</strong><span>${esc(item.display)}</span></button>`).join("")}</div>${selectedRegistrationDate ? `<button class="registration-filter-clear" type="button" data-registration-date="">Show all registration dates</button>` : ""}<p>${esc(availabilityNote)} <a href="${NEXT_REGISTERED_SEASON.registrationUrl}" target="_blank" rel="noopener">View City registration details</a></p>`;
}

function selectRegistrationDate(date) {
  selectedRegistrationDate = selectedRegistrationDate === date ? null : date || null;
  document.querySelector('input[name="programScope"][value="registered"]').checked = true;
  refreshDropdowns();
  updateRegistrationBanner();
  updateRegisteredFilterControls();
  updateTimeAvailability();
  saveFilters();
  const selectedWindow = NEXT_REGISTERED_SEASON.dates.find((item) => item.date === selectedRegistrationDate);
  track("registration_date_filter_changed", { ...filterSnapshot(), registrationWindow: selectedWindow?.label || "all" });
  if (addressEl.value.trim() && data) {
    void runSearch();
  } else {
    setStatus(selectedWindow ? `${selectedWindow.label} registration filter selected. Enter an address to search.` : "Showing all registration dates. Enter an address to search.");
  }
}

function updateRegisteredFilterControls() {
  const isRegistered = effectiveScope() === "registered";
  programDateFieldEl.hidden = isRegistered;
  programDateEl.disabled = isRegistered;
  weekdayFieldEl.hidden = !isRegistered;
  weekdayEls.forEach((day) => { day.disabled = !isRegistered; });
  // Future registered programs still need a preferred time-of-day filter.
  timeRangeFieldEl.hidden = false;
  [startHourEl, startMinuteEl, startPeriodEl, endHourEl, endMinuteEl, endPeriodEl]
    .forEach((control) => { control.disabled = false; });
}
function setFiltersCollapsed(collapsed) {
  controlsEl.classList.toggle("filters-collapsed", collapsed);
  toggleFiltersBtn.textContent = collapsed ? "More filters" : "Hide filters";
  toggleFiltersBtn.setAttribute("aria-expanded", String(!collapsed));
}
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

function originPopup(address) {
  return `<span class="origin-address">${esc(address)}</span>`;
}

function showAddressSuggestions(matches) {
  addressSuggestionsEl.replaceChildren();
  if (!matches.length) {
    addressSuggestionsEl.hidden = true;
    return;
  }
  for (const match of matches) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "address-suggestion";
    button.textContent = match.display_name;
    button.addEventListener("click", () => {
      const pos = { lat: Number(match.lat), lng: Number(match.lon) };
      showSavedAddress(match.display_name, pos);
      rememberAddress(match.display_name, pos);
      addressSuggestionsEl.hidden = true;
      setStatus("Address selected. Choose filters, then search nearby.");
    });
    addressSuggestionsEl.appendChild(button);
  }
  addressSuggestionsEl.hidden = false;
}

function cityAddressMatches(records) {
  return records.flatMap((record) => {
    try {
      const [lng, lat] = JSON.parse(record.geometry).coordinates;
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return [];
      const address = String(record.ADDRESS_FULL || "").trim();
      return address
        ? [{ display_name: `${address}, Toronto, ON`, lat, lon: lng }]
        : [];
    } catch {
      return [];
    }
  });
}

async function findTorontoAddresses(query, limit = 5) {
  const params = new URLSearchParams({
    q: query,
    limit: String(limit),
  });
  const res = await fetch(`${TORONTO_ADDRESS_API}?${params}`, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`Toronto address lookup failed (${res.status})`);
  const payload = await res.json();
  if (!payload?.success) throw new Error("Toronto address lookup failed");
  return cityAddressMatches(payload.result?.records || []);
}

async function loadAddressSuggestions(query) {
  if (query.length < 3) return showAddressSuggestions([]);
  try {
    const torontoMatches = await findTorontoAddresses(query);
    if (torontoMatches.length) return showAddressSuggestions(torontoMatches);
  } catch {
    // Continue with the broad Canadian geocoder if the City service is unavailable.
  }

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=ca&q=${encodeURIComponent(query)}`;
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) return showAddressSuggestions([]);
    const matches = await res.json();
    showAddressSuggestions(
      Array.isArray(matches)
        ? matches.filter((match) => String(match.display_name || "").toLowerCase().includes("toronto"))
        : []
    );
  } catch {
    showAddressSuggestions([]);
  }
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (n) => (n * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function parse12hToMin(t) {
  const m = String(t).trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return null;
  let h = Number(m[1]);
  const mm = Number(m[2]);
  const p = m[3].toUpperCase();
  if (h === 12) h = 0;
  if (p === "PM") h += 12;
  return h * 60 + mm;
}
function parseProgramRange(timeText) {
  const parts = String(timeText).split("-").map((x) => x.trim());
  if (parts.length !== 2) return null;
  const s = parse12hToMin(parts[0]);
  const e = parse12hToMin(parts[1]);
  if (s === null || e === null) return null;
  return { start: s, end: e };
}
function torontoDateParts(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Toronto",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "numeric",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  return Object.fromEntries(
    parts.filter((part) => part.type !== "literal").map((part) => [part.type, part.value])
  );
}

function torontoDateString(now = new Date()) {
  const parts = torontoDateParts(now);
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function timeSelectMinutes(hourEl, minuteEl, periodEl) {
  let hour = Number(hourEl.value);
  const minute = Number(minuteEl.value);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return null;
  if (hour === 12) hour = 0;
  if (periodEl.value === "PM") hour += 12;
  return hour * 60 + minute;
}

function setTimeSelects(hourEl, minuteEl, periodEl, minutes) {
  const safeMinutes = Math.max(0, Math.min(23 * 60 + 59, minutes));
  const hour24 = Math.floor(safeMinutes / 60);
  hourEl.value = String((hour24 % 12) || 12);
  minuteEl.value = String(safeMinutes % 60).padStart(2, "0");
  periodEl.value = hour24 >= 12 ? "PM" : "AM";
}

function populateTimeSelects(hourEl, minuteEl, periodEl) {
  hourEl.innerHTML = Array.from({ length: 12 }, (_, index) => `<option value="${index + 1}">${index + 1}</option>`).join("");
  minuteEl.innerHTML = Array.from({ length: 60 }, (_, index) => `<option value="${String(index).padStart(2, "0")}">${String(index).padStart(2, "0")}</option>`).join("");
  periodEl.innerHTML = '<option value="AM">AM</option><option value="PM">PM</option>';
}
function scopeOf(p) {
  return p?.source === "registered" ? "registered" : "dropin";
}
function effectiveScope() {
  return document.querySelector('input[name="programScope"]:checked')?.value || "dropin";
}
function activityTypeOf(p) {
  return String(p.activityType || "Other");
}

function activityCategoryOf(p) {
  const type = activityTypeOf(p).toLowerCase();
  const category = String(p.category || "").toLowerCase();
  const activity = String(p.activity || "").toLowerCase();
  if (/adapted/.test(type) || /adapted/.test(category) || /adapted/.test(activity)) return "Adapted";
  if (/swim/.test(type) || /swimming/.test(category) || /swim/.test(activity)) return "Swimming";
  if (/fitness|cardio|conditioning|pilates|tai chi|yoga/.test(type) || /fitness/.test(category)) return "Fitness";
  if (/art|dance|drama|music|cooking|gardening/.test(type) || /arts/.test(category)) return "Arts";
  if (/sport|skating|hockey|soccer|basketball|volleyball|golf|racquet/.test(type) || /sports|skating|ski/.test(category) || /skate/.test(activity)) return "Sports";
  return "General";
}

function activityGroupOf(p) {
  if (p.source === "registered") return activityTypeOf(p);
  const activity = String(p.activity || "Other").trim();
  const prefix = activity.split(":")[0].replace(/\s*\([^)]*\)\s*$/, "").trim();
  return prefix || "Other";
}

function activitySubsetOf(p) {
  return String(p.activity || activityTypeOf(p) || "Other");
}

function activityGroupKey(category, group) {
  return `${category}\u001f${group}`;
}

function activitySubsetKey(category, group, subset) {
  return `${category}\u001f${group}\u001f${subset}`;
}

function activityCatalog(scope) {
  const catalog = new Map(ACTIVITY_CATEGORIES.map(({ name }) => [name, new Map()]));
  for (const facility of data?.facilities || []) {
    for (const program of facility.programs || []) {
      if (scope !== "all" && scopeOf(program) !== scope) continue;
      const category = activityCategoryOf(program);
      const group = activityGroupOf(program);
      if (!catalog.get(category).has(group)) catalog.get(category).set(group, new Set());
      catalog.get(category).get(group).add(activitySubsetOf(program));
    }
  }
  return catalog;
}

function updateActivityPickerLabel() {
  if (!selectedActivityCategories.size) {
    activityPickerLabel.textContent = "All activities";
  } else if (selectedActivitySubsets.size) {
    activityPickerLabel.textContent = `${selectedActivitySubsets.size} selected`;
  } else if (selectedActivityGroups.size) {
    activityPickerLabel.textContent = `${selectedActivityGroups.size} groups`;
  } else {
    activityPickerLabel.textContent = `${selectedActivityCategories.size} categories`;
  }
}

function renderActivityPicker() {
  const catalog = activityCatalog(effectiveScope());
  for (const category of Array.from(selectedActivityCategories)) {
    if (!catalog.get(category)?.size) {
      selectedActivityCategories.delete(category);
      for (const key of Array.from(selectedActivityGroups)) {
        if (key.startsWith(`${category}\u001f`)) selectedActivityGroups.delete(key);
      }
    }
  }
  for (const key of Array.from(selectedActivityGroups)) {
    const [category, group] = key.split("\u001f");
    if (!selectedActivityCategories.has(category) || !catalog.get(category)?.has(group)) {
      selectedActivityGroups.delete(key);
    }
  }
  for (const key of Array.from(selectedActivitySubsets)) {
    const [category, group, subset] = key.split("\u001f");
    if (!selectedActivityGroups.has(activityGroupKey(category, group)) || !catalog.get(category)?.get(group)?.has(subset)) {
      selectedActivitySubsets.delete(key);
    }
  }
  activityPickerPanel.innerHTML = ACTIVITY_CATEGORIES.filter(({ name }) => catalog.get(name)?.size).map(({ name, icon }) => {
    const checked = selectedActivityCategories.has(name);
    const groups = Array.from(catalog.get(name) || []).sort(([a], [b]) => a.localeCompare(b));
    const categorySearch = `${name} ${groups.flatMap(([group, subsets]) => [group, ...subsets]).join(" ")}`.toLowerCase();
    const groupControls = checked
      ? `<div class="category-subsets">${groups.map(([group, subsets]) => {
          const groupKey = activityGroupKey(name, group);
          const groupChecked = selectedActivityGroups.has(groupKey);
          const activities = Array.from(subsets).sort((a, b) => a.localeCompare(b));
          const activityControls = groupChecked
            ? `<div class="activity-options">${activities.map((subset) => {
                const key = activitySubsetKey(name, group, subset);
                return `<label class="subset-check"><input type="checkbox" data-subset-category="${esc(name)}" data-subset-group="${esc(group)}" data-subset="${esc(subset)}" ${selectedActivitySubsets.has(key) ? "checked" : ""} />${esc(subset)}</label>`;
              }).join("")}</div>`
            : "";
          return `<div class="group-option" data-search="${esc(`${group} ${activities.join(" ")}`.toLowerCase())}"><label class="group-check"><input type="checkbox" data-group-category="${esc(name)}" data-group="${esc(group)}" ${groupChecked ? "checked" : ""} />${esc(group)}</label>${activityControls}</div>`;
        }).join("")}</div>`
      : "";
    return `<div class="category-option" data-search="${esc(categorySearch)}"><label class="category-check"><input type="checkbox" data-category="${esc(name)}" ${checked ? "checked" : ""} /><span class="category-icon" aria-hidden="true">${icon}</span>${esc(name)}</label>${groupControls}</div>`;
  }).join("");
  updateActivityPickerLabel();
  filterActivityPicker();
}

function filterActivityPicker() {
  const query = activityPickerSearchEl.value.trim().toLowerCase();
  for (const categoryEl of activityPickerPanel.querySelectorAll(".category-option")) {
    const categoryMatch = !query || categoryEl.dataset.search.includes(query);
    categoryEl.hidden = !categoryMatch;
    for (const groupEl of categoryEl.querySelectorAll(".group-option")) {
      groupEl.hidden = Boolean(query) && !groupEl.dataset.search.includes(query);
    }
  }
}

function openActivityPicker() {
  activityPickerSearchEl.value = "";
  renderActivityPicker();
  activityPickerModalEl.hidden = false;
  activityPickerBtn.setAttribute("aria-expanded", "true");
  requestAnimationFrame(() => activityPickerSearchEl.focus());
}

function closeActivityPicker() {
  activityPickerModalEl.hidden = true;
  activityPickerBtn.setAttribute("aria-expanded", "false");
}

function isKidFriendlyProgram(p) {
  const range = programAgeRange(p);
  if (range) return range.min <= 17;
  const age = String(p.age || "").toLowerCase();
  const activity = String(p.activity || "").toLowerCase();
  if (/all\s*ages|family|caregiver|preschool|toddler|early years|child|children/.test(age) ||
      /family|caregiver|preschool|toddler|early years|child|children/.test(activity)) {
    return true;
  }
  return false;
}

function programAgeRange(p) {
  const age = String(p.age || "").toLowerCase();
  const values = age.match(/\d+/g)?.map(Number) ?? [];
  if (values.length) {
    const min = values[0];
    const max = age.includes("and over") ? 99 : (values[1] ?? min);
    return { min, max: Math.max(min, max) };
  }
  if (/all\s*ages|family|caregiver|preschool|toddler|early years|child|children/.test(age)) return { min: 0, max: 17 };
  return null;
}

function matchesKidAge(p, selectedAge) {
  if (!selectedAge) return true;
  const range = programAgeRange(p);
  if (!range) return false;
  const [min, max] = selectedAge.split("-").map(Number);
  return range.min <= max && range.max >= min;
}

function updateKidAgeVisibility() {
  kidAgeFieldEl.hidden = !kidOnlyEl.checked;
}

function nextTorontoDate(dateString) {
  const date = new Date(`${dateString}T12:00:00`);
  date.setDate(date.getDate() + 1);
  return date.toISOString().slice(0, 10);
}

function disableEarlierTimeOptions(hourEl, minuteEl, periodEl, minimum) {
  const selectedPeriod = periodEl.value;
  for (const option of hourEl.options) {
    let hour = Number(option.value);
    if (hour === 12) hour = 0;
    if (selectedPeriod === "PM") hour += 12;
    option.disabled = hour * 60 + 59 < minimum;
  }

  const selectedHour = timeSelectMinutes(hourEl, minuteEl, periodEl);
  for (const option of minuteEl.options) {
    const candidate = selectedHour - Number(minuteEl.value) + Number(option.value);
    option.disabled = candidate < minimum;
  }
}

function updateTimeAvailability() {
  const now = torontoDateParts();
  const hour = Number(now.hour);
  const minute = Number(now.minute);
  const currentDate = torontoDateString();
  const minimumToday = Math.min(23 * 60 + 59, (hour + (minute > 0 ? 1 : 0)) * 60);
  const isToday = programDateEl.value === currentDate;

  for (const select of [startHourEl, startMinuteEl, startPeriodEl, endHourEl, endMinuteEl, endPeriodEl]) {
    for (const option of select.options) option.disabled = false;
  }

  // Future registered sessions are not constrained by today's elapsed hours.
  if (effectiveScope() === "registered") return;
  if (!isToday) return;
  if (timeSelectMinutes(startHourEl, startMinuteEl, startPeriodEl) < minimumToday) {
    setTimeSelects(startHourEl, startMinuteEl, startPeriodEl, minimumToday);
  }
  disableEarlierTimeOptions(startHourEl, startMinuteEl, startPeriodEl, minimumToday);

  const minimumEnd = Math.min(23 * 60 + 59, timeSelectMinutes(startHourEl, startMinuteEl, startPeriodEl) + 1);
  if (timeSelectMinutes(endHourEl, endMinuteEl, endPeriodEl) < minimumEnd) {
    setTimeSelects(endHourEl, endMinuteEl, endPeriodEl, minimumEnd);
  }
  disableEarlierTimeOptions(endHourEl, endMinuteEl, endPeriodEl, minimumEnd);
}

function initializeDateAndTimeControls() {
  for (const selects of [
    [startHourEl, startMinuteEl, startPeriodEl],
    [endHourEl, endMinuteEl, endPeriodEl],
  ]) {
    populateTimeSelects(...selects);
  }

  const now = torontoDateParts();
  const currentDate = torontoDateString();
  const hour = Number(now.hour);
  const defaultDate = hour >= 18 ? nextTorontoDate(currentDate) : currentDate;
  const defaultStart = 9 * 60;

  programDateEl.min = currentDate;
  programDateEl.value = defaultDate;
  setTimeSelects(startHourEl, startMinuteEl, startPeriodEl, defaultStart);
  setTimeSelects(endHourEl, endMinuteEl, endPeriodEl, 23 * 60);
  updateTimeAvailability();
}

function refreshDropdowns() {
  if (!data) return;
  renderActivityPicker();
}

function formatProgram(p) {
  const dateText = p.date || p.dateLabel || `${p.startDate || ""} to ${p.endDate || ""}`;
  return `${dateText} | ${p.time} | ${p.activity} (${p.age || "All ages"})`;
}

function filterPrograms(programs, opts) {
  return programs.filter((p) => {
    if (opts.scope !== "all" && scopeOf(p) !== opts.scope) return false;
    if (opts.nextRegisteredSeason && p.source === "registered" && (!p.startDate || p.startDate < NEXT_REGISTERED_SEASON.startsOn)) {
      return false;
    }
    if (opts.registrationDate && p.source === "registered" && !String(p.registrationInfo || "").includes(opts.registrationDate)) {
      return false;
    }
    if (opts.weekdays.size && p.source === "registered") {
      const programDays = String(p.days || "").match(/Mon|Tue|Wed|Thu|Fri|Sat|Sun/g) || [];
      if (!programDays.some((day) => opts.weekdays.has(day))) return false;
    }
    const category = activityCategoryOf(p);
    if (opts.categories.size && !opts.categories.has(category)) return false;
    const group = activityGroupOf(p);
    const groupKey = activityGroupKey(category, group);
    const groupsInCategory = Array.from(opts.groups).filter((key) => key.startsWith(`${category}\u001f`));
    if (groupsInCategory.length && !opts.groups.has(groupKey)) return false;
    const selectedSubsets = Array.from(opts.subsets).filter((key) => key.startsWith(`${groupKey}\u001f`));
    if (selectedSubsets.length && !opts.subsets.has(activitySubsetKey(category, group, activitySubsetOf(p)))) {
      return false;
    }
    if (opts.date) {
      if (p.date) {
        if (p.date !== opts.date) return false;
      } else if (p.startDate && p.endDate) {
        if (!(opts.date >= p.startDate && opts.date <= p.endDate)) return false;
      } else return false;
    }
    if (opts.kidOnly && !isKidFriendlyProgram(p)) return false;
    if (opts.kidOnly && !matchesKidAge(p, opts.kidAge)) return false;
    if (opts.startMin !== null || opts.endMin !== null) {
      const r = parseProgramRange(p.time);
      if (!r) return false;
      const ws = opts.startMin ?? 0;
      const we = opts.endMin ?? 24 * 60;
      if (!(r.start < we && r.end > ws)) return false;
    }
    return true;
  });
}

function sessionIdFor(facility, program, index) {
  return `${facility.id || facility.name}|${program.activity}|${program.date || program.startDate}|${program.time}|${index}`;
}

function sessionDateLabel(program) {
  return program.date || program.dateLabel || "Scheduled dates";
}

function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function favoriteKey(facility, program) {
  return [facility.id || facility.name, program.courseId || program.barcode || program.activity, program.date || program.startDate, program.time].join("|");
}

function favoriteRecord(facility, program) {
  return {
    key: favoriteKey(facility, program),
    activity: program.activity || "Activity",
    facilityName: facility.name || "City facility",
    dateLabel: sessionDateLabel(program),
    time: program.time || "Time TBA",
    days: program.days || "",
    age: program.age || "",
    registrationInfo: program.registrationInfo || "",
    registrationUrl: program.registrationUrl || "",
  };
}

function isFavorite(facility, program) {
  const key = favoriteKey(facility, program);
  return favorites.some((favorite) => favorite.key === key);
}

function saveFavorites() {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

function formatProgramDays(days) {
  const names = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" };
  return String(days || "").split(",").map((day) => names[day.trim()] || day.trim()).filter(Boolean).join(", ");
}

function frequencyLabel(program) {
  const count = String(program.days || "").split(",").map((day) => day.trim()).filter(Boolean).length;
  return count ? `${count} day${count === 1 ? "" : "s"} per week` : "See the City listing";
}

function courseStatusLabel(status) {
  return status === "A" ? "Available" : String(status || "");
}

function registeredProgramFacts(program) {
  const facts = [
    ["Date range", sessionDateLabel(program)],
    ["Days of week", formatProgramDays(program.days)],
    ["Frequency", frequencyLabel(program)],
    ["Time", program.time],
    ["Ages", program.age],
    ["Registration opens", program.registrationInfo],
    ["Course ID", program.courseId],
    ["Course code", program.barcode],
    ["City availability", courseStatusLabel(program.courseStatus)],
    ["Waitlist", program.waitlist],
  ].filter(([, value]) => value !== undefined && value !== null && String(value).trim() !== "");
  return facts.length ? `<dl class="program-facts">${facts.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl>` : "";
}

function openFavoriteDetails(key) {
  const favorite = favorites.find((item) => item.key === key);
  if (!favorite || !data) return;
  for (const facility of data.facilities || []) {
    const program = (facility.programs || []).find((candidate) => favoriteKey(facility, candidate) === key);
    if (!program) continue;
    const sessionId = `favorite-detail|${key}`;
    facilityDetailSessions.set(sessionId, { facility, program });
    openSessionDetails(sessionId);
    return;
  }
  setStatus("This saved session is no longer in the latest City program data. You can still use its Register link.");
}

function renderFavorites() {
  if (!favorites.length) {
    favoritesPanelEl.hidden = true;
    favoritesPanelEl.innerHTML = "";
    return;
  }
  favoritesPanelEl.hidden = false;
  favoritesPanelEl.innerHTML = `<div class="favorites-heading"><div><p class="eyebrow">Your shortlist</p><h2>Saved sessions (${favorites.length})</h2><p>Compare your favourites, then register with Toronto FUN when you are ready.</p></div></div><div class="favorites-list">${favorites.map((favorite) => `<article class="favorite-card"><button class="favorite-button is-saved" type="button" data-favorite-key="${esc(favorite.key)}" aria-pressed="true" aria-label="Remove ${esc(favorite.activity)} from favourites">&#9733;<span>Saved</span></button><button class="favorite-card-main" type="button" data-favorite-details-key="${esc(favorite.key)}" aria-label="View details for ${esc(favorite.activity)}"><span class="favorite-card-title">${esc(favorite.activity)}</span><span class="favorite-facility">${esc(favorite.facilityName)}</span><span>${esc(favorite.dateLabel)}${favorite.days ? ` &middot; ${esc(formatProgramDays(favorite.days))}` : ""}</span><span>${esc(favorite.time)}${favorite.age ? ` &middot; Ages ${esc(favorite.age)}` : ""}</span>${favorite.registrationInfo ? `<span class="favorite-registration">${esc(favorite.registrationInfo)}</span>` : ""}</button>${favorite.registrationUrl ? `<a class="register-button" target="_blank" rel="noopener" href="${esc(favorite.registrationUrl)}">Register</a>` : ""}</article>`).join("")}</div>`;
}

function toggleFavorite(facility, program) {
  const key = favoriteKey(facility, program);
  if (favorites.some((favorite) => favorite.key === key)) {
    favorites = favorites.filter((favorite) => favorite.key !== key);
  } else {
    favorites = [...favorites, favoriteRecord(facility, program)];
  }
  saveFavorites();
  renderFavorites();
}

function updateFavoriteButton(button, facility, program) {
  const saved = isFavorite(facility, program);
  button.classList.toggle("is-saved", saved);
  button.setAttribute("aria-pressed", String(saved));
  button.setAttribute("aria-label", `${saved ? "Remove" : "Add"} ${program.activity || "activity"} ${saved ? "from" : "to"} favourites`);
  button.innerHTML = `${saved ? "&#9733;" : "&#9734;"}<span>${saved ? "Saved" : "Save"}</span>`;
}

function openSessionDetails(sessionId) {
  const entry = renderedSessions.get(sessionId) || facilityDetailSessions.get(sessionId);
  if (!entry) return;
  const { facility, program } = entry;
  const currentlyMatched = new Set([...renderedSessions.values()]
    .filter((item) => item.facility === facility)
    .map((item) => item.program));
  const otherPrograms = (facility.programs || [])
    .map((candidate, index) => ({ program: candidate, index }))
    .filter(({ program: candidate }) => candidate !== program);
  const isPriority = ({ program: candidate }) => currentlyMatched.has(candidate)
    || candidate.activity === program.activity
    || activityCategoryOf(candidate) === activityCategoryOf(program);
  const priorityPrograms = otherPrograms.filter(isPriority);
  const remainingPrograms = otherPrograms.filter((candidate) => !isPriority(candidate));
  const renderProgramSection = (title, items) => items.length ? `<section class="other-sessions"><h3>${esc(title)}</h3>${items
    .sort((a, b) => programStartValue(a.program).localeCompare(programStartValue(b.program)))
    .map(({ program: candidate, index }) => {
      const detailId = `facility-detail|${facility.id || facility.name}|${index}`;
      facilityDetailSessions.set(detailId, { facility, program: candidate });
      return `<button class="other-session-button" type="button" data-session-id="${esc(detailId)}"><strong>${esc(candidate.activity || "Activity")}</strong><span>${esc(sessionDateLabel(candidate))} | ${esc(candidate.time || "Time TBA")}</span></button>`;
    }).join("")}</section>` : "";
  const registerAction = program.source === "registered" && program.registrationUrl
    ? `<a class="register-button" target="_blank" rel="noopener" href="${esc(program.registrationUrl)}">Register</a>`
    : "";
  const saved = isFavorite(facility, program);
  const favoriteAction = program.source === "registered"
    ? `<button class="favorite-button ${saved ? "is-saved" : ""}" type="button" data-favorite-session-id="${esc(sessionId)}" aria-pressed="${String(saved)}" aria-label="${saved ? "Remove" : "Add"} ${esc(program.activity || "activity")} ${saved ? "from" : "to"} favourites">${saved ? "&#9733;" : "&#9734;"}<span>${saved ? "Saved" : "Save"}</span></button>`
    : "";
  const rentalNote = /skate rentals/i.test(String(facility.amenities || ""))
    ? `<p class="details-meta"><strong>Skate rentals:</strong> Available at this location according to the City.</p>`
    : "";
  sessionDetailsContentEl.innerHTML = `<p class="eyebrow">${esc(activityCategoryOf(program))}</p><h2 id="sessionDetailsTitle">${esc(program.activity || "Activity")}</h2><p class="details-meta"><strong>${esc(facility.name)}</strong></p><p class="details-meta">${esc(facility.address)}</p>${program.source === "registered" ? registeredProgramFacts(program) : `<p class="details-meta">${esc(sessionDateLabel(program))} | ${esc(program.time || "Time TBA")}</p>${program.age ? `<p class="details-meta">Ages: ${esc(program.age)}</p>` : ""}`}${program.facilityArea ? `<p class="details-meta">${esc(program.facilityArea)}</p>` : ""}${rentalNote}<div class="detail-actions">${favoriteAction}${registerAction}<a class="navigate-button" target="_blank" rel="noopener" href="${esc(directionsUrl(facility))}">Navigate</a><a class="facility-link" target="_blank" rel="noopener" href="${esc(facility.website)}">Facility page &#8599;</a></div>${renderProgramSection("Selected and similar activities", priorityPrograms)}${renderProgramSection("All other activities here", remainingPrograms)}`;
  sessionDetailsModalEl.hidden = false;
  track("session_details_opened", { ...filterSnapshot(), activity: program.activity, facility: facility.name });
}

function closeSessionDetails() { sessionDetailsModalEl.hidden = true; }

function programStartValue(program) {
  const range = parseProgramRange(program.time);
  return `${program.date || program.startDate || "9999-12-31"}|${String(range?.start ?? 24 * 60).padStart(4, "0")}`;
}

function buildSkateHighlights() {
  const today = torontoDateString();
  skateHighlights = skateLendingEvents.filter((event) => event.date >= today);
  skateHighlightsTitleEl.textContent = "Skate rentals in Toronto";
  skateHighlightsCopyEl.textContent = `Featured: Hangar Skate at YZD · ${skateHighlights.length} free City lending stops`;
  skateHighlightsBtn.hidden = false;
}

function openSkateHighlights() {
  const rentalList = RENTAL_RINKS.map((rink, index) => `<button class="skate-highlight-item rental-rink-item ${rink.featured ? "is-featured" : ""}" type="button" data-rental-rink-index="${index}"><img class="rental-rink-thumb" src="${esc(rink.image)}" alt="" /><span class="rental-rink-copy"><strong>${esc(rink.name)}</strong><span>${esc(rink.schedule)}</span><small>${esc(rink.detail)}</small></span></button>`).join("");
  const lendingList = skateHighlights.length
    ? skateHighlights.map((event, index) => `<button class="skate-highlight-item" type="button" data-skate-highlight-index="${index}"><strong>${esc(event.venue)}</strong><span>${esc(event.date)} | ${esc(event.time)}</span><small>${esc(event.address)}</small></button>`).join("")
    : "<p>Upcoming City lending dates are not published yet. Check the City page for updates.</p>";
  skateHighlightsContentEl.innerHTML = `<p class="eyebrow">Toronto winter guide</p><h2 id="skateHighlightsModalTitle">Public rinks with skate rentals</h2><div class="skate-guide-gallery" aria-hidden="true"><img src="./assets/skate-lending-truck.png" alt="" /><img src="./assets/skate-lending-sign.png" alt="" /></div><section class="skate-list-section"><h3>On-site rentals</h3><p>Verified public skating locations that offer skate rentals. Select a location for directions and its official details.</p>${rentalList}</section><section class="skate-list-section"><h3>City Skate Lending Library</h3><p>Free skates, helmets and skate aids at scheduled City stops. Equipment is first-come, first-served and no reservation is required.</p>${lendingList}</section>`;
  skateHighlightsModalEl.hidden = false;
  track("skate_highlights_opened");
}

function openRentalRink(index) {
  const rink = RENTAL_RINKS[Number(index)];
  if (!rink) return;
  skateHighlightsModalEl.hidden = true;
  const primaryAction = rink.registrationUrl
    ? `<a class="register-button" target="_blank" rel="noopener" href="${esc(rink.registrationUrl)}">${esc(rink.registrationLabel || "Register")}</a>`
    : `<a class="navigate-button" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(addressEl.value.trim())}&destination=${encodeURIComponent(rink.address)}">Navigate</a>`;
  sessionDetailsContentEl.innerHTML = `<p class="eyebrow">Public skating and rentals</p><h2 id="sessionDetailsTitle">${esc(rink.name)}</h2><img class="rental-rink-hero" src="${esc(rink.image)}" alt="${esc(rink.imageAlt)}" /><p class="details-meta"><strong>${esc(rink.schedule)}</strong></p><p class="details-meta">${esc(rink.address)}</p><p class="details-meta">${esc(rink.detail)}</p><div class="detail-actions">${primaryAction}<a class="facility-link" target="_blank" rel="noopener" href="${esc(rink.url)}">Official details &#8599;</a></div>`;
  sessionDetailsModalEl.hidden = false;
  track("rental_rink_details_opened", { rink: rink.name });
}

function openSkateHighlight(index) {
  const event = skateHighlights[Number(index)];
  if (!event) return;
  skateHighlightsModalEl.hidden = true;
  const primaryAction = event.registrationUrl
    ? `<a class="register-button" target="_blank" rel="noopener" href="${esc(event.registrationUrl)}">${esc(event.registrationLabel || "Register")}</a>`
    : `<a class="navigate-button" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(addressEl.value.trim())}&destination=${encodeURIComponent(event.address)}">Navigate</a>`;
  sessionDetailsContentEl.innerHTML = `<p class="eyebrow">Skate Lending Library</p><h2 id="sessionDetailsTitle">${esc(event.venue)}</h2><p class="details-meta"><strong>${esc(event.date)} | ${esc(event.time)}</strong></p><p class="details-meta">${esc(event.address)}</p><p class="details-meta"><strong>Free equipment:</strong> ice skates, helmets and skate aids. First-come, first-served; no reservation required.</p><div class="detail-actions">${primaryAction}<a class="facility-link" target="_blank" rel="noopener" href="${esc(event.url)}">City event page &#8599;</a></div>`;
  sessionDetailsModalEl.hidden = false;
  track("skate_lending_details_opened", { venue: event.venue, date: event.date });
}

function render(facilities) {
  markersLayer.clearLayers();
  renderedSessions = new Map();
  facilityDetailSessions = new Map();
  if (!facilities.length) {
    resultsEl.innerHTML = registeredSeasonMode
      ? `<div class="results-empty"><p class="eyebrow">${esc(NEXT_REGISTERED_SEASON.name)}</p><h2>Next-season activities are not published yet.</h2><p>The City has announced registration dates, but its ${esc(NEXT_REGISTERED_SEASON.name.toLowerCase())} activity listings will be available to browse from ${esc(NEXT_REGISTERED_SEASON.browseFrom)}. Current-season programs are hidden while next-season registration is announced.</p></div>`
      : "<p>No nearby facilities found for those filters.</p>";
    return;
  }

  const activityGroups = new Map();
  for (const facility of facilities) {
    const navigateUrl = directionsUrl(facility);
    const popupItems = facility.matchingPrograms
      .slice(0, 4)
      .map((p) => `<li>${esc(formatProgram(p))}</li>`)
      .join("");
    L.marker([facility.lat, facility.lng])
      .bindPopup(
        `<strong>${esc(facility.name)}</strong><br>${esc(facility.address)}<br>Distance: ${facility.distanceKm.toFixed(
          2
        )} km<ul>${popupItems}</ul><div class="map-popup-actions"><a class="map-navigate-button" target="_blank" rel="noopener" href="${esc(navigateUrl)}">Navigate</a><a class="facility-link" target="_blank" rel="noopener" href="${esc(facility.website)}" aria-label="Open facility page" title="Facility page">&#8599;</a></div>`
      )
      .addTo(markersLayer);

    for (const program of facility.matchingPrograms) {
      const activity = String(program.activity || "Other activities");
      if (!activityGroups.has(activity)) activityGroups.set(activity, []);
      activityGroups.get(activity).push({ facility, program });
    }
  }

  const programStart = ({ program }) => programStartValue(program);
  const groups = Array.from(activityGroups, ([activity, sessions]) => ({
    activity,
    sessions: sessions.sort((a, b) => programStart(a).localeCompare(programStart(b))),
  })).sort((a, b) => programStart(a.sessions[0]).localeCompare(programStart(b.sessions[0])));

  resultsEl.innerHTML = groups
    .map(({ activity, sessions }) => {
      const rows = sessions
        .map(({ facility, program }, index) => {
          const sessionId = sessionIdFor(facility, program, index);
          renderedSessions.set(sessionId, { facility, program });
          const date = program.date || program.dateLabel || "Scheduled dates";
          const location = `${facility.name} (${facility.distanceKm.toFixed(1)} km)`;
          const ageDetails = `<small class="program-details">Ages: ${esc(program.age || "All ages")}</small>`;
          const registeredDetails = program.source === "registered"
            ? `<small class="program-details">${program.days ? `${esc(program.days)}` : "Schedule on City site"}${program.registrationInfo ? ` | ${esc(program.registrationInfo)}` : ""}</small>`
            : "";
          const registerAction = program.source === "registered" && program.registrationUrl
            ? `<a class="register-button" target="_blank" rel="noopener" href="${esc(program.registrationUrl)}">Register</a>`
            : "";
          const saved = isFavorite(facility, program);
          const favoriteAction = program.source === "registered"
            ? `<button class="favorite-button ${saved ? "is-saved" : ""}" type="button" data-favorite-session-id="${esc(sessionId)}" aria-pressed="${String(saved)}" aria-label="${saved ? "Remove" : "Add"} ${esc(program.activity || "activity")} ${saved ? "from" : "to"} favourites">${saved ? "&#9733;" : "&#9734;"}<span>${saved ? "Saved" : "Save"}</span></button>`
            : "";
          return `<article class="session-row" role="button" tabindex="0" data-session-id="${esc(sessionId)}"><span class="session-time">${esc(program.time || "Time TBA")}</span><span class="session-place"><strong>${esc(
            location
          )}</strong><small>${esc(facility.address)} | ${esc(date)}</small>${ageDetails}${registeredDetails}</span><span class="session-actions">${favoriteAction}${registerAction}<a class="facility-link" target="_blank" rel="noopener" href="${esc(
            facility.website
          )}" aria-label="Open facility page" title="Facility page">&#8599;</a><a class="navigate-button" target="_blank" rel="noopener" href="${esc(directionsUrl(facility))}">Navigate</a></span></article>`;
        })
        .join("");
      return `<section class="activity-group"><h3>${esc(activity)}</h3><div class="session-list">${rows}</div></section>`;
    })
    .join("");
}

function directionsUrl(facility) {
  const origin = addressEl.value.trim();
  const destination = `${facility.lat},${facility.lng}`;
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`;
}

async function geocodeAddress(address) {
  if (selectedAddress?.address === address) {
    return { lat: selectedAddress.lat, lng: selectedAddress.lng };
  }
  const locationQuery = /\btoronto\b/i.test(address) ? address : `${address}, Toronto, ON`;
  try {
    const matches = await findTorontoAddresses(locationQuery, 1);
    if (matches.length) return { lat: Number(matches[0].lat), lng: Number(matches[0].lon) };
  } catch {
    // Addresses outside Toronto can still be resolved by the fallback service.
  }
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
    locationQuery
  )}`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`Geocoding failed (${res.status})`);
  const arr = await res.json();
  if (!arr.length) throw new Error("Address not found");
  return { lat: Number(arr[0].lat), lng: Number(arr[0].lon) };
}

async function runSearch() {
  saveFilters();
  track("search_started", filterSnapshot());
  const address = addressEl.value.trim();
  if (!address) return setStatus("Please enter an address.");
  if (!data || !Array.isArray(data.facilities)) {
    return setStatus("Program data is still loading. Please try again in a moment.");
  }
  const radiusKm = Math.max(1, Math.min(30, Number(radiusEl.value) || 8));
  updateTimeAvailability();
  registeredSeasonMode = shouldPrioritizeNextRegisteredSeason();
  const opts = {
    scope: effectiveScope(),
    categories: new Set(selectedActivityCategories),
    groups: new Set(selectedActivityGroups),
    subsets: new Set(selectedActivitySubsets),
    date: effectiveScope() === "registered" ? null : programDateEl.value || null,
    startMin: timeSelectMinutes(startHourEl, startMinuteEl, startPeriodEl),
    endMin: timeSelectMinutes(endHourEl, endMinuteEl, endPeriodEl),
    nextRegisteredSeason: registeredSeasonMode,
    registrationDate: selectedRegistrationDate,
    weekdays: new Set([...weekdayEls].filter((day) => day.checked).map((day) => day.value)),
    kidOnly: kidOnlyEl.checked,
    kidAge: kidOnlyEl.checked ? kidAgeEl.value : "",
  };
  if (opts.startMin !== null && opts.endMin !== null && opts.endMin <= opts.startMin) {
    return setStatus("End time must be after start time.");
  }
  if (opts.date && opts.date < torontoDateString()) {
    return setStatus("Please choose today or a future date.");
  }
  setStatus("Finding your address...");
  try {
    const pos = await geocodeAddress(address);
    selectedAddress = { address, ...pos };
    rememberAddress(address, pos);
    addressSuggestionsEl.hidden = true;
    const facilities = data.facilities
      .map((f) => ({
        ...f,
        distanceKm: haversineKm(pos.lat, pos.lng, f.lat, f.lng),
        matchingPrograms: filterPrograms(f.programs || [], opts),
      }))
      .filter((f) => Number.isFinite(f.distanceKm) && f.distanceKm <= radiusKm && f.matchingPrograms.length > 0)
      .sort((a, b) => a.distanceKm - b.distanceKm);

    render(facilities);
    if (userMarker) map.removeLayer(userMarker);
    if (radiusCircle) map.removeLayer(radiusCircle);
    userMarker = L.marker([pos.lat, pos.lng], { icon: originMarkerIcon }).addTo(map).bindPopup(originPopup(address));
    radiusCircle = L.circle([pos.lat, pos.lng], {
      radius: radiusKm * 1000,
      color: "#0b5cab",
      fillOpacity: 0.08,
    }).addTo(map);
    // The search radius contains both the address and every displayed facility.
    // Do not pass the LayerGroup to FeatureGroup: it has no getLatLng method.
    const bounds = radiusCircle.getBounds();
    if (bounds.isValid()) map.fitBounds(bounds.pad(0.18));
    document.getElementById("map").scrollIntoView({ behavior: "smooth", block: "start" });
    setStatus(
      registeredSeasonMode
        ? facilities.length
          ? `Found ${facilities.length} facilities with ${NEXT_REGISTERED_SEASON.name} activities within ${radiusKm} km.`
          : `${NEXT_REGISTERED_SEASON.name} activities are not in the City feed yet. Listings are expected from ${NEXT_REGISTERED_SEASON.browseFrom}.`
        : `Found ${facilities.length} facilities within ${radiusKm} km.`
    );
      track("search_completed", { ...filterSnapshot(), resultFacilities: facilities.length });
  } catch (e) {
    setStatus(`Could not find address: ${e.message}`);
  }
}

async function loadData() {
  setStatus("Loading local data...");
  const [res, lendingRes] = await Promise.all([
    fetch("./data/swim-young-kids.json?v=20261126-01"),
    fetch("./data/skate-lending-events.json?v=20261130-01"),
  ]);
  if (!res.ok) throw new Error("Missing data/swim-young-kids.json");
  data = await res.json();
  if (lendingRes.ok) {
    const lendingData = await lendingRes.json();
    skateLendingEvents = Array.isArray(lendingData?.events) ? lendingData.events : [];
  }
  if (!Array.isArray(data?.facilities)) {
    throw new Error("Program data is invalid. Refresh the page and try again.");
  }
  refreshDropdowns();
  buildSkateHighlights();
  updateRegistrationBanner();
  updateRegisteredFilterControls();
  const swimCount = data?.stats?.swimFacilitiesWithPrograms ?? data?.stats?.locationsWithPrograms;
  const skateCount = data?.stats?.skatingFacilitiesWithPrograms;
  const regCount = data?.stats?.registeredFacilitiesWithPrograms;
  const totalCount = data?.stats?.totalFacilitiesCombined ?? data?.facilities?.length;
  if (Number.isFinite(swimCount) && Number.isFinite(skateCount) && Number.isFinite(regCount) && Number.isFinite(totalCount)) {
    setStatus(`Loaded ${totalCount} facilities (${swimCount} swim, ${skateCount} skating, ${regCount} registered).`);
  } else {
    setStatus(`Loaded ${data.facilities.length} facilities.`);
  }
  searchBtn.disabled = false;
}

searchBtn.addEventListener("click", runSearch);
toggleFiltersBtn.addEventListener("click", () => {
  setFiltersCollapsed(!controlsEl.classList.contains("filters-collapsed"));
});
addressEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter") runSearch();
});
addressEl.addEventListener("input", () => {
  selectedAddress = null;
  clearTimeout(addressSuggestionTimer);
  addressSuggestionTimer = setTimeout(() => loadAddressSuggestions(addressEl.value.trim()), 600);
});
addressEl.addEventListener("blur", () => {
  setTimeout(() => { addressSuggestionsEl.hidden = true; }, 150);
});
programScopeEls.forEach((scope) => scope.addEventListener("change", () => {
  refreshDropdowns();
  updateRegistrationBanner();
  updateRegisteredFilterControls();
  updateTimeAvailability();
  saveFilters();
  track("scope_changed", filterSnapshot());
}));
kidOnlyEl.addEventListener("change", () => {
  updateKidAgeVisibility();
  saveFilters();
  track("kid_friendly_changed", filterSnapshot());
});
kidAgeEl.addEventListener("change", () => {
  saveFilters();
  track("kid_age_changed", filterSnapshot());
});
registrationBannerEl.addEventListener("click", (event) => {
  const button = event.target.closest("[data-registration-date]");
  if (button) selectRegistrationDate(button.dataset.registrationDate || null);
});
activityPickerBtn.addEventListener("click", () => {
  if (activityPickerModalEl.hidden) openActivityPicker();
  else closeActivityPicker();
});
activityPickerCloseBtn.addEventListener("click", closeActivityPicker);
activityPickerSearchEl.addEventListener("input", filterActivityPicker);
activityPickerPanel.addEventListener("change", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement)) return;
  const category = target.dataset.category || target.dataset.groupCategory || target.dataset.subsetCategory;
  if (!category) return;
  if (target.dataset.category) {
    if (target.checked) {
      selectedActivityCategories.add(category);
    } else {
      selectedActivityCategories.delete(category);
      for (const key of Array.from(selectedActivityGroups)) {
        if (key.startsWith(`${category}\u001f`)) selectedActivityGroups.delete(key);
      }
      for (const key of Array.from(selectedActivitySubsets)) {
        if (key.startsWith(`${category}\u001f`)) selectedActivitySubsets.delete(key);
      }
    }
  } else if (target.dataset.groupCategory) {
    const groupKey = activityGroupKey(category, target.dataset.group || "");
    if (target.checked) {
      selectedActivityGroups.add(groupKey);
    } else {
      selectedActivityGroups.delete(groupKey);
      for (const key of Array.from(selectedActivitySubsets)) {
        if (key.startsWith(`${groupKey}\u001f`)) selectedActivitySubsets.delete(key);
      }
    }
  } else {
    const key = activitySubsetKey(category, target.dataset.subsetGroup || "", target.dataset.subset || "");
    if (target.checked) selectedActivitySubsets.add(key);
    else selectedActivitySubsets.delete(key);
  }
  renderActivityPicker();
  saveFilters();
  track("activity_filter_changed", filterSnapshot());
});
document.addEventListener("click", (event) => {
  if (event.target === activityPickerModalEl) closeActivityPicker();
  if (event.target === sessionDetailsModalEl) closeSessionDetails();
  if (event.target === skateHighlightsModalEl) skateHighlightsModalEl.hidden = true;
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  closeActivityPicker();
  closeSessionDetails();
  skateHighlightsModalEl.hidden = true;
});
resultsEl.addEventListener("click", (event) => {
  const favorite = event.target.closest("[data-favorite-session-id]");
  if (favorite) {
    const entry = renderedSessions.get(favorite.dataset.favoriteSessionId);
    if (entry) {
      toggleFavorite(entry.facility, entry.program);
      updateFavoriteButton(favorite, entry.facility, entry.program);
    }
    return;
  }
  if (event.target.closest("a")) return;
  const row = event.target.closest(".session-row");
  if (row) openSessionDetails(row.dataset.sessionId);
});
resultsEl.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  if (event.target.closest("a, button")) return;
  const row = event.target.closest(".session-row");
  if (!row) return;
  event.preventDefault();
  openSessionDetails(row.dataset.sessionId);
});
sessionDetailsCloseBtn.addEventListener("click", closeSessionDetails);
sessionDetailsContentEl.addEventListener("click", (event) => {
  const favorite = event.target.closest("[data-favorite-session-id]");
  if (favorite) {
    const entry = renderedSessions.get(favorite.dataset.favoriteSessionId) || facilityDetailSessions.get(favorite.dataset.favoriteSessionId);
    if (entry) {
      toggleFavorite(entry.facility, entry.program);
      openSessionDetails(favorite.dataset.favoriteSessionId);
    }
    return;
  }
  const button = event.target.closest("[data-session-id]");
  if (button) openSessionDetails(button.dataset.sessionId);
});
favoritesPanelEl.addEventListener("click", (event) => {
  const button = event.target.closest("[data-favorite-key]");
  if (button) {
    favorites = favorites.filter((favorite) => favorite.key !== button.dataset.favoriteKey);
    saveFavorites();
    renderFavorites();
    return;
  }
  const details = event.target.closest("[data-favorite-details-key]");
  if (details) openFavoriteDetails(details.dataset.favoriteDetailsKey);
});
skateHighlightsBtn.addEventListener("click", openSkateHighlights);
skateHighlightsCloseBtn.addEventListener("click", () => { skateHighlightsModalEl.hidden = true; });
skateHighlightsContentEl.addEventListener("click", (event) => {
  const item = event.target.closest("[data-skate-highlight-index]");
  if (item) openSkateHighlight(item.dataset.skateHighlightIndex);
  const rink = event.target.closest("[data-rental-rink-index]");
  if (rink) openRentalRink(rink.dataset.rentalRinkIndex);
});
programDateEl.addEventListener("change", updateTimeAvailability);
for (const timeSelect of [startHourEl, startMinuteEl, startPeriodEl, endHourEl, endMinuteEl, endPeriodEl]) {
  timeSelect.addEventListener("change", updateTimeAvailability);
}

whatsappUpdatesBtn.addEventListener("click", openContactModal);
contactModalCloseBtn.addEventListener("click", closeContactModal);
contactSkipBtn.addEventListener("click", () => { closeContactModal(); track("contact_prompt_skipped", filterSnapshot()); });
contactFormEl.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(contactFormEl);
  contactStatusEl.textContent = "Saving your preferences...";
  try {
    const response = await fetch(PORTAL_INTAKE_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "contact", deviceId: deviceId(), name: form.get("name"), phone: form.get("phone"), address: form.get("address"), consent: form.get("consent") === "on", filters: filterSnapshot() }) });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "Could not save your details.");
    const submittedAddress = String(form.get("address") || "").trim();
    if (submittedAddress) {
      try {
        const pos = await geocodeAddress(submittedAddress);
        showSavedAddress(submittedAddress, pos);
        rememberAddress(submittedAddress, pos);
      } catch {
        // Contact details were saved even if an optional address could not be located.
      }
    }
    saveContactPromptState({ submitted: true, landings: contactPromptState().landings });
    track("contact_submitted", filterSnapshot());
    contactStatusEl.textContent = "You are all set.";
    setTimeout(closeContactModal, 800);
  } catch (error) { contactStatusEl.textContent = error.message; track("contact_submit_failed", filterSnapshot()); }
});
document.querySelector('.site-footer a[href^="mailto:"]').addEventListener("click", () => track("contact_link_clicked"));
restoreFilters();
updateKidAgeVisibility();
renderFavorites();
if (!restoreSavedAddress()) void restoreContactAddress();
initializeDateAndTimeControls();
requestAnimationFrame(() => map.invalidateSize());
window.addEventListener("resize", () => map.invalidateSize());
track("page_view");
scheduleContactPrompt();
loadData().catch((e) => {
  searchBtn.disabled = true;
  setStatus(`Error loading program data: ${e.message}`);
});
