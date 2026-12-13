"""Build the Space Race Google Sheet template (an .xlsx you import into Google Sheets).

usage: python build_template.py [output.xlsx] [--teams N] [--tiles tiles.csv]

  --teams N         teams named when the sheet is made (default 4, up to TEAM_SLOTS). The race uses every
                    team named on the Teams tab, so add or remove one there before the event starts.
  --tiles tiles.csv the tile list for the Bounties tab, with the columns Task, Category, Details, Points,
                    Limit, Icon. Defaults to tiles.csv next to this script.

Tabs
  Read me      how to run the event                                   PRIVATE
  Teams        team names, captains, crews, points so far             PUBLISH
  Bounties     the tiles, their points, and each team's claims        PUBLISH
  Flight Log   approved tiles with the time, team and player          PUBLISH
  Submissions  everything players send with /submit (Sharkbot)       PRIVATE

The Bounties tab keeps the layout the LoanSharks Submissions bot (Sharkbot) reads: Task in A, Points in D,
Limit in E and one column per team from G, headed by the team's name.
"""
import argparse
import csv
import os
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

HERE = os.path.dirname(os.path.abspath(__file__))
args = argparse.ArgumentParser(description="Build the Space Race Google Sheet template.")
args.add_argument("out", nargs="?", default=os.path.join(HERE, "space-race-sheet-template.xlsx"))
args.add_argument("--teams", type=int, default=4, help="teams named when the sheet is made")
args.add_argument("--tiles", default=os.path.join(HERE, "tiles.csv"), help="CSV tile list")
args = args.parse_args()

TEAM_SLOTS = 8          # most teams the sheet can hold
NAMED = max(1, min(args.teams, TEAM_SLOTS))
TILE_ROWS = 200         # tiles the Bounties tab has room for
LOG_ROWS = 1000         # submissions the Flight Log mirrors
FIRST, LAST = 2, TILE_ROWS + 1
BOT_COLUMNS = ["ID", "Submitted", "Player", "Discord ID", "Team", "Bounty", "Note", "Status",
               "Reviewer", "Reviewed", "Reason", "Review message", "Receipt"]

with open(args.tiles, newline="", encoding="utf-8-sig") as f:
    TILES = [(r["Task"].strip(), r["Category"].strip(), r["Details"].strip(), int(r["Points"]), int(r["Limit"] or 1), r["Icon"].strip())
             for r in csv.DictReader(f) if r.get("Task", "").strip()]
TOTAL = sum(t[3] * t[4] for t in TILES)

NAVY, MOON, GOLD = "14213D", "EFE9D6", "C8A03C"
head_font = Font(bold=True, color="FFFFFF")
head_fill = PatternFill("solid", fgColor=NAVY)
note_fill = PatternFill("solid", fgColor=MOON)
calc_fill = PatternFill("solid", fgColor="E6E9F2")
thin = Side(style="thin", color="8899AA")
box = Border(left=thin, right=thin, top=thin, bottom=thin)
wrap = Alignment(wrap_text=True, vertical="top")
PUBLISH, PRIVATE = "2E8B57", "B03030"


def header(ws, row, labels):
    for c, label in enumerate(labels, 1):
        cell = ws.cell(row, c, label)
        cell.font, cell.fill, cell.border = head_font, head_fill, box
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)


def widths(ws, values):
    for col, w in values.items():
        ws.column_dimensions[col].width = w


def team_col(i):
    """Column letter of team slot i (1-based) on the Bounties tab: G, H, I..."""
    return get_column_letter(6 + i)


wb = Workbook()

