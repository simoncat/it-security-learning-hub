"""Parse the committed G3/S17 scenario checklist markdown for the hub page.

Source of truth is hub/assets/downloads/G3-S17-Scenario-Checklists.md
(mirrored from the printable .docx). Do not invent or rewrite controls here.
"""

from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CHECKLIST_MD = ROOT / "hub" / "assets" / "downloads" / "G3-S17-Scenario-Checklists.md"
DOCX_HREF = "assets/downloads/G3-S17-Scenario-Checklists.docx"
MD_HREF = "assets/downloads/G3-S17-Scenario-Checklists.md"
CHECKLIST_INDEX = "scenario-checklists.html"


def scenario_page_path(number: int) -> str:
    return f"scenario-checklists/s{int(number):02d}.html"

SCENARIO_COUNTS = (
    (1, "Baseline controls by system tier and data sensitivity", 55),
    (2, "Governance, roles and management responsibilities", 25),
    (3, "Human resource security — joiner, during employment, and leaver", 17),
    (4, "Asset management and storage media handling", 17),
    (5, "Access control, including privileged access, passwords, mobile and remote access, and IoT", 31),
    (6, "Cryptographic controls", 6),
    (7, "Physical and environmental security", 14),
    (8, "Operations security", 38),
    (9, "Communications security, network security and information transfer", 22),
    (10, "Security in the system development life cycle", 26),
    (11, "Outsourcing, vendor compliance and cloud computing security", 15),
    (12, "Incident response and security incident management", 14),
    (13, "Business continuity and resilience", 5),
    (14, "Compliance, legal and contractual requirements, and security reviews", 16),
)

# Filter facets for Current-staff-style launcher matching (roles / SDLC / needs / tiers).
# Used only for discovery filtering — does not change checklist wording.
SCENARIO_FILTERS = {
    1: {
        "roles": ["all"],
        "sdlc": ["01", "02", "06", "08"],
        "needs": ["tier", "classify", "account"],
        "tiers": ["1", "2", "3"],
    },
    2: {
        "roles": ["all"],
        "sdlc": ["all"],
        "needs": ["account", "training"],
        "tiers": ["1", "2", "3"],
    },
    3: {
        "roles": ["all"],
        "sdlc": ["all"],
        "needs": ["training", "access"],
        "tiers": ["1", "2", "3"],
    },
    4: {
        "roles": ["all"],
        "sdlc": ["01", "04", "07", "09"],
        "needs": ["classify", "retire", "device"],
        "tiers": ["1", "2", "3"],
    },
    5: {
        "roles": ["1", "2", "4"],
        "sdlc": ["all"],
        "needs": ["access", "privileged", "mfa", "device"],
        "tiers": ["1", "2", "3"],
    },
    6: {
        "roles": ["2", "3", "4"],
        "sdlc": ["02", "04", "07"],
        "needs": ["crypto", "email"],
        "tiers": ["1", "2", "3"],
    },
    7: {
        "roles": ["all"],
        "sdlc": ["all"],
        "needs": ["device", "classify"],
        "tiers": ["1", "2", "3"],
    },
    8: {
        "roles": ["2", "4", "5"],
        "sdlc": ["06", "07", "08"],
        "needs": ["patch", "backup"],
        "tiers": ["1", "2", "3"],
    },
    9: {
        "roles": ["all"],
        "sdlc": ["02", "04", "07"],
        "needs": ["email", "classify", "device", "design"],
        "tiers": ["1", "2", "3"],
    },
    10: {
        "roles": ["2", "3", "4", "5"],
        "sdlc": ["01", "02", "03", "04", "05", "06", "08"],
        "needs": ["design", "sra", "change"],
        "tiers": ["1", "2", "3"],
    },
    11: {
        "roles": ["2", "3", "4", "5"],
        "sdlc": ["03", "07", "09"],
        "needs": ["vendor", "procure"],
        "tiers": ["1", "2", "3"],
    },
    12: {
        "roles": ["all"],
        "sdlc": ["all"],
        "needs": ["incident"],
        "tiers": ["1", "2", "3"],
    },
    13: {
        "roles": ["2", "4", "5"],
        "sdlc": ["01", "07"],
        "needs": ["backup", "tier"],
        "tiers": ["1", "2", "3"],
    },
    14: {
        "roles": ["3", "4", "5"],
        "sdlc": ["01", "05", "06", "08"],
        "needs": ["sra", "classify"],
        "tiers": ["1", "2", "3"],
    },
}

PERMISSION = (
    "copied/distributed with the permission of the Government of the Hong Kong "
    "Special Administrative Region of the People's Republic of China. All rights reserved."
)

PREVAILS = (
    "Checklist wording is a practical derivation for internal use. "
    "The official S17/G3 text prevails in case of conflict."
)

