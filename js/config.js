// Event settings. Everything a new event needs to change lives here or in the Google Sheet.
const EVENT = {
  name: "LoanSharks Space Race",
  tagline: "Build it. Fuel it. Fly it to the Moon.",
  // Shown on the Mission Rules page. Leave a value as "TBD" until it's decided.
  details: {
    dates: "TBD",
    buyIn: "TBD",
    prizes: "TBD",
    submissions: "Submit every drop with /submit in the event Discord channel, with the Wise Old Man passphrase visible in the screenshot. A host approves it and it shows here within a minute.",
  },

  // Published Google Sheet links: File > Share > Publish to web, then copy the link for each tab
  // ("Web page" or "Comma-separated values" both work). Leave teams and bounties blank to show the sample race.
  // The Flight Log is optional: without it, the Flight Log page is hidden.
  sheets: {
    teams: "",
    bounties: "",
    log: "",
  },
  refreshSeconds: 60,

  // Team colours, in the order the teams appear on the sheet's Teams tab.
  colours: ["#e0533d", "#3fb4c9", "#e9c046", "#9b6fd6", "#5fbf6a", "#e48bc0", "#f08a3c", "#c9c2b0"],

  // The rocket, built from the bottom up. The build stage is the first half of the board's points,
  // split evenly between the pieces; the fuel stage is the second half; launch is the whole board.
  pieces: ["Engine", "Fuel tank", "Hull", "Fins", "Nose cone"],
  // Small marks under each team's points bar.
  tickEvery: 20,
  // Mission Board tiers, by a tile's points (highest first).
  tiers: [
    { name: "Moonshot", min: 12, colour: "#ff981f", blurb: "The big ones." },
    { name: "Deep Orbit", min: 8, colour: "#ff66ff", blurb: "Long grinds and harder bosses." },
    { name: "Low Orbit", min: 5, colour: "#00ffff", blurb: "Solid mid-level PvM." },
    { name: "Liftoff", min: 0, colour: "#00ff00", blurb: "Quick wins to get the engine on." },
  ],
};
