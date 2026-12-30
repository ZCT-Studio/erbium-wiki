"""Extract and restore untranslatable blocks for Crowdin sync.

Supported syntaxes (outside fenced code blocks):
1. Wiki fenced block:
   ___
   > [!NT]
   ***
   ...
   ---
   (*** is optional; supports nested fenced blocks)
2. HTML comment block:
   <!-- crowdin:ignore --> ... <!-- /crowdin:ignore -->
   (also accepts <!-- crowdin:ignore:start --> ... <!-- crowdin:ignore:end --> / <!-- crowdin:end -->)
"""

import re

PLACEHOLDER_RE = re.compile(r"<!--\s*ERBIUM_NT_(\d+)\s*-->")
FENCE_CODE_RE = re.compile(r"^[ \t]*(`{3,}|~{3,})")
OPEN_UNDERSCORE_RE = re.compile(r"^[ \t]*_{3,}[ \t]*$")
CLOSE_DASH_RE = re.compile(r"^[ \t]*-{3,}[ \t]*$")
SEP_STAR_RE = re.compile(r"^[ \t]*\*{3,}[ \t]*$")
FENCED_LABEL_RE = re.compile(r"^[ \t]*>[ \t]*\[!(NT|SVG|THEME_LIGHT|THEME_DARK|LANGUAGE_[a-zA-Z0-9_-]+)\][ \t]*$", re.I)
COMMENT_OPEN_RE = re.compile(r"<!--\s*crowdin:ignore(?::start)?\s*-->", re.I)
COMMENT_CLOSE_RE = re.compile(r"<!--\s*(?:/crowdin:ignore|crowdin:ignore:end|crowdin:end)\s*-->", re.I)


def _split_lines_keep(text):
    return text.splitlines(keepends=True)


def _eol(line):
    if line.endswith("\r\n"):
        return "\r\n"
    if line.endswith("\n"):
        return "\n"
    return ""


def _next_nonblank(lines, idx):
    j = idx
    while j < len(lines) and lines[j].strip() == "":
        j += 1
    return j


def _find_fenced_nt_end(lines, start_idx):
    """Given lines[start_idx] == ___ and next non-blank == > [!NT], return closing line index or -1."""
    label_idx = _next_nonblank(lines, start_idx + 1)
    if label_idx >= len(lines):
        return -1
    m = FENCED_LABEL_RE.match(lines[label_idx])
    if not m or m.group(1).upper() != "NT":
        return -1

    j = label_idx + 1
    if j < len(lines) and lines[j].strip() == "":
        peek = _next_nonblank(lines, j)
        if peek < len(lines) and SEP_STAR_RE.match(lines[peek]):
            j = peek + 1
    elif j < len(lines) and SEP_STAR_RE.match(lines[j]):
        j += 1

    nest = 1
    code_fence = None
    while j < len(lines):
        line = lines[j]
        fm = FENCE_CODE_RE.match(line)
        if fm:
            marker = fm.group(1)
            if code_fence is None:
                code_fence = marker
            elif line.lstrip().startswith(code_fence[0] * len(code_fence)) and line.strip().strip(code_fence[0]) == "":
                code_fence = None
            j += 1
            continue
        if code_fence is not None:
            j += 1
            continue

        if OPEN_UNDERSCORE_RE.match(line):
            nxt = _next_nonblank(lines, j + 1)
            if nxt < len(lines) and FENCED_LABEL_RE.match(lines[nxt]):
                nest += 1
                j = nxt + 1
                continue
        if CLOSE_DASH_RE.match(line):
            nest -= 1
            if nest == 0:
                return j
        j += 1
    return -1


def extract_nt_blocks(text):
    """Return (masked_text, blocks) with NT and crowdin:ignore blocks replaced by <!-- ERBIUM_NT_i -->."""
    lines = _split_lines_keep(text)
    out = []
    blocks = []
    code_fence = None
    i = 0

    while i < len(lines):
        line = lines[i]
        fm = FENCE_CODE_RE.match(line)
        if fm:
            marker = fm.group(1)
            if code_fence is None:
                code_fence = marker
            elif line.lstrip().startswith(code_fence[0] * len(code_fence)) and line.strip().strip(code_fence[0]) == "":
                code_fence = None
            out.append(line)
            i += 1
            continue

        if code_fence is not None:
            out.append(line)
            i += 1
            continue

        # 1. Fenced ___ / > [!NT] / [***] / ... / ---
        if OPEN_UNDERSCORE_RE.match(line):
            end_idx = _find_fenced_nt_end(lines, i)
            if end_idx != -1:
                raw_block = "".join(lines[i : end_idx + 1])
                trailing = _eol(raw_block)
                blocks.append(raw_block[:-len(trailing)] if trailing else raw_block)
                out.append(f"<!-- ERBIUM_NT_{len(blocks) - 1} -->{trailing}")
                i = end_idx + 1
                continue

        # 2. Inline or multi-line <!-- crowdin:ignore --> ... <!-- /crowdin:ignore -->
        cm = COMMENT_OPEN_RE.search(line)
        if cm:
            # Handle same-line open & close (possibly multiple per line)
            cursor = 0
            buf = []
            handled_multiline = False
            while True:
                om = COMMENT_OPEN_RE.search(line, cursor)
                if not om:
                    buf.append(line[cursor:])
                    break
                clm = COMMENT_CLOSE_RE.search(line, om.end())
                if clm:
                    buf.append(line[cursor : om.start()])
                    raw_block = line[om.start() : clm.end()]
                    blocks.append(raw_block)
                    buf.append(f"<!-- ERBIUM_NT_{len(blocks) - 1} -->")
                    cursor = clm.end()
                    continue
                # Multi-line comment ignore block starting on this line
                prefix = line[cursor : om.start()]
                raw_parts = [line[om.start() :]]
                j = i + 1
                found_close = -1
                close_end = 0
                while j < len(lines):
                    clm2 = COMMENT_CLOSE_RE.search(lines[j])
                    if clm2:
                        raw_parts.append(lines[j][: clm2.end()])
                        found_close = j
                        close_end = clm2.end()
                        break
                    raw_parts.append(lines[j])
                    j += 1
                if found_close == -1:
                    buf.append(line[cursor:])
                    break
                blocks.append("".join(raw_parts))
                out.append("".join(buf) + prefix + f"<!-- ERBIUM_NT_{len(blocks) - 1} -->" + lines[found_close][close_end:])
                i = found_close + 1
                handled_multiline = True
                break
            if handled_multiline:
                continue
            out.append("".join(buf))
            i += 1
            continue

        out.append(line)
        i += 1

    return "".join(out), blocks


def restore_nt_blocks(translated_text, source_blocks):
    """Replace <!-- ERBIUM_NT_i --> placeholders with verbatim blocks from source_blocks.

    Returns (restored_text, missing_indices).
    """
    present = {int(m.group(1)) for m in PLACEHOLDER_RE.finditer(translated_text)}

    def _replace(match):
        idx = int(match.group(1))
        if 0 <= idx < len(source_blocks):
            return source_blocks[idx]
        return match.group(0)

    restored = PLACEHOLDER_RE.sub(_replace, translated_text)
    missing = [i for i in range(len(source_blocks)) if i not in present]
    return restored, missing