# Clause deep-link targets use hub Core 4 anchors (c-X-Y / area-N) where they exist.
_DASH = r"[\u2013\u2014\-]"
_ANCHOR_CACHE: dict[str, set[str]] | None = None


def _load_source_anchors() -> dict[str, set[str]]:
    global _ANCHOR_CACHE
    if _ANCHOR_CACHE is not None:
        return _ANCHOR_CACHE
    anchors: dict[str, set[str]] = {}
    core4 = ROOT / "hub" / "core4"
    for path in core4.rglob("*.html"):
        rel = path.relative_to(ROOT / "hub").as_posix()
        text = path.read_text(encoding="utf-8")
        anchors[rel] = set(re.findall(r'\bid="([^"]+)"', text))
    _ANCHOR_CACHE = anchors
    return anchors


def _best_clause_fragment(page: str, number: str) -> str | None:
    """Pick the deepest existing c-… anchor for a dotted clause number."""
    ids = _load_source_anchors().get(page, set())
    parts = number.split(".")
    while parts:
        frag = "c-" + "-".join(parts)
        if frag in ids:
            return frag
        parts = parts[:-1]
    section = number.split(".", 1)[0]
    frag = f"c-{int(section)}"
    return frag if frag in ids else None


def _section_page(doc: str, number: str) -> str:
    section = int(number.split(".", 1)[0])
    return f"core4/{doc}/s{section:02d}.html"


def resolve_clause_target(doc: str, number: str) -> tuple[str, str | None]:
    """Return (page, fragment) for S17 or G3 numbered clauses."""
    page = _section_page(doc, number)
    return page, _best_clause_fragment(page, number)


def resolve_appendix_c_target(section: str | None = None) -> tuple[str, str]:
    page = "core4/g3/appendix-c.html"
    ids = _load_source_anchors().get(page, set())
    if section:
        frag = f"area-{int(section)}"
        if frag in ids:
            return page, frag
    if "inheritance" in ids:
        return page, "inheritance"
    return page, ""


def expand_clause_tokens(raw: str) -> list[tuple[str, str | None]]:
    """Turn one semicolon-separated clause cell into (label, optional doc) tokens.

    Returns list of (display_label, doc_hint) where doc_hint is s17/g3/both/appc/none.
    The display_label keeps the source wording; linking is applied later.
    """
    text = raw.strip()
    if not text:
        return []
    # Split on "; " which is how the source separates multiple refs.
    return [(part.strip(), None) for part in re.split(r";\s*", text) if part.strip()]


def _link_specs_for_token(token: str) -> list[dict]:
    """Parse one checklist clause token into one or more link specs.

    Each spec: {label, page, fragment} — page/fragment None means show text only
    (e.g. Appendix A/B/D not published as hub pages).
    """
    t = token.strip()
    specs: list[dict] = []

    # G3 Appendix C (§11)(a) / G3 Appendix C (intro) / G3 Appendix C
    m = re.match(r"^G3\s+Appendix\s+C\s+\(§(\d+)\)(?:\(([a-z])\))?$", t, re.I)
    if m:
        page, frag = resolve_appendix_c_target(m.group(1))
        return [{"label": t, "page": page, "fragment": frag or None}]
    if re.match(r"^G3\s+Appendix\s+C(?:\s+\(intro\))?$", t, re.I):
        page, frag = resolve_appendix_c_target(None)
        return [{"label": t, "page": page, "fragment": frag or None}]

    # Other appendices: no hub clause page (wording stays in the official PDF).
    if re.match(r"^G3\s+Appendix\s+[ABD]\b", t, re.I):
        return [{"label": t, "page": None, "fragment": None}]

    # S17/G3 §4.1(c)–(d) or S17/G3 §4.1
    m = re.match(
        rf"^S17/G3\s+§(\d+(?:\.\d+)*)(?:\(([a-z])\)(?:{_DASH}\(([a-z])\))?)?$",
        t,
        re.I,
    )
    if m:
        number = m.group(1)
        letter = m.group(2) or ""
        end = m.group(3) or ""
        suffix = f"({letter})" if letter else ""
        if end:
            suffix = f"({letter})–({end})"
        for doc, prefix in (("s17", "S17"), ("g3", "G3")):
            page, frag = resolve_clause_target(doc, number)
            specs.append({
                "label": f"{prefix} §{number}{suffix}",
                "page": page,
                "fragment": frag,
            })
        return specs

    # S17 §… / G3 §… including comma lists and ranges
    m = re.match(r"^(S17|G3)\s+(§.+)$", t, re.I)
    if m:
        doc_label = m.group(1).upper()
        doc = "s17" if doc_label == "S17" else "g3"
        rest = m.group(2)
        pieces = [p.strip() for p in re.split(r",\s*", rest) if p.strip()]
        for piece in pieces:
            if not piece.startswith("§"):
                piece = "§" + piece
            specs.extend(_link_specs_for_doc_piece(doc_label, doc, piece))
        return specs

    # Fallback: plain text
    return [{"label": t, "page": None, "fragment": None}]


