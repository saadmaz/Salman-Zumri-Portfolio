import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import * as icons from "simple-icons";
import { projects, site, skills } from "../src/data/site.ts";

const inPublic = (path) => existsSync(new URL(`../public${path}`, import.meta.url));

test("every project has a unique slug and a cover image", () => {
  assert.equal(new Set(projects.map(({ slug }) => slug)).size, projects.length);
  for (const { slug } of projects) {
    assert.match(slug, /^[a-z0-9-]+$/);
    assert.ok(inPublic(`/work/${slug}.webp`), `missing cover for ${slug}`);
  }
});

test("every skill uses an icon that exists in simple-icons", () => {
  const missing = skills.filter(({ icon }) => icon && !icons[icon]).map(({ name }) => name);
  assert.deepEqual(missing, []);
});

test("the photos in use exist", () => {
  for (const photo of [site.portrait, site.aboutPhoto]) if (photo) assert.ok(inPublic(photo), `missing ${photo}`);
});

test("search engines are only let in once the placeholder address is gone", () => {
  if (!site.isPlaceholder) assert.doesNotMatch(site.url + site.email, /example\.com/);
});
