"""Cube 2.0 brain checks the declarative rules engine cannot express.

Loaded by scripts/validate_wiki.py, which calls check(wiki) and reports what it
returns in the same run. Two jobs:

1. Nested entities. Job records live inside their journey
   (journeys/<slug>/job-records/) and package jobs inside their package
   (packages/<slug>/package-jobs/). The bundled scripts read one folder per
   type, so they never see these files. SCHEMA.yml declares them under
   `nested_entities:`; this file loads them from there and checks what the core
   would check for a top-level type -- frontmatter, type, required fields,
   references, vocabularies, edges, dates, body links -- plus their placement
   (the record's `journey` is the journey it sits in).

2. Checks that reach INSIDE a value: a stage weight in a list of mappings, an
   operator in a condition, a gate's position, a sequence that crosses
   packages. Top-level vocabularies, references and required fields of the
   top-level types are SCHEMA.yml's job, not this file's.

Links are one way (CONVENTIONS.md): nothing here asks for a mirror link.
Unknowns are blank: a blank value is never an error, only a wrong one is.

Returns (severity, code, path, message) tuples; severity is "error" or "warn".
"""

from __future__ import annotations

import re
from pathlib import Path

import yaml

DATE = re.compile(r"^[0-9]{4}(-[0-9]{2}(-[0-9]{2})?)?$")
FRONTMATTER = re.compile(r"^---\n(.*?)\n---\n?(.*)$", re.S)
BODY_LINK = re.compile(r"\]\(([^)\s]+)\)")

# Fields that hold a date wherever they appear, at any depth.
DATE_KEYS = {
    "start_date", "end_date", "started", "ended", "date", "baseline_date",
    "first_seen", "last_confirmed", "published", "created", "last_reviewed",
    "next_review", "logged_on", "last_updated", "contributed_on",
    "consent_given_on", "consent_expires", "superseded_on", "from", "to",
}

# (folder or nested type, path to a list of mappings or a mapping, key, master)
NESTED_VOCAB = [
    ("jobs", "stages", "stage", "1"),
    ("jobs", "stages", "weight", "4"),
    ("jobs", "done_when", "stage", "1"),
    ("jobs", "reusable_assets", "kind", "21"),
    ("journeys", "stage_history", "stage", "1"),
    ("journeys", "outcomes", "kind", "22"),
    ("journeys", "context.place", "geography_type", "15"),
    ("journeys", "context.adopter", "adopter_type", "13"),
    ("journeys", "context.adopter", "level", "14"),
    ("journeys", "context.adopter", "technical_capacity", "23"),
    ("journeys", "context.infrastructure", "channels", "24"),
    ("journeys", "provenance", "consent_level", "16"),
    ("job_record", "assets_created", "kind", "21"),
    ("job_record", "provenance", "consent_level", "16"),
    ("job_record", "applies_when", "operator", "25"),
    ("job_record", "fails_when", "operator", "25"),
    ("packages", "assets", "kind", "21"),
    ("packages", "applies_where", "operator", "25"),
    ("packages", "not_where", "operator", "25"),
    ("offers", "applies_where", "operator", "25"),
    ("package_job", "assets", "kind", "21"),
    ("package_job", "applies_when", "operator", "25"),
    ("personas", "cube_actions", "action", "17"),
]

# Edge fields on nested types -> the master their `roles` draw from.
NESTED_ROLE_MASTERS = {
    ("job_record", "actors"): "18",
    ("package_job", "raci"): "18",
}


class Nested:
    """One nested entity file. A plain class: validate_wiki.py loads this module
    without registering it in sys.modules, which @dataclass needs."""

    def __init__(self, kind: str, slug: str, parent: str, path: Path):
        self.kind = kind            # nested type name, e.g. job_record
        self.slug = slug
        self.parent = parent        # slug of the containing entity
        self.path = path
        self.frontmatter: dict = {}
        self.body = ""
        self.broken: str | None = None


# ---------------------------------------------------------------- helpers

def _at(fm: dict, path: str):
    value = fm
    for part in path.split("."):
        if not isinstance(value, dict):
            return None
        value = value.get(part)
    return value


def _entries(value) -> list[dict]:
    if isinstance(value, dict):
        return [value]
    if isinstance(value, list):
        return [v for v in value if isinstance(v, dict)]
    return []


