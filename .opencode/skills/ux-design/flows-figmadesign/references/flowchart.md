# Flowchart grammar & layout knobs

What the parser actually understands, plus how to steer the layout so you do not
have to fix the diagram by hand afterwards.

## 1. Header

```mermaid
flowchart LR      %% LR | RL | TB | TD | BT
graph TB          %% same thing
stateDiagram-v2   %% transitions are parsed as edges
```

`--dir` on the CLI overrides the header (useful when you want the Mermaid to stay
TB but the Figma board to be wide).

## 2. Nodes

```mermaid
a[Process]           %% rect          240 x 56, r10
b(Rounded)           %% round         same box
c([Terminal])        %% stadium        same box
d[[Subroutine]]      %% subroutine     same box
e[(Datastore)]       %% cylinder       same box
f{Decision?}         %% decision       wider + h84, r42, amber tint, "◆ " prefix
g((Circle))          %% circle         same box
```

Labels may be quoted; `<br/>` becomes a newline (use sparingly, node heights are
fixed).

### Code/title convention

`"PK / 01|Sign in with Passkey"` renders as two text layers: small navy code line
(`Label/Label Bold 2`) above the title (`Label/Label Medium 2`). This is how
screen-flow diagrams stay readable — the code matches the artboard layer name.

## 3. Edges

```mermaid
a --> b                 %% solid
a --- b                 %% solid, no arrowhead semantics
a -.-> b                %% dashed
a ==> b                 %% bold
a --x b                 %% ignored style, treated solid
a -->|label| b          %% label
a -- label --> b        %% same
a & b --> c             %% fan-out (both edges drawn)
```

Edge labels render as `Label/Label Medium 2` text placed on the longest segment,
offset above (horizontal runs) or to the right (vertical runs).

## 4. Subgraphs

```mermaid
subgraph lane [Flow 2 — Create]
  c --> d
end
```

Members get a dashed frame behind them plus a title at the frame's top-left. Keep
subgraph members contiguous in rank, otherwise frames overlap.

## 5. Layout algorithm (what decides x/y)

1. rank = **BFS depth** from nodes with in-degree 0 (first node if the graph is
   fully cyclic). Longest-path layering is deliberately not used: it explodes on
   back edges.
2. One column per rank (LR) / row per rank (TB); nodes stacked in first-seen order,
   column centred vertically.
3. Node width from label length: `clamp(160, 40 + 7.2*chars, 320)`; decision boxes
   start at 200 and are centred.
4. Forward edge: `R→L` (LR) or `B→T` (TB), elbow at the mid-gap.
5. Same-rank edge: exits `R`, swings `+36px` right, re-enters `R`.
6. Back edge (dst rank ≤ src rank): exits `B`, drops to a lane
   `boardHeight + 40 + 28*i`, runs horizontally, climbs into `B` of the target.
   The board height grows to fit the lanes.

## 6. Knobs (style json)

```json
{
  "nodeW": 240, "nodeH": 56, "decisionW": 200, "decisionH": 84,
  "gapX": 64, "gapY": 40, "padX": 40, "padY": 96,
  "styles": { "code": "...", "title": "...", "edge": "...", "group": "...", "heading": "..." },
  "colors": { "accent": "#003A8C", "card": "#FFFFFF", "border": "#D5D7DB", "edge": "#8CA0B3" }
}
```

Every one of them is optional; `style.example.json` ships a CGSI-flavoured set.

## 7. Writing Mermaid that renders well

* One idea per node. "Do X and Y" → two nodes.
* Put decisions late: `◆` early creates a wide fan of columns.
* Prefer ≤ 3 branches per decision; deeper nesting reads better as a second board.
* Long labels wrap badly inside fixed-height boxes — keep titles ≤ 28 chars and
  push detail into edge labels or a legend node.
* Terminal states (`Home`, `Done`, `Out of scope`) should be explicit stadiums, so
  readers can see where the flow stops.
* Node ids are stable handles: use `pk01`, `settings`, `maxReached` — not `A`, `B`,
  so a later diff of the Mermaid is readable.
