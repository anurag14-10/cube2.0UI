# scripts/local — this brain's own code

Everything in `scripts/` beside this folder is the skill's, byte for byte, at the
version `.skill-vendor.json` records; CI fails if one is edited in place. What
this brain needs beyond what `SCHEMA.yml` can declare lives here:

- `rules.py` — checks the rules engine cannot express. Define
  `check(wiki)` returning `(severity, code, path, message)` entries; the core
  validator loads it and reports them in the same run. Before adding a check
  here, try to declare it in `SCHEMA.yml`. It also loads the nested types
  SCHEMA.yml declares under `nested_entities:` (job records in
  `journeys/<slug>/job-records/`, package jobs in
  `packages/<slug>/package-jobs/`), which the core does not read, and checks
  their type, required fields, references, vocabularies, edges, dates, body
  links and placement. `load_nested(root, schema)` is importable for tools that
  need the same view.
- `migrate_vN_to_vM.py` — this brain's schema migrators.
- anything else that is genuinely this brain's, and nothing that is the core's.
