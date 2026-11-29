import assert from "node:assert/strict";
import { test } from "node:test";
import { PgDialect } from "drizzle-orm/pg-core";
import { properties } from "../src/lib/db/schema";
import { matchesSearch, searchColumns, searchInput } from "../src/lib/search";

test("normalizes case for matching, collapses whitespace, and caps the query", () => {
  assert.equal(searchInput.parse("   PUNE\t  west  "), "PUNE west");
  assert.equal(searchInput.parse("a".repeat(81)).length, 80);
  assert.ok(matchesSearch(" PuNe ", "pune"));
});

test("all words match across any columns", () => {
  assert.ok(matchesSearch("lake pune", "Lake View", "Pune", null));
  assert.equal(matchesSearch("lake mumbai", "Lake View", "Pune", null), false);
  assert.ok(matchesSearch(" ", null));
  assert.equal(searchColumns("", properties.title), undefined);
});

test("SQL uses parameterized, literal wildcard patterns joined across words", () => {
  const condition = searchColumns(String.raw`a%_\ b`, properties.title, properties.city);
  assert.ok(condition);
  const query = new PgDialect().sqlToQuery(condition);
  assert.match(query.sql, /ilike.* or .*ilike.* and .*ilike.* or .*ilike/i);
  assert.deepEqual(query.params, [String.raw`%a\%\_\\%`, String.raw`%a\%\_\\%`, "%b%", "%b%"]);
  assert.equal(matchesSearch("a%", "ab"), false);
  assert.ok(matchesSearch("a%", "a%"));
});