def _link_specs_for_doc_piece(doc_label: str, doc: str, piece: str) -> list[dict]:
    """Parse §… piece already scoped to S17 or G3."""
    # §12 intro / §7 intro
    m = re.match(r"^§(\d+)\s+intro$", piece, re.I)
    if m:
        number = m.group(1)
        page, frag = resolve_clause_target(doc, number)
        return [{"label": f"{doc_label} §{number} intro", "page": page, "fragment": frag}]

    # §5.3.3–5.3.4 or §10.3.1–10.3.2
    m = re.match(rf"^§(\d+(?:\.\d+)*){_DASH}(\d+(?:\.\d+)*)$", piece)
    if m:
        left, right = m.group(1), m.group(2)
        # If right is a suffix like 10.3.2 vs 10.3.1, keep as-is; if only trailing (b), handled below.
        out = []
        for num in (left, right):
            page, frag = resolve_clause_target(doc, num)
            out.append({"label": f"{doc_label} §{num}", "page": page, "fragment": frag})
        return out

    # §10.3(a)–(b) or §11.4(e)–(f)
    m = re.match(rf"^§(\d+(?:\.\d+)*)\(([a-z])\)(?:{_DASH}\(([a-z])\))?$", piece, re.I)
    if m:
        number, a, b = m.group(1), m.group(2), m.group(3)
        page, frag = resolve_clause_target(doc, number)
        if b:
            label = f"{doc_label} §{number}({a})–({b})"
        else:
            label = f"{doc_label} §{number}({a})"
        return [{"label": label, "page": page, "fragment": frag}]

    # §15.1(b) or §11.2.1 or §4.2
    m = re.match(r"^§(\d+(?:\.\d+)*)(?:\(([a-z])\))?$", piece, re.I)
    if m:
        number, letter = m.group(1), m.group(2)
        page, frag = resolve_clause_target(doc, number)
        label = f"{doc_label} §{number}" + (f"({letter})" if letter else "")
        return [{"label": label, "page": page, "fragment": frag}]

    # §5.3.3–5.3.4 already handled; bare leftover
    page = _section_page(doc, "1")
    # Try to salvage a leading number
    m = re.match(r"^§(\d+)", piece)
    if m:
        page, frag = resolve_clause_target(doc, m.group(1))
        return [{"label": f"{doc_label} {piece}", "page": page, "fragment": frag}]
    return [{"label": f"{doc_label} {piece}", "page": None, "fragment": None}]


def clause_ref_html(raw: str, href, esc) -> str:
    """Render a checklist clause-references cell as clickable hub deep-links."""
    tokens = expand_clause_tokens(raw)
    rendered: list[str] = []
    for token, _hint in tokens:
        specs = _link_specs_for_token(token)
        # S17/G3 dual cite: show original label wrapping both links when we expanded.
        if token.upper().startswith("S17/G3") and len(specs) == 2:
            bits = []
            for spec in specs:
                bits.append(_render_spec(spec, href, esc))
            rendered.append(
                f'<span class="clause-pair" title="{esc(token)}">{" · ".join(bits)}</span>'
            )
            continue
        # Multi-piece from one token (comma / range expanded): join with comma
        if len(specs) > 1 and not token.upper().startswith("S17/G3"):
            rendered.append(", ".join(_render_spec(spec, href, esc) for spec in specs))
            continue
        for spec in specs:
            rendered.append(_render_spec(spec, href, esc))
    return "; ".join(rendered)


def _render_spec(spec: dict, href, esc) -> str:
    label = esc(spec["label"])
    page = spec.get("page")
    frag = spec.get("fragment")
    if not page:
        return f'<span class="clause-ref clause-ref-external" title="Not published as a hub clause page; see the official PDF">{label}</span>'
    url = href(page)
    if frag:
        url = f"{url}#{frag}"
    return f'<a class="clause-ref" href="{url}">{label}</a>'


def load_markdown() -> str:
    if not CHECKLIST_MD.is_file():
        raise FileNotFoundError(f"Missing checklist markdown: {CHECKLIST_MD}")
    return CHECKLIST_MD.read_text(encoding="utf-8")


def split_table_row(line: str) -> list[str]:
    inner = line.strip()
    if inner.startswith("|"):
        inner = inner[1:]
    if inner.endswith("|"):
        inner = inner[:-1]
    return [cell.strip() for cell in inner.split("|")]


