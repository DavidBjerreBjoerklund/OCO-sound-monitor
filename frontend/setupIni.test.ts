import { test } from "node:test";
import assert from "node:assert/strict";
import { eventDays, eventTypeIsActiveOnDate, iniValue, setEventDays, setIniValue, soundLevelsFromIni } from "./setupIni.ts";

test("settings form preserves both languages and unrelated sections", () => {
  const input = "[general]\nlanguage = da\n[classifications.da]\nservice = Gudstjeneste\n[classifications.en]\nservice = Service\n";
  const changed = setIniValue(input, "general", "language", "en");
  assert.equal(iniValue(changed, "general", "language"), "en");
  assert.ok(changed.endsWith(input.slice(input.indexOf("[classifications.da]"))));
});
test("Nextcloud fields can be added, edited and cleared without touching comments", () => {
  let text = "[nextcloud]\n; base_url = https://example.org\n";
  text = setIniValue(text, "nextcloud", "base_url", "https://cloud.example.org");
  assert.equal(iniValue(text, "nextcloud", "base_url"), "https://cloud.example.org");
  text = setIniValue(text, "nextcloud", "base_url", "");
  assert.equal(iniValue(text, "nextcloud", "base_url"), "");
  assert.ok(text.includes("; base_url = https://example.org"));
  text = setIniValue(text, "service", "start_time", "10:30");
  assert.equal(iniValue(text, "service", "start_time"), "10:30");
});

test("automatic start requires a weekday selected for the event type", () => {
  const ini = "[general]\nlanguage = da\n";
  assert.deepEqual(eventDays(ini, "service"), []);
  assert.equal(eventTypeIsActiveOnDate(ini, "service", "2026-12-06"), false);
  const sunday = setEventDays(ini, "service", ["sun"]);
  assert.equal(eventTypeIsActiveOnDate(sunday, "service", "2026-12-06"), true);
  assert.equal(eventTypeIsActiveOnDate(sunday, "service", "2026-12-07"), false);
  assert.equal(eventTypeIsActiveOnDate(sunday, "concert", "2026-12-06"), false);
  assert.deepEqual(eventDays(setEventDays(sunday, "service", []), "service"), []);
});

test("sound limits default to 82 and 88 dB and validate the order", () => {
  assert.deepEqual(soundLevelsFromIni(""), { warningDb: 82, maximumDb: 88 });
  const custom = "[sound_levels]\nwarning_db = 80\nmaximum_db = 85\n";
  assert.deepEqual(soundLevelsFromIni(custom), { warningDb: 80, maximumDb: 85 });
  assert.throws(() => soundLevelsFromIni(custom.replace("80", "85")));
  assert.throws(() => soundLevelsFromIni(custom.replace("85", "131")));
});
