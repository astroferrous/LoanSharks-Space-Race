# LoanSharks Space Race

A team race to the Moon for the LoanSharks OSRS clan. Every tile on the board is worth points, and harder tiles are worth more. Points build each team's rocket piece by piece, then fill its fuel tank. **A team launches when it has cleared the whole board, and the first team to launch wins.**

| Stage | Points (200-point board) | What happens |
|---|---|---|
| 1. Build the rocket | 0 to 100 | A new piece every 20 points: engine, fuel tank, hull, fins, nose cone |
| 2. Fuel up | 100 to 200 | The fuel tank fills |
| 3. Launch | 200 | Every tile is done, so the rocket lifts off for the Moon |

| Page | What it shows |
|---|---|
| **Launch Pad** | The launch site with every team's rocket, the three stages, and each team's pieces, fuel and points |
| **Mission Board** | Every tile by tier, with its points and which teams have done it. Pick a team to see its board in quest-list colours |
| **Flight Log** | Every approved tile in time order, with the milestone it reached (a piece built, fuel, launch) |
| **Crews** | Each team's captain and crew |
| **Mission Rules** | How the race works, and the dates, buy-in and prizes |

## Running an event

1. **Make the sheet.** Import `sheet-template/space-race-sheet-template.xlsx` into Google Sheets (File → Import → Upload → Replace spreadsheet). Its **Read me** tab is the host guide.
2. **Fill it in.** Add the teams on the **Teams** tab. The tiles are already on the **Bounties** tab. To change them, edit `sheet-template/tiles.csv` and run `python sheet-template/build_template.py`, or edit the tab directly.
3. **Publish the three green tabs** (Teams, Bounties, Flight Log) with File → Share → Publish to web, one tab at a time. Paste the links into `sheets` in `js/config.js`.
4. **Set the details** in `js/config.js`: dates, buy-in, prizes and how to submit.

Until the Teams and Bounties links are set, the site shows a sample race. Add `?demo=start` or `?demo=final` to the address to see the race before it starts or after every team has launched.

## Points and tiers

The points come from the **Points** column on the Bounties tab. The site works out the stages from the board's total, so changing a tile's points moves the build and fuel thresholds with it. The Mission Board groups tiles into tiers by points: Moonshot (12+), Deep Orbit (8 to 11), Low Orbit (5 to 7) and Liftoff (under 5). Set the tiers, the piece names and the tick marks under the points bars in `js/config.js`.

## Sharkbot

The Bounties tab uses the layout the [LoanSharks Submissions bot](https://github.com/astroferrous/LoanSharks-Discord-Bot) reads: Task in A, Points in D, Limit in E, and one column per team from G, headed by the team's name. Players `/submit` a tile in Discord, and a host clicks **Approve**. The bot then puts a 1 in the team's column and marks the row Approved on the private **Submissions** tab. The **Flight Log** tab mirrors the approved rows without Discord IDs, so the site updates within a minute.

To connect it:
1. In the event sheet, open **Extensions → Apps Script**.
2. Paste in `sheet-template/bot-endpoint.gs`.
3. Add a second file named `bot` containing `sheet/bot.gs` from the bot's repo.
4. Follow **Each new event** in the bot's README.

Each team's Discord role must have exactly the same name as the team.

Tiles marked done by hand (a 1 typed on the Bounties tab) count straight away. To show one on the Flight Log as well, add a row to the Submissions tab with Status Approved and the time in Reviewed.

## Art

The rocket, the launch site, the Moon and the favicon are original. They're drawn in code (`js/art.js`) as low-poly shapes with flat shading, rendered small with no anti-aliasing, scaled up, and animated on the 0.6-second game tick. Item images come from the [Old School RuneScape Wiki](https://oldschool.runescape.wiki/). The fonts are the RuneLite client fonts.
