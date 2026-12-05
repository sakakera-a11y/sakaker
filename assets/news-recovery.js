/* Legacy news entry point: the old header news button is retired.
   Keep a fallback for pages where the primary Castle Newspaper script is absent
   or fails, but do not download a second copy on the main page. */
(()=>{
  'use strict';

  function loadLegacyNewspaper(){
    if(window.__sakCastleNewspaperLoaded ||
       document.getElementById('sakCastleNewspaperLegacyLoader')) return;

    const script=document.createElement('script');
    script.id='sakCastleNewspaperLegacyLoader';
    script.src='/assets/castle-newspaper.js?v=20261203-newspaper-fix5';
    script.async=true;
    document.head.appendChild(script);
  }

  const primaryNewspaperScript=Array.from(document.scripts).find(script=>
    script!==document.currentScript &&
    script.src.includes('/assets/castle-newspaper.js') &&
    script.id!=='sakCastleNewspaperLegacyLoader'
  );

  if(primaryNewspaperScript && !window.__sakCastleNewspaperLoaded){
    primaryNewspaperScript.addEventListener('error',loadLegacyNewspaper,{once:true});
    primaryNewspaperScript.addEventListener('load',()=>{
      if(!window.__sakCastleNewspaperLoaded) loadLegacyNewspaper();
    },{once:true});
  }else if(!primaryNewspaperScript && !window.__sakCastleNewspaperLoaded){
    loadLegacyNewspaper();
  }

  if(!document.getElementById('sakakerNewsTickerLoader')){
    const ticker=document.createElement('script');
    ticker.id='sakakerNewsTickerLoader';
    ticker.src='/assets/news-ticker.js?v=20261111-live-ticker1';
    ticker.async=true;
    document.head.appendChild(ticker);
  }

  if(!document.getElementById('sakGardenCrosswordLoader')){
    const crossword=document.createElement('script');
    crossword.id='sakGardenCrosswordLoader';
    crossword.src='/assets/crossword-ui.js?v=20261109-six-by-six-crossword1';
    crossword.async=true;
    document.head.appendChild(crossword);
  }
})();