# ---------------------------------------------------------------- Read me
ws = wb.active
ws.title = "Read me"
ws.sheet_properties.tabColor = PRIVATE
readme = [
    ("LoanSharks Space Race: event host guide", "title"),
    ("This tab stays private. Green tabs are published to the site; red tabs never are.", ""),
    ("", ""),
    ("HOW THE RACE WORKS", "head"),
    ("Every tile on the Bounties tab is worth points. The first half of the board's points builds each team's rocket (engine, fuel tank, hull, fins, nose cone),", ""),
    ("the second half fills its fuel tank, and a team launches when every tile is done. The first team to launch wins.", ""),
    ("", ""),
    ("1. TEAMS", "head"),
    ("Teams tab: type each team's name, its captain and its crew (comma-separated). Points and tiles done fill in by themselves.", ""),
    (f"The race uses every team named on the Teams tab, up to {TEAM_SLOTS}. A team's name also heads its column on the Bounties tab.", ""),
    ("If you use Sharkbot, each team's Discord role must have exactly the same name as the team.", ""),
    ("", ""),
    ("2. TILES (BOUNTIES TAB)", "head"),
    ("One row per tile. Task: the name on the site.  Category: Raids, Bosses...  Details: what counts.", ""),
    ("   Points: what the tile is worth.  Limit: how many times a team must do it (1 for every normal tile).", ""),
    ("   Icon: the OSRS Wiki image name without .png (for example Twisted bow). A full image URL also works.", ""),
    ("Keep the columns where they are: Sharkbot reads Task in A, Points in D, Limit in E and the teams from G.", ""),
    ("TOTAL", "total"),
    ("", ""),
    ("3. MARKING TILES DONE", "head"),
    ("With Sharkbot: players /submit in Discord, a host clicks Approve, and the bot puts a 1 in the team's column and logs it. Nothing to type.", ""),
    ("By hand: type 1 in the team's column on the Bounties tab. To show it on the Flight Log too, add a row to the Submissions tab", ""),
    ("   with the Team, the tile in Bounty, Status Approved and the time in Reviewed (yyyy-mm-dd hh:mm).", ""),
    ("The Flight Log orders tiles by the Reviewed time, and the first team whose last tile is approved launches first.", ""),
    ("", ""),
    ("4. PUBLISH THE THREE GREEN TABS", "head"),
    ("File > Share > Publish to web. Pick the Teams tab and Web page, click Publish and copy the link. Do the same for Bounties and Flight Log.", ""),
    ("Paste the three links into js/config.js on the site (sheets: teams, bounties, log). Never publish the Entire document.", ""),
    ("", ""),
    ("5. SHARKBOT (OPTIONAL)", "head"),
    ("Extensions > Apps Script. Paste sheet-template/bot-endpoint.gs from the site's repo into the first file, then add a second file named bot", ""),
    ("   with sheet/bot.gs from the LoanSharks-Discord-Bot repo. Then follow 'Each new event' in that repo's README:", ""),
    ("   BOT_SECRET in Script properties, Deploy as a Web app (Execute as Me, Anyone), and set BOUNTIES_CSV and SHEET_URL in Cloudflare.", ""),
    ("The Submissions tab holds Discord IDs: keep it private.", "warn"),
]
for r, (text, style) in enumerate(readme, 1):
    cell = ws.cell(r, 1, text)
    if style == "title":
        cell.font = Font(bold=True, size=16, color=NAVY)
    elif style == "head":
        cell.font = Font(bold=True, color="FFFFFF")
        cell.fill = head_fill
    elif style == "warn":
        cell.font = Font(bold=True, color="FFFFFF")
        cell.fill = PatternFill("solid", fgColor=PRIVATE)
    elif style == "total":
        cell.value = "Points on the board (every tile to its limit):"
        cell.font = Font(bold=True)
        total = ws.cell(r, 2, f"=SUMPRODUCT(Bounties!D{FIRST}:D{LAST},Bounties!E{FIRST}:E{LAST})")
        total.font, total.fill = Font(bold=True), calc_fill
widths(ws, {"A": 150, "B": 12})

# ---------------------------------------------------------------- Teams
ws = wb.create_sheet("Teams")
ws.sheet_properties.tabColor = PUBLISH
header(ws, 1, ["Team", "Captain", "Crew", "Points", "Tiles done", "Stage"])
for i in range(1, TEAM_SLOTS + 1):
    r = i + 1
    L = team_col(i)
    if i <= NAMED:
        ws.cell(r, 1, f"Team {i}")
    claims, limit, pts = f"Bounties!{L}{FIRST}:{L}{LAST}", f"Bounties!$E${FIRST}:$E${LAST}", f"Bounties!$D${FIRST}:$D${LAST}"
    # Points: each tile's points times its claims, never more than its limit.
    ws.cell(r, 4, f'=IF(A{r}="","",SUMPRODUCT({pts},({claims}<{limit})*{claims}+({claims}>={limit})*{limit}))')
    ws.cell(r, 5, f'=IF(A{r}="","",SUMPRODUCT((Bounties!$A${FIRST}:$A${LAST}<>"")*({claims}>={limit})))')
    total = "'Read me'!$B$18"
    ws.cell(r, 6, f'=IF(A{r}="","",IF(D{r}>={total},"Launched",IF(D{r}>={total}/2,"Fuelling","Building")))')
    for c in range(1, 7):
        ws.cell(r, c).border = box
        if c >= 4:
            ws.cell(r, c).fill = calc_fill
    ws.cell(r, 3).alignment = wrap
