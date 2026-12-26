// What the page scripts share while a page is open. In the approved design these were globals on window
// (window.stage, window.nerve, window.openHome...). Each page script fills its part when it starts and empties it when it stops.
export const shared = {
  view: '',            // the page that is open: home, about, events or activities
  stage: null,         // the 3D lab, once it is ready (home/stage.js)
  prepareLab: null,    // starts loading the lab, returns a promise (home/stage.js)
  openHome: null,      // starts or ends the intro (home/intro.js)
  countUp: null,       // the numbers that count up (home/content.js)
  nerve: null,         // the drawing of the contact section (home/nerve.js)
  spot: null,          // marks Contact in the menu when the contact section is on screen (home/contact.js)
};
