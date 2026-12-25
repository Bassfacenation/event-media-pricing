/* =========================================================================
   EVENT MEDIA — PRICING
   =========================================================================
   THIS FILE IS THE ONLY PART YOU NEED TO EDIT TO CHANGE PRICES.
   Change any number, label, or line of text below and save the file.
   The code that runs the page is in app.js.
   ========================================================================= */

const CONFIG = {

  // ---- Your business name (shows at the top of the app) ----
  businessName: "BassFace Nation",

  // ---- Where "Book now" requests get emailed ----
  bookingEmail: "office@bassfacenation.com",

  // ---- The currency symbol used everywhere ----
  currency: "$",

  /* ---- PACKAGES: the customer picks ONE of these ----
     price      = the base price
     summary    = short line shown under the name
     includes   = bullet points listed in the quote                       */
  packages: [
    {
      id: "artist_spotlight",
      name: "Artist Spotlight",
      price: 300,
      summary: "Our standard package. Full coverage of a one-hour set",
      includes: [
        "1 hour set coverage",
        "10 videos",
        "20–30 images",
        "Audio recording (when a clean front-of-house feed is available)",
        "1 photographer + 1 videographer",
      ],
    },
    {
      id: "big_shot",
      name: "The Big Shot",
      price: 600,
      summary: "Mid-tier. Multi-cam coverage plus press and social content",
      includes: [
        "Everything in Artist Spotlight",
        "30–40 images",
        "10–15 press photos",
        "Multi-cam (minimum 2 additional angles)",
        "20 social media clips",
      ],
    },
    {
      id: "main_event",
      name: "The Main Event",
      price: 1200,
      summary: "Top tier. Shot by the BassFace Nation crew",
      includes: [
        "25 micro content pieces",
        "50 set images",
        "20 press images",
        "Full set multi-cam",
        "Event recap video",
        "Personalized carousel of images",
      ],
    },
    {
      id: "main_event_subbed",
      name: "The Main Event (Subbed Out)",
      price: 1000,
      summary: "Same deliverables, shot by a subcontracted crew",
      includes: [
        "25 micro content pieces",
        "50 set images",
        "20 press images",
        "Full set multi-cam",
        "Event recap video",
        "Personalized carousel of images",
      ],
    },
  ],

  /* ---- ADD-ONS: extra things the customer can toggle on ----
     type "toggle"   = on/off, adds `price` once
     type "quantity" = customer enters a number, adds price × quantity
     unit / units    = what one is called, and more than one               */
  addons: [
    { id: "extra_hours",   name: "Extra coverage",             type: "quantity", price: 150, unit: "hour", units: "hours" },
    { id: "extra_photos",  name: "Extra edited photos",        type: "quantity", price: 60,  unit: "25 photos", units: "sets of 25" },
    { id: "extra_cams",    name: "Additional cameras",         type: "quantity", price: 185, unit: "camera", units: "cameras" },
    { id: "travel_miles",  name: "Travel beyond 25 miles",     type: "quantity", price: 1.5, unit: "mile", units: "miles" },
    { id: "nyc_tolls",     name: "NYC / five boroughs travel (est. tolls)", type: "toggle", price: 40 },
    { id: "drone",         name: "Drone aerial coverage",      type: "toggle",   price: 200 },
    { id: "same_day_reel", name: "Same-day highlight reel",    type: "toggle",   price: 400 },
    { id: "multitrack",    name: "Multitrack audio recording", type: "toggle",   price: 75 },
    { id: "rush",          name: "Rush 48-hour delivery",      type: "toggle",   price: 350 },
  ],

  // ---- Deposit required to book, as a percentage of the total ----
  depositPercent: 50,

/* =========================================================================
   The code that runs the page is in app.js.
   ========================================================================= */
};


