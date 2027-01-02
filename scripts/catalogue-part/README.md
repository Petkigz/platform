# Catalogue parts

Three scripts that turn translated lines into a part of the message
catalogue and register it. Kept here since 2026-11-27, because the copies
kept outside the repository did not survive a new workspace.

Run from `web/`, in this order, for a new unit whose English keys are
already in `src/lib/i18n/messages/en.ts`:

1. `python3 ../scripts/catalogue-part/count.py <keys> <data files>`:
   every `### <code>` block has that many lines.
2. `python3 ../scripts/catalogue-part/gen.py <prefix.> <CONST> src/lib/i18n/messages/<stem>.ts <header.txt> <data files>`:
   writes the part. It stops, writing nothing, if a language has the
   wrong number of lines or a line lost a `{gap}`.
3. `python3 ../scripts/catalogue-part/wire.py <section> <CONST> <stem> <keys> "<what it is>" "<words for the count>"`:
   registers the part in the five files that count sentences. **Once per
   part.** If it stops, look at `git status` before running it again.

`data/` holds the lines a part was made from: `### <code>`, then one line
for each key in the order `en.ts` has them. Nobody who speaks these
languages has read them.

Two more, for choosing words before any of that (run from `web/` with
`node --experimental-strip-types`):

- `same.mts <prefix.>`: which keys of the new unit say, in English,
  exactly what an older key says, and in how many languages that older
  key is written. A place to look, not a sentence to copy unread.
- `voc.mts <key> [<key>…] [--only <code>,<code>]`: what older keys say
  in each language, so that one thing keeps one name.

`headers/` holds the comment at the top of a part (the `<header.txt>`
that `gen.py` is given).

## Before a key is written

Learned from the curriculum builder (`tcur.`, 2026-11-30), which began
with 107 keys and was wired with 82:

- **A name that already has a key is asked for there, not copied.** A
  kind of content, a kind of source, a state of a version: the builder
  asks `lesson.type…`, `lesson.source…` and `pcon.v…`. A copy that is
  the English word in some language ("Video", "Fatwa") is a second
  finding of the translation audit for the same word, and the audit's
  ceiling is not raised for it. The cost is written in the part's
  header: a hold on the part borrowed from shows those words in English.
- **A sentence that older parts already say, whole, may be a copy**
  (`same.mts` finds them), and a test then holds the two equal.
- **Nothing in Latin letters is typed into a sentence.** `https://` in a
  sentence is a finding in every language that is not written in Latin
  letters; it is a gap (`{scheme}`) that the code fills.
- `wire.py` has run once by then. Keys taken out afterwards are taken
  out of `en.ts` and `data/<part>.txt`, the part is made again with
  `gen.py`, and the counts `wire.py` wrote are changed by hand in the
  tests that hold them; `wire.py` is not run again.

## Before a unit is pushed

`npm test`, lint, TypeScript, the build, the bundle check, `repo-check`
and the unit's smoke do not read everything that reads `web/src`. Three
suites of the database's tests do, and they take seconds on their own:

```
DB_SUITES="rpc contract,register truth,preconditions proved" node supabase/tests/run.mjs
```

- **`rpc contract`** reads every `.rpc('name', { … })` in `web/src` and
  holds each key against the function's parameters. It reads the braces
  as text: an apostrophe in a comment inside the braces sends it on to
  the next call's keys. Put the comment above the call.
- **`register truth`** holds the flag register (rows of the database,
  written by migrations) against what exists: a route, a function or a
  setting a row names in backticks has to be there. A route a row names
  is not deleted without a migration that rewords the row
  (`/api/teach/provenance` is kept for that reason).
- **`preconditions proved`** reads a few files of `web/src` by name.

The curriculum builder's unit was pushed without them and the hosted
run failed on the first two.
