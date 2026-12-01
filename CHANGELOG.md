# Changelog

Newest first. Changes you can see in the editor come with a screenshot; the images live in
[`docs/changelog/`](docs/changelog/).

## 2026-12-01

### Dashed and dotted arrows

Arrows can now be solid, dashed or dotted. Select one or more and pick the line on the floating bar;
the button for the current style is highlighted. The agent sees the style in the Mermaid (dashed is
`-.->`, dotted is `-.->` with the class `dotted`) and can set it too. The Visio export keeps it as a
dash or dot line pattern. Changes show in Activity and in Revisions, and Undo takes them back. State
diagrams keep transitions solid, because a dashed line already means "possible from every state" there.

![A solid, a dashed and a dotted arrow, with the solid/dashed/dotted buttons on the floating bar](docs/changelog/line-styles.png)

## 2026-11-30

### Crossing arrows hop over each other

Where two arrows cross, one of them now jumps over the other with a small half-circle, so it is clear
which line goes where. The more horizontal arrow hops, as in Visio; crossings close together share
one wider hop, and there are none right by the boxes. The hops follow the arrows live while you drag.
They are drawing only: the arrow keeps its curve on both sides of the hop, and the Visio export and
what the agent sees are unchanged.

![The arrow from Check to Build hopping over the arrow from Start to Plan](docs/changelog/line-jumps.png)

### The compare button stays in view in a long revision list

In the **Revisions** tab only the list scrolls now: the tabs, the short explanation and the
**Compare rX → rY** bar stay at the top. Pick two old revisions far down the list and the button to
compare them is right there, without scrolling back up.

![Revisions r1 and r5 picked at the bottom of a long list, with the Compare r1 → r5 bar still at the top](docs/changelog/revisions-compare-bar.png)

### New sessions open as the last tab

Session tabs are in the order the sessions were created instead of A–Z, so a new session, whether
you or the agent made it or it was imported, is always the rightmost tab. Editing a session never
moves its tab.

Drag a tab left or right to put it where you want it, as in a web browser; the strip scrolls when you
drag past its end. The order is shared with other browsers and kept across restarts, and new
sessions still open after all the others. Right-click a tab → **Order tabs by creation** to go back.

![The "mike" tab being dragged between "default" and "alpha"](docs/changelog/drag-tabs.png)

## 2026-11-29

### Bend arrows by dragging them

Select an arrow and drag its middle to change its shape: grab the square knob, the line itself, or
the arrow's label. The arrow leaves and enters its boxes as before and runs through the point you
let go, and it keeps that bend (relative to its ends) when the boxes move. Each bend is one undo
step; double-click the knob or press **⤳** on the floating bar to go back to the automatic curve.
**Tidy** and switching direction straighten bent arrows along with their ends. Bends are shared with
other browsers and saved with the session, like positions; the agent's Mermaid is unchanged.

![A labelled arrow bent out to the left by dragging its label](docs/changelog/bend-arrows.png)

## 2026-11-28

### Connect mode keeps the box where you drop it

After bumping, the dragged box no longer jumps back to where the drag started: it stays where you
let go, or moves just clear when let go on top of another box. The arrow's ends keep the sides
that touched while those still face each other, otherwise they turn automatic. One undo takes back
the move and the last bump together.

### Connect on a light touch

In connect mode, boxes connect as soon as their edges touch and overlap by about 4px. Before, the
pointer itself had to be inside the other box, so a box held by its middle had to cover half of the
other one first. A box stays "touching" until the two come fully apart, so wobbling at the edge does
not turn the arrow again; pull it clear and touch again to turn it.

## 2026-11-27

### Shorter prompt for the agent

**Copy prompt for agent** now copies one short line: *"Review marks #1, #2 needing your reply on the
visual canvas (session "default")."* (or *"Review my changes on …"* when no mark is waiting). The
"revise the diagram, reply in each thread, no code changes yet" part is gone. The session name is
now always included, also for the default session, so the agent never guesses which canvas is meant.

