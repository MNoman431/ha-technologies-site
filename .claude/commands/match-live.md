---
description: Run the build → verify → rebuild loop (ha-builder + ha-fidelity-checker) until the local site matches hatechnologies.net
argument-hint: "[section or area, default: whole homepage] [max rounds, default 3]"
---

Run the two-agent fidelity loop for: **$ARGUMENTS** (if empty: the whole homepage, 3 rounds max).

1. **Build** — launch the `ha-builder` agent with the scope above. If a previous checker report exists, include it verbatim as the work list.
2. **Verify** — launch the `ha-fidelity-checker` agent on the same scope. It compares http://localhost:5173 against https://hatechnologies.net/ and returns `VERDICT: PASS` or `FAIL` with a numbered fix list.
3. **Loop** — on `FAIL`, launch `ha-builder` again giving it the checker's issue list verbatim (and nothing else to change), then run `ha-fidelity-checker` again. Repeat until `PASS` or the max rounds are used.
4. **Report** to the user: rounds taken, final verdict, what changed each round, and any remaining differences (with the checker's evidence). Never report a match the checker did not pass. If the live site was unreachable for capture, say so instead of passing.

Run the agents one at a time (each depends on the other's output). Do not edit the code yourself in this loop — the builder edits, the checker judges.
