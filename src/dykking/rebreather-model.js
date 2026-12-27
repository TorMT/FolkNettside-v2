// Where the rebreather's parts sit and which way the gas goes, in metres: Y up, the diver faces +Z,
// origin between the shoulders. Read by scripts/dive-models/dykking-rebreather.mjs and by the scene.
export const MOUTH=[0,.3,.2];
export const CANISTER={x:0,z:-.12,y:[-.34,-.03],r:.095};
export const LUNG={x:.17,z:.15,y:[-.14,.13],r:[.056,.036]};
export const TANK={x:.22,z:-.15,y:[-.54,-.2],r:.055};
/** Screen left is exhale, screen right is inhale. Each path runs the way the gas goes. */
export const PATHS={
  exhale:[[-.045,.3,.2],[-.11,.325,.17],[-.19,.3,.12],[-.205,.21,.12],[-.17,.125,.15]],
  lung:[[-.17,.125,.15],[-.17,0,.15],[-.17,-.135,.15]],
  toCanister:[[-.17,-.135,.15],[-.165,-.27,.1],[-.13,-.385,-.01],[-.05,-.41,-.11],[0,-.385,-.12],[0,-.335,-.12]],
  canister:[[0,-.335,-.12],[0,-.19,-.12],[0,-.035,-.12],[0,.012,-.12]],
  fromCanister:[[0,.012,-.12],[.08,.045,-.09],[.15,.02,0],[.19,-.08,.08],[.17,-.135,.15]],
  lungIn:[[.17,-.135,.15],[.17,0,.15],[.17,.125,.15]],
  inhale:[[.17,.125,.15],[.205,.21,.12],[.19,.3,.12],[.11,.325,.17],[.045,.3,.2]],
  oxygen:[[-.22,-.19,-.15],[-.23,-.1,-.15],[-.17,-.02,-.15],[-.1,.01,-.13],[-.055,.005,-.12]],
  diluent:[[.22,-.19,-.15],[.245,-.14,-.08],[.25,-.13,.05],[.215,-.11,.13],[.19,-.1,.15]],
  // Open circuit only: from the cylinder to a second stage in the mouth.
  open:[[.22,-.19,-.15],[.3,-.08,-.14],[.31,.14,-.07],[.25,.28,.07],[.15,.3,.17],[.05,.3,.21]]
};
export const SENSORS=[[-.035,.005,-.09],[0,.005,-.07],[.035,.005,-.09]];
export const VENT=[-.224,-.07,.16];