def _walk(value, prefix=""):
    if isinstance(value, dict):
        for k, v in value.items():
            yield from _walk(v, f"{prefix}.{k}" if prefix else str(k))
    elif isinstance(value, list):
        for i, v in enumerate(value):
            yield from _walk(v, f"{prefix}[{i}]")
    else:
        yield prefix, value


def _blank(v) -> bool:
    return v is None or (isinstance(v, str) and not v.strip()) or v == []


def _as_list(v) -> list:
    if _blank(v):
        return []
    return v if isinstance(v, list) else [v]


def _edge_slug(v) -> str | None:
    if isinstance(v, dict):
        return v.get("slug")
    return v if isinstance(v, str) else None


def _rel(wiki, path: Path) -> str:
    return str(path.relative_to(wiki.root))


# ---------------------------------------------------------------- loading

def _schema(wiki) -> dict:
    try:
        return yaml.safe_load((wiki.root / "SCHEMA.yml").read_text(encoding="utf-8")) or {}
    except (OSError, yaml.YAMLError):
        return {}


def load_nested(root: Path, schema: dict) -> tuple[dict, dict, list]:
    """{kind: {slug: Nested}}, {kind: spec}, issues found while loading."""
    entities = schema.get("entities") or {}
    specs = schema.get("nested_entities") or {}
    found: dict[str, dict[str, Nested]] = {}
    out = []
    for kind, spec in specs.items():
        found[kind] = {}
        parent_spec = entities.get(spec.get("parent")) or {}
        parent_folder, sub = parent_spec.get("folder"), spec.get("subfolder")
        if not parent_folder or not sub:
            out.append(("error", "nested-type-undeclared", "SCHEMA.yml",
                        f"nested type `{kind}` needs a declared `parent` type and a `subfolder`"))
            continue
        base = root / parent_folder
        if not base.is_dir():
            continue
        for parent_dir in sorted(p for p in base.iterdir() if p.is_dir() and not p.name.startswith(("_", "."))):
            for path in sorted((parent_dir / sub).glob("*.md")):
                if path.name in {"README.md", "index.md"}:
                    continue
                n = Nested(kind, path.stem, parent_dir.name, path)
                m = FRONTMATTER.match(path.read_text(encoding="utf-8"))
                if not m:
                    n.broken = "no YAML frontmatter"
                else:
                    try:
                        data = yaml.safe_load(m.group(1))
                        n.body = m.group(2)
                        if isinstance(data, dict):
                            n.frontmatter = data
                        else:
                            n.broken = "frontmatter is not a mapping"
                    except yaml.YAMLError as exc:
                        n.broken = f"unparseable frontmatter: {exc}"
                if n.slug in found[kind]:
                    other = found[kind][n.slug]
                    out.append(("error", "nested-duplicate-slug", str(path.relative_to(root)),
                                f"slug `{n.slug}` is also used by {other.path.relative_to(root)}; "
                                "nested slugs keep the parent prefix so they stay unique"))
                    continue
                found[kind][n.slug] = n
        # A subfolder at the top level is the retired layout: misplaced records.
        stray = root / sub
        if stray.is_dir() and any(stray.glob("*.md")):
            out.append(("error", "nested-type-at-top-level", sub,
                        f"`{sub}/` is retired: {kind} files live in {parent_folder}/<slug>/{sub}/"))
    return found, specs, out


# ---------------------------------------------------------------- checks

def _check_vocab_value(vocab, master, value, where, rel, out):
    allowed = vocab.get(master) or set()
    for v in _as_list(value):
        if not _blank(v) and str(v) not in allowed:
            out.append(("warn", "vocabulary-violation", rel,
                        f"`{where}: {v}` is not in MASTERS.md master {master}"))