def primary_modality(obligation: str) -> str:
    text = obligation.strip()
    lower = text.lower()
    for word in ("shall", "should", "may"):
        if lower.startswith(word):
            return word
    if "shall" in lower:
        return "shall"
    if "should" in lower:
        return "should"
    if "may" in lower:
        return "may"
    return "shall"


def is_appc(clause: str, notes: str) -> bool:
    blob = f"{clause} {notes}".lower()
    return "appendix c" in blob or "app c" in blob


def parse_checklist(md: str | None = None) -> dict:
    text = md if md is not None else load_markdown()
    lines = text.splitlines()

    scenarios: list[dict] = []
    current: dict | None = None
    subsection: dict | None = None
    pending_intro: list[str] = []
    total_items = 0

    heading_re = re.compile(r"^##\s+(\d+)\.\s+(.+)$")
    sub_re = re.compile(r"^###\s+(.+)$")

    i = 0
    while i < len(lines):
        line = lines[i]
        h = heading_re.match(line)
        if h:
            if current is not None:
                if subsection is not None:
                    current["subsections"].append(subsection)
                    subsection = None
                scenarios.append(current)
            number = int(h.group(1))
            title = h.group(2).strip()
            facets = SCENARIO_FILTERS.get(number, {
                "roles": ["all"],
                "sdlc": ["all"],
                "needs": [],
                "tiers": ["1", "2", "3"],
            })
            current = {
                "number": number,
                "title": title,
                "id": f"scenario-{number:02d}",
                "file": scenario_page_path(number),
                "intro": [],
                "subsections": [],
                "items": [],
                "_local_n": 0,
                "roles": list(facets["roles"]),
                "sdlc": list(facets["sdlc"]),
                "needs": list(facets["needs"]),
                "tiers": list(facets["tiers"]),
            }
            pending_intro = []
            subsection = None
            i += 1
            continue

        if current is None:
            i += 1
            continue

        s = sub_re.match(line)
        if s:
            if subsection is not None:
                current["subsections"].append(subsection)
            elif pending_intro:
                current["intro"] = pending_intro
                pending_intro = []
            subsection = {
                "title": s.group(1).strip(),
                "id": re.sub(r"[^a-z0-9]+", "-", s.group(1).strip().lower()).strip("-"),
                "intro": [],
                "items": [],
            }
            i += 1
            continue

        if line.startswith("| Done |") or line.startswith("| ---"):
            i += 1
            continue

        if line.startswith("| ☐"):
            cells = split_table_row(line)
            if len(cells) < 5:
                raise ValueError(f"Checklist row has fewer than 5 cells: {line[:120]}")
            _done, item_text, obligation, clauses, notes = cells[:5]
            total_items += 1
            item_n = total_items
            scenario_n = current["number"]
            current["_local_n"] += 1
            local_n = current["_local_n"]
            item = {
                "id": f"SC-{scenario_n:02d}-{local_n:03d}",
                "n": item_n,
                "text": item_text,
                "obligation": obligation,
                "modality": primary_modality(obligation),
                "clauses": clauses,
                "notes": notes,
                "flag": is_appc(clauses, notes),
            }
            if subsection is not None:
                subsection["items"].append(item)
            else:
                current["items"].append(item)
            i += 1
            continue

        stripped = line.strip()
        if stripped and not stripped.startswith("#") and not stripped.startswith("|"):
            if subsection is not None and not subsection["items"]:
                subsection["intro"].append(stripped)
            elif not current["subsections"] and not current["items"] and subsection is None:
                pending_intro.append(stripped)
                current["intro"] = pending_intro
        i += 1

    if current is not None:
        if subsection is not None:
            current["subsections"].append(subsection)
        scenarios.append(current)

    if total_items != 301:
        raise ValueError(f"Expected 301 checklist items, found {total_items}")
    if len(scenarios) != 14:
        raise ValueError(f"Expected 14 scenarios, found {len(scenarios)}")

    for expected_n, expected_title, expected_count in SCENARIO_COUNTS:
        scenario = next((s for s in scenarios if s["number"] == expected_n), None)
        if scenario is None:
            raise ValueError(f"Missing scenario {expected_n}")
        if scenario["title"] != expected_title:
            raise ValueError(
                f"Scenario {expected_n} title mismatch:\n  got: {scenario['title']}\n  expected: {expected_title}"
            )
        count = len(scenario["items"]) + sum(len(sub["items"]) for sub in scenario["subsections"])
        if count != expected_count:
            raise ValueError(f"Scenario {expected_n} has {count} items, expected {expected_count}")

    for scenario in scenarios:
        scenario.pop("_local_n", None)

    return {
        "scenarios": scenarios,
        "total": total_items,
        "permission": PERMISSION,
        "prevails": PREVAILS,
        "docx": DOCX_HREF,
        "md": MD_HREF,
        "index": CHECKLIST_INDEX,
    }