widths(ws, {"A": 24, "B": 20, "C": 60, "D": 10, "E": 11, "F": 12})
ws.freeze_panes = "A2"

# ---------------------------------------------------------------- Bounties
ws = wb.create_sheet("Bounties")
ws.sheet_properties.tabColor = PUBLISH
header(ws, 1, ["Task", "Category", "Details", "Points", "Limit", "Icon"])
for i in range(1, TEAM_SLOTS + 1):
    cell = ws.cell(1, 6 + i, f'=IF(Teams!A{i + 1}="","",Teams!A{i + 1})')
    cell.font, cell.fill, cell.border = head_font, head_fill, box
    cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
for k, tile in enumerate(TILES):
    r = FIRST + k
    for c, v in enumerate(tile, 1):
        ws.cell(r, c, v)
    for i in range(1, TEAM_SLOTS + 1):
        ws.cell(r, 6 + i, 0)
for r in range(FIRST, FIRST + len(TILES)):
    ws.cell(r, 3).alignment = wrap
    for c in range(1, 7 + TEAM_SLOTS):
        ws.cell(r, c).border = box
claims_ok = DataValidation(type="whole", operator="greaterThanOrEqual", formula1="0", allow_blank=True,
                           error="A claim count is a whole number: 0 not done yet, 1 done.", errorTitle="Claims")
ws.add_data_validation(claims_ok)
claims_ok.add(f"G{FIRST}:{team_col(TEAM_SLOTS)}{LAST}")
widths(ws, {"A": 22, "B": 12, "C": 60, "D": 8, "E": 7, "F": 26, **{team_col(i): 14 for i in range(1, TEAM_SLOTS + 1)}})
ws.freeze_panes = "B2"

# ---------------------------------------------------------------- Flight Log
# Mirrors the Submissions tab row for row, showing only approved tiles (no Discord IDs). The site sorts by time.
ws = wb.create_sheet("Flight Log")
ws.sheet_properties.tabColor = PUBLISH
header(ws, 1, ["Time", "Team", "Tile", "Player"])
for k in range(LOG_ROWS):
    r, s = k + 2, k + 2
    ok = f'Submissions!H{s}="Approved"'
    ws.cell(r, 1, f'=IF({ok},IF(Submissions!J{s}="","",TEXT(Submissions!J{s},"yyyy-mm-dd hh:mm")),"")')
    ws.cell(r, 2, f'=IF({ok},Submissions!E{s},"")')
    ws.cell(r, 3, f'=IF({ok},Submissions!F{s},"")')
    ws.cell(r, 4, f'=IF({ok},Submissions!C{s},"")')
widths(ws, {"A": 18, "B": 22, "C": 26, "D": 22})
ws.freeze_panes = "A2"

# ---------------------------------------------------------------- Submissions
ws = wb.create_sheet("Submissions")
ws.sheet_properties.tabColor = PRIVATE
header(ws, 1, BOT_COLUMNS)
widths(ws, {"A": 22, "B": 17, "C": 18, "D": 20, "E": 18, "F": 22, "G": 28, "H": 11, "I": 16, "J": 17, "K": 24, "L": 22, "M": 22})
ws.freeze_panes = "A2"
status = DataValidation(type="list", formula1='"Pending,Approved,Rejected"', allow_blank=True)
ws.add_data_validation(status)
status.add(f"H2:H{LOG_ROWS + 1}")

# The Total cell on Read me is referenced by the Teams tab's Stage column; check it's where we said.
assert wb["Read me"].cell(18, 1).value.startswith("Points on the board"), "Read me TOTAL row moved: update the Teams Stage formula"

wb.save(args.out)
print(f"Saved {args.out}: {len(TILES)} tiles, {TOTAL} points, {NAMED} of {TEAM_SLOTS} teams named.")