def _check_nested_entity(wiki, n: Nested, spec: dict, nested: dict, out: list) -> None:
    rel, fm = _rel(wiki, n.path), n.frontmatter
    if n.broken:
        out.append(("error", "broken-entity", rel, n.broken))
        return
    if fm.get("type") != n.kind:
        out.append(("error", "wrong-type", rel,
                    f"`type: {fm.get('type')}` in a {spec.get('subfolder')}/ folder; expected `{n.kind}`"))
    prefix = f"{n.parent}--"
    if not n.slug.startswith(prefix):
        out.append(("warn", "nested-slug-without-parent", rel,
                    f"slug should start with `{prefix}` so it stays unique across {spec.get('subfolder')}"))

    # The field naming the parent carries the parent type's name (journey, package).
    parent_field = spec.get("parent")
    if fm.get(parent_field) != n.parent:
        out.append(("error", "nested-in-wrong-parent", rel,
                    f"`{parent_field}: {fm.get(parent_field)}`, but the file sits in `{n.parent}`"))

    vocab = wiki.vocabularies
    for field, fspec in (spec.get("fields") or {}).items():
        if not isinstance(fspec, dict):
            continue
        value = fm.get(field)
        if fspec.get("required") and _blank(value):
            out.append(("error", "missing-required-field", rel, f"`{field}` is required"))
            continue
        if _blank(value):
            continue
        ftype = fspec.get("type")
        if ftype == "list" and not isinstance(value, list):
            out.append(("warn", "wrong-field-type", rel, f"`{field}` should be a list"))
        elif ftype == "map" and not isinstance(value, dict):
            out.append(("warn", "wrong-field-type", rel, f"`{field}` should be a mapping"))
        elif ftype == "str" and isinstance(value, (list, dict)):
            out.append(("warn", "wrong-field-type", rel, f"`{field}` should be a single value"))
        if fspec.get("vocab"):
            _check_vocab_value(vocab, str(fspec["vocab"]), value, field, rel, out)
        if fspec.get("list_vocab"):
            _check_vocab_value(vocab, str(fspec["list_vocab"]), value, field, rel, out)
        for key in ("ref", "list_ref"):
            folder = fspec.get(key)
            for v in _as_list(value) if folder else []:
                if (folder, str(v)) not in wiki.entities:
                    out.append(("error", "dangling-reference", rel,
                                f"`{field}` names `{v}`, which is not in {folder}/"))
        target_kind = fspec.get("nested_ref")
        for v in _as_list(value) if target_kind else []:
            if str(v) not in nested.get(target_kind, {}):
                out.append(("error", "dangling-reference", rel,
                            f"`{field}` names `{v}`, which is not a {target_kind}"))
        edge_folder = fspec.get("edge")
        if edge_folder:
            master = NESTED_ROLE_MASTERS.get((n.kind, field))
            for i, item in enumerate(_as_list(value)):
                slug = _edge_slug(item)
                if slug and (edge_folder, slug) not in wiki.entities:
                    out.append(("error", "dangling-reference", rel,
                                f"`{field}[{i}]` names `{slug}`, which is not in {edge_folder}/"))
                if master and isinstance(item, dict):
                    _check_vocab_value(vocab, master, item.get("roles"), f"{field}[{i}].roles", rel, out)

    # Body links resolve.
    for m in BODY_LINK.finditer(n.body):
        href = m.group(1).split("#")[0]
        if href.endswith(".md") and not href.startswith(("http://", "https://", "mailto:")):
            if not (n.path.parent / href).resolve().exists():
                out.append(("warn", "dangling-body-link", rel, f"link to `{href}` resolves to nothing"))


def _check_inside_values(wiki, key: str, fm: dict, rel: str, out: list) -> None:
    vocab = wiki.vocabularies
    for f, path, k, master in NESTED_VOCAB:
        if f != key:
            continue
        for entry in _entries(_at(fm, path)):
            _check_vocab_value(vocab, master, entry.get(k), f"{path}.{k}", rel, out)
    for where, v in _walk(fm):
        leaf = re.sub(r"\[\d+\]$", "", where).rsplit(".", 1)[-1]
        if leaf in DATE_KEYS and not _blank(v) and not DATE.match(str(v)):
            out.append(("warn", "unreadable-date", rel,
                        f"`{where}: {v}` is not YYYY, YYYY-MM or YYYY-MM-DD"))


def _related_jobs(ents, a, b) -> bool:
    """Same job, or one is the other's parent."""
    if not a or not b:
        return True
    if a == b:
        return True
    parent = lambda j: ((ents.get(("jobs", str(j))) or None) and ents[("jobs", str(j))].frontmatter.get("parent"))
    return parent(a) == b or parent(b) == a


