#!/usr/bin/env python3
"""Audit data dictionary (ux/data-model) theo chuẩn skill ux-data-dictionary.

Cách dùng:
    python3 audit-data-dictionary.py projects/<slug>/ux/data-model [--strict]

Kiểm tra:
  - Mỗi file thực thể có header "Tên thực thể" và bảng trường đủ cột bắt buộc
  - 100% trường có: key, nhãn, kiểu hợp lệ, null, nguồn, trạng thái
  - varchar/char/decimal phải có độ dài; enum phải có miền giá trị; FK phải ghi đích
  - Trạng thái `[?]` phải kèm mã Q-xx
  - Không trùng key trong cùng thực thể
  - screens-fields.md: mọi màn trong phạm vi có mapping (cảnh báo nếu thiếu file)

Exit code 1 nếu có lỗi.
"""

import argparse
import re
import sys
from pathlib import Path

REQUIRED_COLS = ["trường (key)", "nhãn ui", "kiểu", "null", "nguồn", "trạng thái", "control ui"]
OPTIONAL_ALIASES = {"trường": "trường (key)"}

ALLOWED_TYPES = [
    r"^uuid$",
    r"^text$",
    r"^boolean$",
    r"^date$",
    r"^time$",
    r"^timestamp$",
    r"^timestamptz$",
    r"^smallint$",
    r"^integer$",
    r"^bigint$",
    r"^double$",
    r"^jsonb$",
    r"^varchar\(\d+\)$",
    r"^char\(\d+\)$",
    r"^decimal\(\d+,\d+\)$",
    r"^numeric\(\d+,\d+\)$",
    r"^enum(\(.+\))?$",
    r"^FK [a-zA-Z_]+(\.[a-zA-Z_]+)?$",
    r"^array<.+>$",
    r"^file\(url\)$",
    r"^image\(url\)$",
    r"^\?$",
]
TYPE_NEEDS_LENGTH = re.compile(r"^(varchar|char|decimal|numeric)\(")
STATUS_RE = re.compile(r"^(\[?\] Q-\d+|Đủ|Một phần|Mobile-only)")
NULL_VALUES = {"NOT NULL", "NULL", "?"}


def is_sep(line: str) -> bool:
    s = line.strip()
    return s.startswith("|") and re.fullmatch(r"\|[\s:\-|]+\|?", s) is not None


def split_row(line: str):
    s = line.strip()
    if s.startswith("|"):
        s = s[1:]
    if s.endswith("|"):
        s = s[:-1]
    return [c.strip() for c in s.split("|")]


def parse_tables(text: str):
    """Trả về list (header, rows[(cells, lineno)]). Bỏ qua code fence."""
    lines = text.splitlines()
    in_code = False
    tables = []
    i = 0
    while i < len(lines):
        line = lines[i]
        if line.strip().startswith("```"):
            in_code = not in_code
            i += 1
            continue
        if in_code:
            i += 1
            continue
        if line.strip().startswith("|") and i + 1 < len(lines) and is_sep(lines[i + 1]):
            header = split_row(line)
            rows = []
            j = i + 2
            while j < len(lines) and lines[j].strip().startswith("|"):
                rows.append((split_row(lines[j]), j + 1))
                j += 1
            tables.append((header, rows))
            i = j
            continue
        i += 1
    return tables


def norm(h: str) -> str:
    h = h.strip().lower()
    return OPTIONAL_ALIASES.get(h, h)


