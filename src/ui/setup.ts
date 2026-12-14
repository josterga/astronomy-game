import { placesData } from "../data";
import { nearestPlace, placeForZone } from "../game/places";
import type { SavedLocation } from "../game/store";
import { h } from "./dom";

/** First launch and changing location: the browser's location, or a time-zone city. */
export function renderSetup(root: HTMLElement, current: SavedLocation | null, done: (loc: SavedLocation) => void): void {
  root.innerHTML = "";
  const main = h("main", { class: "setup" }, root);
  h("h1", { class: "brand", html: "<i>✦</i> Noctle" }, main);
  h("p", { class: "lede", text: "Learn the sky above you tonight, 3 constellations at a time." }, main);
  h("p", { text: "Tonight's puzzle depends on where you are. Your location stays on this device; the puzzle uses your latitude, rounded to 5°." }, main);

  const status = h("p", { class: "note", role: "status" }, main);
  const gps = h("button", { class: "primary", text: "Use my location", onclick: () => {
    if (!navigator.geolocation || !isSecureContext) {
      status.textContent = "This page can't use your location (browsers allow it only on secure https pages). Pick the nearest city instead.";
      select.focus();
      return;
    }
    gps.disabled = true;
    status.textContent = "Finding you…";
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const { latitude: lat, longitude: lon } = p.coords;
        done({ lat, lon, source: "gps", place: nearestPlace(lat, lon).name });
      },
      (err) => {
        gps.disabled = false;
        status.textContent = err.code === err.PERMISSION_DENIED
          ? "Location wasn't shared. Pick the nearest city instead, or allow location for this site in your browser settings."
          : "Your location couldn't be found. Pick the nearest city instead.";
        select.focus();
      },
      { enableHighAccuracy: false, timeout: 15_000, maximumAge: 3_600_000 },
    );
  } }, main);

  const zone = placeForZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
  const preset = current?.source === "zone" ? placesData.find((p) => p.name === current.place) : zone;
  h("p", { class: "or", text: "or pick the nearest city" }, main);
  const label = h("label", { class: "pick" }, main);
  label.append("City ");
  const select = h("select", {}, label);
  for (const p of placesData) h("option", { value: p.tz, text: `${p.name} (${p.country})` }, select);
  if (preset) select.value = preset.tz;
  h("button", { text: "Use this city", onclick: () => {
    const p = placesData.find((x) => x.tz === select.value);
    if (p) done({ lat: p.lat, lon: p.lon, source: "zone", place: p.name });
  } }, main);
  gps.focus();
}
