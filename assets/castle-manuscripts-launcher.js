/* SAKAKER: retire the former manuscripts/app-download icon from the dock.
   The primary download button and Castle Index action remain available. */
(()=>{'use strict';
 if(window.__sakCastleManuscriptsInstalled)return;
 window.__sakCastleManuscriptsInstalled=true;
 // Remove legacy nodes without touching the visitor-posts launcher or download page.
 document.getElementById('sakCastleManuscriptsLauncher')?.remove();
 document.getElementById('sakCastleManuscriptsSlot')?.remove();
})();
