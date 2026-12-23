/* кадр камеры на главной: тёмный силуэт и две светящиеся точки вместо глаз, они следят за курсором.
   Ничего не крутится по таймеру: перерисовка только когда двигается мышь */
(function(){
  var svg=document.getElementById('camHead');
  if(!svg)return;
  var dots=svg.querySelector('.dots');
  var reduce=matchMedia('(prefers-reduced-motion: reduce)');
  var px=0,py=0,queued=false,holdT=0;

  function clamp(v){return Math.max(-1,Math.min(1,v));}
  function aim(x,y){dots.style.transform='translate('+(x*9).toFixed(1)+'px,'+(y*5).toFixed(1)+'px)';}
  function update(){
    queued=false;
    var r=svg.getBoundingClientRect();
    if(!r.width||reduce.matches)return;
    aim(clamp((px-(r.left+r.width/2))/(innerWidth*.42)),clamp((py-(r.top+r.height/2))/(innerHeight*.55)));
  }
  function point(e){
    px=e.clientX;py=e.clientY;
    clearTimeout(holdT);
    /* на телефоне точки смотрят на место касания и возвращаются */
    if(e.pointerType==='touch')holdT=setTimeout(function(){aim(0,0);},2500);
    if(!queued){queued=true;requestAnimationFrame(update);}
  }
  document.addEventListener('pointermove',point,{passive:true});
  document.addEventListener('pointerdown',point,{passive:true});
})();