def audit_entity(path: Path):
    text = path.read_text(encoding="utf-8")
    tables = parse_tables(text)
    errors, warnings = [], []

    # header thực thể: dòng có nhãn "Tên thực thể" ở cột đầu và giá trị ở cột sau
    name_ok = False
    for header, rows in tables:
        for cells, _ in rows:
            if len(cells) >= 2 and norm(cells[0]) == "tên thực thể" and cells[1].strip():
                name_ok = True
    if not name_ok:
        errors.append("thiếu header 'Tên thực thể' có giá trị")

    field_tables = [t for t in tables if "kiểu" in [norm(h) for h in t[0]] and "trường (key)" in [norm(h) for h in t[0]]]
    if not field_tables:
        errors.append("không tìm thấy bảng trường (cần cột 'Trường (key)' + 'Kiểu')")
        return errors, warnings, 0

    total = 0
    for header, rows in field_tables:
        hs = [norm(h) for h in header]
        for col in REQUIRED_COLS:
            if col not in hs:
                errors.append(f"bảng trường thiếu cột bắt buộc: {col}")

        def clean(v: str) -> str:
            v = v.strip()
            # bỏ cặp backtick bao ngoài (markdown inline code) — `ma_kh` → ma_kh
            if len(v) > 1 and v.startswith("`") and v.endswith("`"):
                v = v[1:-1].strip()
            return v

        def get(cells, col):
            if col not in hs:
                return ""
            k = hs.index(col)
            return clean(cells[k]) if k < len(cells) else ""

        seen = {}
        for cells, lineno in rows:
            if not any(c.strip() for c in cells):
                continue
            total += 1
            key = get(cells, "trường (key)")
            label = get(cells, "nhãn ui")
            typ = get(cells, "kiểu")
            length = get(cells, "độ dài / định dạng")
            null = get(cells, "null")
            domain = get(cells, "miền giá trị / fk")
            source = get(cells, "nguồn")
            status = get(cells, "trạng thái")
            where = f"dòng {lineno} [{key or '?'}]"

            if not key:
                errors.append(f"{where} thiếu key")
            elif not re.fullmatch(r"[a-z][a-z0-9_]*", key):
                errors.append(f"{where} key phải snake_case: {key}")
            elif key in seen:
                errors.append(f"{where} trùng key (đã có ở dòng {seen[key]})")
            else:
                seen[key] = lineno

            if not label:
                errors.append(f"{where} thiếu nhãn UI")
            if not typ:
                errors.append(f"{where} thiếu kiểu")
            elif not any(re.match(p, typ) for p in ALLOWED_TYPES):
                errors.append(f"{where} kiểu không hợp lệ: {typ}")
            elif TYPE_NEEDS_LENGTH.match(typ) and not length:
                errors.append(f"{where} {typ} phải có độ dài/định dạng")
            if typ.startswith("enum") and not domain:
                errors.append(f"{where} enum phải ghi miền giá trị")
            if typ.startswith("FK") and "FK" not in domain:
                errors.append(f"{where} FK phải ghi 'FK <entity>.<key>' ở miền giá trị")
            if null not in NULL_VALUES:
                errors.append(f"{where} Null phải là NOT NULL / NULL / ?: '{null}'")
            if not source:
                errors.append(f"{where} thiếu nguồn")
            if not status:
                errors.append(f"{where} thiếu trạng thái")
            elif status.startswith("[?]"):
                if not re.search(r"Q-\d+", status):
                    errors.append(f"{where} trạng thái [?] phải kèm mã Q-xx")
            elif not re.match(r"^(Đủ|Một phần|Mobile-only)", status):
                errors.append(f"{where} trạng thái không hợp lệ: {status}")

    return errors, warnings, total


def audit_mapping(root: Path):
    path = root / "screens-fields.md"
    if not path.exists():
        return [], ["thiếu screens-fields.md (mapping màn ↔ trường)"], 0
    tables = parse_tables(path.read_text(encoding="utf-8"))
    screens = set()
    for header, rows in tables:
        hs = [h.lower() for h in header]
        if "màn" in hs and "trường" in hs:
            idx = hs.index("màn")
            for cells, _ in rows:
                if idx < len(cells) and cells[idx].strip():
                    cell = cells[idx].strip()
                    m = re.match(r"^([A-Z]{1,2}-\d+[a-z]?)", cell)
                    screens.add(m.group(1) if m else cell)
    if not screens:
        return ["screens-fields.md không có bảng 'Màn | Trường' có dữ liệu"], [], 0
    return [], [], len(screens)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("directory", help="projects/<slug>/ux/data-model")
    ap.add_argument("--strict", action="store_true", help="coi cảnh báo là lỗi")
    args = ap.parse_args()

    root = Path(args.directory)
    if not root.is_dir():
        print(f"Không thấy thư mục: {root}")
        return 1

    entity_files = sorted(p for p in root.glob("*.md") if p.name not in ("index.md", "screens-fields.md"))
    all_errors, all_warnings = [], []
    total_fields = 0

    print(f"# Audit data dictionary — {root}\n")
    print("| Thực thể | Trường | Lỗi |")
    print("|---|---|---|")
    for path in entity_files:
        errs, warns, count = audit_entity(path)
        all_errors += [f"{path.name}: {e}" for e in errs]
        all_warnings += [f"{path.name}: {w}" for w in warns]
        total_fields += count
        print(f"| {path.name} | {count} | {len(errs)} |")

    map_errs, map_warns, screens = audit_mapping(root)
    all_errors += map_errs
    all_warnings += map_warns

    print(f"\n- Thực thể: **{len(entity_files)}**")
    print(f"- Trường: **{total_fields}**")
    print(f"- Màn có mapping: **{screens}**")
    print(f"- Lỗi: **{len(all_errors)}** · Cảnh báo: **{len(all_warnings)}**")

    if all_errors:
        print("\n## Lỗi\n")
        for e in all_errors:
            print(f"- {e}")
    if all_warnings:
        print("\n## Cảnh báo\n")
        for w in all_warnings:
            print(f"- {w}")

    failed = bool(all_errors) or (args.strict and bool(all_warnings))
    print("\nKết quả:", "FAIL" if failed else "PASS")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