### Mermaid size and token estimate

"What the agent sees" has an **ⓘ Size** button next to Copy. It opens a small window with a rough
token count for the Mermaid, its characters, size in bytes, lines and share of a 200k context. The
count is estimated without a tokenizer (about ±25%). Esc or a click elsewhere closes it.

### Arrows turn to every side

Moving a box round a connected one now moves the arrow to all four sides: above, right, below and
left. Before, a box moved above the one it leads to still left from its bottom and came round into
the other's top, so the arrow never used the bottom side of the box it pointed at. Boxes in a column
join top and bottom, boxes in a row join left and right; diagonal places lean to the diagram's flow.

### Clear canvas starts over completely

**Clear canvas** used to empty the diagram but keep the revision list growing (a default canvas
could show 210 revisions after a clear). Now it starts the session over as if new: the revisions,
undo history and their saved files go, and revision, mark and node numbers start again at r0, #1
and n1. The view goes back to 100% zoom, so the first new step isn't drawn tiny at the old zoom.
Open tabs and agents notice the new start (the session gets a new id) and reload.

### "+ Next" picks the kind of box

The floating bar of a selected box has a ▾ next to **+ Next**: a menu of every box it can add,
connected after the selected one — Step, Decision, Start, End and Data store (in state diagrams:
State, Choice and End). **+ Next** itself and `Tab` still add a step.

### Connect mode: the arrow starts where the boxes touched

Bumping a step into another now draws the new arrow between the two sides that touched first, at the
middle of where they touched: come in from the right and the arrow joins the dragged step's left side
to the other's right side; come up from below and it runs from top to bottom. The ends stay where they
were set (drag them or double-click them to change), and one undo takes back the arrow with its ends.

### New boxes never land on other boxes

A step, decision or start/end added with `N`, `D`, `T`, the toolbar, a double-click, or by dropping a
handle on the canvas goes to the nearest free place when the wanted spot is taken. It never lands on
top of another box (or touching one), where connect mode would join the two as soon as you moved it.
In connect mode, a drag that starts with a box under the pointer no longer counts that box as a bump:
only coming over a box during the drag connects.

### Arrows that sit where you expect

A pass over connecting and arrow handling by hand:

- Steps side by side in a row are joined side to side with a straight arrow, not bottom to top with a
  loop. Arrows sharing a side spread out in the order of the steps they lead to, so they don't cross.
- Arrows turn to the facing sides live while you drag a step, not only after you drop it.
- The blue end you drag sits exactly under the pointer (it used to drift away from it, further the
  further it was from the canvas corner). Dropping an end just outside its box puts it on the nearest
  side, and a flat box's left or right side counts as nearest when you drop beside it.
- Connection handles show only on hover; they no longer clutter every box, the step being dragged or
  connect mode. The floating bar hides while you drag a step.
- Connect mode tells you what each bump did ("Connected Customer → Payment", then "Customer ↔ Payment"
  and so on), and the new arrow is drawn correctly once the dragged step is back in its place.
- Reversing an arrow between steps in a row keeps automatic ends, so it still follows when they move.
- **Tidy** and switching Top-down / Left-right put hand-placed and reversed ends back to automatic, so
  no leftover loops; one undo brings them back. The activity list says "turned edge e4 to done →
  ship" for a direction change.

### Zoom with the mouse alone

Hold the left mouse button and turn the wheel to zoom in and out around the pointer; the wheel on its
own still pans, and Ctrl+wheel still zooms. It works on empty canvas and while dragging a step, so
you can zoom out mid-drag to carry a step further.

### Arrow direction in one click, and connect mode

Alt-click (Option-click on a Mac) an arrow, or select it and press `R` or click ⇄ on the floating
bar. Each one goes one step:
reversed → arrowheads at both ends → back as it was. Two-way arrows are Mermaid `<-->`
(`app e8@<--> cache`), which agents can now read and write too (`both` on `add_edge` and
`update_edge`). State diagrams only reverse, since a transition goes one way. Changing the direction
never redraws the arrow: its ends swap attachment points, so a straight arrow stays straight instead
of turning into a loop, and undo restores the ends together with the direction.