def check(wiki):
    out = []
    schema = _schema(wiki)
    nested, specs, load_issues = load_nested(wiki.root, schema)
    out += load_issues
    ents = {k: e for k, e in wiki.entities.items() if not e.broken}
    records = nested.get("job_record", {})
    package_jobs = nested.get("package_job", {})

    # ---- nested entities: what the core would check, plus placement
    for kind, items in nested.items():
        for n in items.values():
            _check_nested_entity(wiki, n, specs[kind], nested, out)
            if not n.broken:
                _check_inside_values(wiki, kind, n.frontmatter, _rel(wiki, n.path), out)

    # A record of a package job must belong to the package its journey follows.
    for n in records.values():
        fm, rel = n.frontmatter, _rel(wiki, n.path)
        if not fm.get("package_job"):
            continue
        pj = package_jobs.get(str(fm["package_job"]))
        jr = ents.get(("journeys", str(fm.get("journey") or "")))
        followed = _at(jr.frontmatter, "follows_package.slug") if jr else None
        if pj and followed and pj.parent != followed:
            out.append(("warn", "package-job-outside-followed-package", rel,
                        f"package job `{fm['package_job']}` is from `{pj.parent}`, "
                        f"but the journey follows `{followed}`"))
        if pj and pj.frontmatter.get("job") != fm.get("job"):
            out.append(("warn", "package-job-different-job", rel,
                        f"records job `{fm.get('job')}` but its package job is for "
                        f"`{pj.frontmatter.get('job')}`"))

    # A package job's sequence and evidence.
    for n in package_jobs.values():
        fm, rel = n.frontmatter, _rel(wiki, n.path)
        for other in _as_list(fm.get("comes_after")):
            pj = package_jobs.get(str(other))
            if str(other) == n.slug:
                out.append(("error", "sequence-self-loop", rel, "`comes_after` names itself"))
            elif pj and pj.parent != n.parent:
                out.append(("warn", "sequence-crosses-packages", rel,
                            f"`comes_after` names `{other}`, from another package"))
        for rec in _as_list(fm.get("evidence")):
            r = records.get(str(rec))
            # A record of the parent job (or of a sub-job) is evidence too.
            if r and not _related_jobs(ents, r.frontmatter.get("job"), fm.get("job")):
                out.append(("warn", "evidence-different-job", rel,
                            f"evidence `{rec}` records job `{r.frontmatter.get('job')}`, "
                            f"not `{fm.get('job')}`"))

    # ---- top-level entities
    for (folder, slug), e in sorted(ents.items()):
        fm, rel = e.frontmatter, _rel(wiki, e.path)
        _check_inside_values(wiki, folder, fm, rel, out)

        # A sub-job does exactly one kind of work.
        if folder == "jobs":
            types = fm.get("job_types") or []
            if fm.get("parent") and isinstance(types, list) and len(types) > 1:
                out.append(("warn", "sub-job-multiple-types", rel,
                            f"a sub-job takes exactly one job type; has {', '.join(map(str, types))}"))

        # A package's gates may only sit after its own package jobs.
        if folder == "packages":
            for gate in _entries(fm.get("gates")):
                for after in _as_list(gate.get("after_jobs")):
                    pj = package_jobs.get(str(after))
                    if pj is None:
                        out.append(("error", "gate-after-unknown-job", rel,
                                    f"gate `{gate.get('id')}` sits after `{after}`, which is not a package job"))
                    elif pj.parent != slug:
                        out.append(("warn", "gate-after-foreign-job", rel,
                                    f"gate `{gate.get('id')}` sits after `{after}`, from another package"))

        # A learning's supporting records exist and come from its supporting journeys.
        if folder == "learnings":
            journeys = {str(j) for j in _as_list(fm.get("supporting_journeys"))}
            for rec in _as_list(fm.get("supporting_job_records")):
                r = records.get(str(rec))
                if r is None:
                    out.append(("error", "dangling-reference", rel,
                                f"`supporting_job_records` names `{rec}`, which is not a job record"))
                elif journeys and r.parent not in journeys:
                    out.append(("warn", "record-outside-supporting-journeys", rel,
                                f"`{rec}` is from `{r.parent}`, which is not in `supporting_journeys`"))

    return out