**Connect mode** (`C`, or **⤳ Connect** in the toolbar) connects steps without aiming for a handle.
Drag a step and bump it into another: the target is outlined and the arrow is drawn at once, from the
dragged step to the target. Without letting go, move out and back over it again: each further bump
turns that arrow one step through reversed → both ends → as it was. Bumping another step connects that
one too. On release the dragged step goes back to where it was and the arrow last touched is selected.
A drag that bumps nothing simply moves the step. A banner shows while the
mode is on, and `C` or `Esc` leaves it. Visio export draws both arrowheads.

![Connect mode on, with its banner; Order service and Payment joined by a two-way arrow, Payment to Ledger one way](docs/changelog/two-way-arrow-connect-mode.png)

### Run the canvas in Docker

`docker compose -f docker/compose.yaml up -d --build` builds and starts the canvas server in a
container. The editor and MCP are on `http://localhost:4317/`, published on this machine only.
Sessions stay outside the container, in the repo's `.canvas-sessions` folder. The new `CANVAS_HOST`
setting sets the address the server listens on (default `127.0.0.1`), and the Host-header check now
applies on every address. See *Run → In Docker* in the README.

## 2026-11-26

### State diagrams (POC)

A third session type, **State**, draws the lifecycle of a business object. States, transitions,
choice points and the start and end dots (`[*]`) use the flowchart's editing, marks, proposal colours,
undo, revisions and layout. The agent sends Mermaid `stateDiagram-v2`. **Instances** (e.g. *Order
#1042*) appear as chips on the state they are in, and their fields show on hover. See
[plan 006](plans/006_state_diagram_poc.md).

A **States** legend in the top-left corner lists every state the object can be in — its enum values.
They appear in lifecycle order, following the transitions from the start through choice points. Each
row shows:
- the value, when it differs from the label (*Payment failed* `Failed`);
- *start* and *end* tags for states entered from the start or leading to the end, directly or through
  a choice;
- *unreachable* for states no path from the start reaches (listed last), and *dead end* for a state
  you can never leave that isn't the end;
- how many instances are in that state.

The legend also warns about a choice with no way out. Clicking a row selects that state, and the ▾
toggle collapses the legend (this browser remembers the choice). When the view is fitted, the diagram
is placed to the right of the legends instead of under them.

![Order lifecycle: Order #1042 in Draft, #1043 in Payment failed with its fields open, #1041 in Shipped; the States legend lists Draft (start), Submitted, Paid, Payment failed (Failed), Shipped (end) and Cancelled (end) with their instance counts](docs/changelog/state-diagram-instances.png)

When the agent moves an instance, the transitions it took light up, and Activity says where it went.
Comparing two revisions lists instances that moved too (*Order #1 (Draft → Submitted)*).

![The agent moved Order #1042 from Draft to Submitted, then through the choice to Paid; the path is highlighted and listed in Activity](docs/changelog/state-diagram-instance-move.png)

State diagrams are meant as a **business-level overview** of how the status of one thing behaves,
not as a map of every code path:
- **✱ Any state** (`A`): things possible from every state, such as cancel or delete, are drawn once, as
  a dashed transition from a single "Any state" marker. They don't need an arrow from each state, and
  the legend lists them under *From any state*.
- **Values like an enum:** a state's id is its value. When you name a state you drew, its value
  follows the name (*In progress* → `InProgress`) instead of staying `n2`. A name that is a Mermaid
  keyword gets a suffix (*End* → `EndState`). Agents rename values with `update_node {newId}`, and
  transitions, marks and instances follow.
- **Left to right:** state diagrams run left to right, like a timeline. That applies to new State
  sessions, to an empty canvas switched to State, and to agent Mermaid without a `direction` line.
  `direction TB` or the toolbar's direction button still switch to top-down.
- The agent's guide asks for business words ("customer pays", not function names), about 3–10
  states, one state per enum value, and side flags (e.g. *orphaned*) as fields rather than extra states.

![How a mark behaves, at business level: deletion drawn once from Any state and listed in the legend, enum values next to the names, both states after the author choice tagged start, orphaned shown as a field of #2](docs/changelog/state-diagram-any-state.png)

**Save as Visio** draws state diagrams as they look on the canvas:
- States have rounded corners.
- The start and end are a filled dot and a ringed dot, with no text.
- A choice is a diamond with its id written under it.
- Transitions from *Any state* are dashed.
- Instances are purple chips under their state, and occupied states have the purple outline.
- The States legend is a box to the left of the diagram, with the same tags, *From any state* list and
  choice warnings as on the canvas.

Each state carries its enum value and instance count as Visio **Shape Data**. Each instance carries
its id, state and fields the same way, so the data is still there in Visio, Lucidchart or draw.io.

### Fixed: Visio note position on curved lines

The note for a mark on a curved transition now sits halfway along the drawn line, where its chip is on
the canvas. It used to sit halfway between the line's ends, which for a looping edge is in the middle
of the diagram.

## 2026-11-25

### A new mark opens in the Current tab

Adding a mark (M, or a chip on the selection bar) while the **Revisions** tab is open switches the side
panel to **Current**, with the new mark highlighted and its note ready to type in.

![Mark #4 just added on Ship: the side panel is back on Current with the new mark's note filled in](docs/changelog/mark-from-revisions-tab.png)

## 2026-11-20

### Session tabs stay on one line and scroll sideways

The tab strip no longer shows a scrollbar or scrolls vertically. The mouse wheel scrolls the tabs
left and right. When there are more tabs than fit, ‹ › buttons appear where the visible tabs end, just
before **+ New session**. Each click brings exactly one more tab fully into view, and the buttons are
disabled at either end.

![Session tabs scrolled to the middle, with the ‹ › buttons before + New session](docs/changelog/session-tab-scroll.png)

## 2026-11-19

### Compare two revisions

Ctrl+click two revisions in the **Revisions** tab and press **Compare**. The canvas shows the newer
revision read-only:

- added elements are green;
- changed elements are highlighted;
- removed elements are red and drawn back where they were.

The side panel lists every change and changed mark. You can also turn on layout moves and open a
Mermaid text diff.

![Comparing r2 and r5: Backorder removed in red, Cancel order and Notify customer added in green, the change list and the Mermaid text diff in the side panel](docs/changelog/compare-revisions-diff.png)

### Revision history

Every change is a revision, kept in the session folder as one JSON file per revision. Sessions saved
before this still load and are moved over. The **Revisions** tab lists the revisions with a graph of
which revision each one was made from. Open any revision to look at it; edit it and that becomes the
latest revision. Undo works per revision for the last 15 steps, and the ▾ next to Undo lists them so
you can undo several at once.

![The Revisions tab: r0 to r5 on a graph, each with who made it, when and what changed](docs/changelog/revisions.png)

### Decision mark

A new mark kind, ◆ **Decision**, records a choice you made. It is a one-click chip on the selection
bar. The agent treats it as settled and follows it.

![A Decision mark on the Cancel order step, on the canvas and in the side panel](docs/changelog/decision-mark.png)

### Copy session name from the tab

Each session tab has a ⧉ button that copies the session name, so you can paste it into the agent
prompt. It shows on the open tab and on hover.

![The open session tab with its copy button](docs/changelog/session-tab-copy.png)

## 2026-11-18

### Save as Visio (.vsdx)

Right-click a session tab for **Save as Visio**, with curved or straight lines. The file imports into
Miro, Lucidchart and draw.io as editable shapes. Nodes stay where they are on the canvas, connectors
are glued to them, and marks come along as outlines with their threads in the notes.

![The session tab menu with Save as Visio, curved lines and straight lines](docs/changelog/visio-menu.png)
