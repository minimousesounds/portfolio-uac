/* Разбор кейса: камера по экранам, рамки, линии, пояснения, управление проигрыванием.
   Сами разборы (шаги, тексты, анимации) лежат в tours.js */
window.Tour=(function(){
  var root,view,world,svg,call,cur,segs,els={},exitCb=null,T=null,KEY='';
  var on=false,playing=true,i=0,t=0,dur=1,shown=false,acts=[],ai=0,timer=0,last=0,cam=null,marks=[],mode='float',ready=false,run=0;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)');
  var FULL=[0,0,1920,1080];

  function en(){return document.documentElement.lang==='en';}
  function L(p){return en()?p[1]:p[0];}
  function div(cls,html,css){var d=document.createElement('div');d.className=cls;if(html)d.innerHTML=html;if(css)d.style.cssText=css;return d;}
  function at(x,y,w,h){return 'left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px';}

  /* ---------- то, чем пользуются разборы ---------- */
  /* у макетов есть английские копии в папках с окончанием -en */
  function src(n){var b=T.base||'assets/shots/';if(en())b=b.replace(/\/$/,'-en/');return b+T.src[n]+'.jpg';}
  function add(k,cls,r,css,html){var d=div(cls,html,at(r[0],r[1],r[2],r[3])+(css?';'+css:''));els[k].fx.appendChild(d);return d;}
  /* заплатка цвета фона: прячет часть экрана, чтобы она потом появилась */
  function cover(k,r,color,rad){return add(k,'tf-cover tf-veil',r,'background:'+color+(rad?';border-radius:'+rad+'px':''));}
  function show(el){if(el)el.classList.add('off');}
  /* кусок картинки номер n на своём месте, появляется с движением from: up, down, left, right, pop, fade */
  function slice(k,n,r,from,css){return add(k,'tf-slice tf-in-'+(from||'up'),r,'background:url('+src(n)+') '+(-r[0])+'px '+(-r[1])+'px/1920px 1080px no-repeat'+(css?';'+css:''));}
  function cursor(x,y,jump){
    if(jump){cur.style.transition='none';cur.style.left=x+'px';cur.style.top=y+'px';void cur.offsetWidth;cur.style.transition='';}
    else{cur.style.left=x+'px';cur.style.top=y+'px';}
    cur.classList.add('on');
  }
  function click(){cur.classList.remove('hit');void cur.offsetWidth;cur.classList.add('hit');}
  function mark(list){marks=list||[];draw();}
  var A={L:L,div:div,at:at,add:add,cover:cover,show:show,slice:slice,cursor:cursor,click:click,mark:mark,src:src,
    mode:function(){return mode;},
    scene:function(k){return els[k].el;},body:function(k){return els[k].body;},fx:function(k){return els[k].fx;}};

  /* ---------- разметка ---------- */
  var ICO={prev:'<svg viewBox="0 0 24 24"><path d="M17 4L7 12l10 8z"/></svg>',next:'<svg viewBox="0 0 24 24"><path d="M7 4l10 8-10 8z"/></svg>',
    play:'<svg viewBox="0 0 24 24"><path d="M6 3l15 9-15 9z"/></svg>',pause:'<svg viewBox="0 0 24 24"><path d="M5 4h5v16H5zM14 4h5v16h-5z"/></svg>'};
  function build(){
    root=div('tr');root.id='tr';root.setAttribute('role','dialog');
    root.innerHTML='<header class="tr-top"><span class="tr-tag"></span><h2></h2><div class="tr-btns tr-x"><button data-a="close" class="pri"></button></div></header>'+
      '<div class="tr-view"><div class="tr-world"></div><svg class="tr-svg" xmlns="http://www.w3.org/2000/svg"></svg><div class="tr-pause"></div><div class="tr-load"></div></div>'+
      '<div class="tr-call"><span class="tr-k"></span><h3></h3><p></p></div>'+
      '<footer class="tr-bar"><div class="tr-btns"><button data-a="prev">'+ICO.prev+'</button><button data-a="play"></button><button data-a="next">'+ICO.next+'</button></div>'+
      '<div class="tr-segs"></div><span class="tr-num"></span>'+
      '<div class="tr-btns tr-end"><button data-a="restart"></button></div></footer>';
    document.body.appendChild(root);
    view=root.querySelector('.tr-view');world=root.querySelector('.tr-world');svg=root.querySelector('.tr-svg');call=root.querySelector('.tr-call');segs=root.querySelector('.tr-segs');
    root.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b)return;
      var a=b.getAttribute('data-a');
      if(a==='prev')go(i-1,true);else if(a==='next')go(i+1,true);else if(a==='play')toggle();else if(a==='restart')go(0,true);else if(a==='close')exit();
      else if(b.hasAttribute('data-s'))go(+b.getAttribute('data-s'),true);
    });
    var sw=null;
    view.addEventListener('pointerdown',function(e){sw={x:e.clientX,y:e.clientY};});
    view.addEventListener('pointerup',function(e){
      if(!sw)return;var dx=e.clientX-sw.x,dy=e.clientY-sw.y;sw=null;
      if(Math.abs(dx)>50&&Math.abs(dy)<60)go(i+(dx<0?1:-1),true);else if(Math.abs(dx)<10&&Math.abs(dy)<10)toggle();
    });
  }
  /* сцены своего разбора: по одной на картинку (s1, s2, ...) и на каждую схему */
  function scene(k,body){
    var el=div('tr-scene'),b=body||div('tr-'+k+' tr-body'),fx=div('tr-fx');
    el.appendChild(b);el.appendChild(fx);world.appendChild(el);els[k]={el:el,body:b,fx:fx};
  }
  function mount(){
    world.innerHTML='';els={};
    var ims=T.src.map(function(q,n){
      var im=new Image();im.alt='';im.draggable=false;scene('s'+(n+1),im);im.src=src(n);
      return im.decode?im.decode().catch(function(){}):Promise.resolve();
    });
    Object.keys(T.sketch||{}).forEach(function(k){scene(k);});
    cur=div('tr-cur','<svg viewBox="0 0 24 24"><path d="M3 2l7.5 19 2.6-7.9L21 10.500z"/></svg><i></i>');world.appendChild(cur);
    return ims;
  }
  function labels(){
    root.setAttribute('aria-label',L(['Разбор кейса','Case walkthrough']));
    root.querySelector('.tr-tag').textContent=L(['РАЗБОР','WALKTHROUGH']);
    root.querySelector('h2').textContent=L(T.name);
    root.querySelector('.tr-load').textContent=L(['ЗАГРУЗКА…','LOADING…']);
    root.querySelector('.tr-pause').textContent=L(['ПАУЗА','PAUSED']);
    root.querySelector('[data-a=restart]').textContent=L(['↻ СНАЧАЛА','↻ RESTART']);
    root.querySelector('[data-a=close]').textContent=L(['ЗАКРЫТЬ ✕','CLOSE ✕']);
    root.querySelector('[data-a=prev]').setAttribute('aria-label',L(['Предыдущий шаг','Previous step']));
    root.querySelector('[data-a=next]').setAttribute('aria-label',L(['Следующий шаг','Next step']));
    segs.innerHTML=T.steps.map(function(s,n){return '<button data-a="seg" data-s="'+n+'" aria-label="'+(n+1)+'. '+L(s.h)+'"><i><b></b></i></button>';}).join('');
  }

  /* ---------- камера и метки ---------- */
  function layout(){
    var W=innerWidth,H=innerHeight;
    mode=(H<=520&&W>H)?'side':(W<900?'dock':'float');
    root.setAttribute('data-mode',mode);
    if(mode==='float'){if(call.parentNode!==view)view.appendChild(call);}
    else if(call.parentNode!==root)root.insertBefore(call,root.querySelector('.tr-bar'));
  }
  function camera(s,jump){
    var W=view.clientWidth,H=view.clientHeight,f=mode==='dock'&&s.m?s.m:s.cam||FULL;
    if(typeof f==='function')f=f(mode);
    var rx=12,ry=12,rw=W-24,rh=H-24;
    if(mode==='float'){
      var cw=Math.round(Math.min(460,Math.max(320,W*0.29)));
      root.style.setProperty('--cw',cw+'px');
      rx=cw+64;rw=W-cw-88;ry=24;rh=H-48;
    }
    var k=Math.min(rw/f[2],rh/f[3]);
    k=Math.min(k,Math.min(W/1920,H/1080)*(T.zoom||3.2)+0.25);
    cam={k:k,x:rx+rw/2-(f[0]+f[2]/2)*k,y:ry+rh/2-(f[1]+f[3]/2)*k,W:W,H:H};
    if(jump)world.style.transition='none';
    world.style.transform='translate('+cam.x+'px,'+cam.y+'px) scale('+cam.k+')';
    world.style.setProperty('--inv',String(Math.min(2.6,1.15/cam.k)));
    if(jump){void world.offsetWidth;world.style.transition='';}
  }
  /* у рамки может быть своё место на английском макете */
  function mr(m){return en()&&m.en?m.en:m.r;}
  function scr(r){return {x:cam.x+r[0]*cam.k,y:cam.y+r[1]*cam.k,w:r[2]*cam.k,h:r[3]*cam.k};}
  function rad(r){return [r.w/2+Math.max(10,r.h*0.45),r.h/2+Math.max(9,r.h*0.45)];}
  function hole(r){
    if(r.ring){var e=rad(r);return 'M'+(r.x+r.w/2-e[0])+' '+(r.y+r.h/2)+'a'+e[0]+' '+e[1]+' 0 1 0 '+(e[0]*2)+' 0a'+e[0]+' '+e[1]+' 0 1 0 '+(-e[0]*2)+' 0z';}
    var p=8;return 'M'+(r.x-p)+' '+(r.y-p)+'h'+(r.w+p*2)+'v'+(r.h+p*2)+'h'+(-(r.w+p*2))+'z';}
  function draw(){
    if(!cam)return;
    var W=cam.W,H=cam.H,o='';
    svg.setAttribute('viewBox','0 0 '+W+' '+H);
    var rs=marks.map(function(m){var r=scr(mr(m));r.ring=m.ring;return r;});
    if(rs.length)o+='<path class="tr-dim" fill-rule="evenodd" d="M0 0H'+W+'V'+H+'H0Z'+rs.map(hole).join('')+'"/>';
    rs.forEach(function(r,n){
      var d='style="animation-delay:'+(n*0.18)+'s"';
      if(r.ring){
        var cx=r.x+r.w/2,cy=r.y+r.h/2,e=rad(r),a=e[0],b=e[1];
        o+='<ellipse class="tr-draw" '+d+' pathLength="1" cx="'+cx+'" cy="'+cy+'" rx="'+a+'" ry="'+b+'"/><ellipse class="tr-pulse" cx="'+cx+'" cy="'+cy+'" rx="'+(a+6)+'" ry="'+(b+6)+'"/>';
      }else{
        var x=r.x-8,y=r.y-8,w=r.w+16,h=r.h+16,c=Math.min(18,w/3,h/3);
        o+='<rect class="tr-draw" '+d+' pathLength="1" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>';
        o+='<path class="tr-corner" d="M'+x+' '+(y+c)+'V'+y+'h'+c+'M'+(x+w-c)+' '+y+'h'+c+'v'+c+'M'+(x+w)+' '+(y+h-c)+'v'+c+'h'+(-c)+'M'+(x+c)+' '+(y+h)+'h'+(-c)+'v'+(-c)+'"/>';
      }
    });
    if(mode==='float'&&rs.length&&shown){
      var r0=rs[0],bx=call.offsetLeft+call.offsetWidth,by=Math.max(call.offsetTop+26,Math.min(call.offsetTop+call.offsetHeight-26,r0.y+r0.h/2));
      var tx=r0.x-(r0.ring?Math.max(10,r0.h*0.45):8),ty=r0.y+r0.h/2;
      if(tx>bx+20)o+='<polyline class="tr-line tr-draw" pathLength="1" points="'+bx+','+by+' '+(bx+22)+','+by+' '+tx+','+ty+'"/><circle class="tr-dot" cx="'+tx+'" cy="'+ty+'" r="5"/>';
    }
    svg.innerHTML=o;
  }
  function place(s){
    if(mode!=='float'){call.style.left=call.style.top='';return;}
    var H=view.clientHeight,h=call.offsetHeight,cy=H/2;
    if(s.marks&&s.marks.length){var r=scr(mr(s.marks[0]));cy=r.y+r.h/2;}
    call.style.left='24px';
    call.style.top=Math.round(Math.max(20,Math.min(H-h-20,cy-h/2)))+'px';
  }
  /* ---------- проигрывание ---------- */
  function go(n,resume){
    if(!ready)return;
    n=Math.max(0,Math.min(T.steps.length-1,n));
    var s=T.steps[n],prev=T.steps[i],same=cam&&prev.scene===s.scene&&n!==i,e=els[s.scene];
    i=n;t=0;ai=0;shown=false;acts=s.acts||[];marks=[];svg.innerHTML='';
    if(resume){playing=true;playIcon();}
    cur.classList.remove('on','hit');
    /* чистим только ту сцену, в которую входим: уходящая гаснет как есть */
    e.fx.innerHTML='';
    if(T.sketch&&T.sketch[s.scene]){e.body.className='tr-'+s.scene+' tr-body';e.body.innerHTML='';T.sketch[s.scene](e.body,A);}
    if(s.start)s.start(A);
    Object.keys(els).forEach(function(k){els[k].el.classList.toggle('on',k===s.scene);});
    call.classList.remove('in');
    call.querySelector('.tr-k').textContent=L(s.k);
    call.querySelector('h3').textContent=L(s.h);
    call.querySelector('p').textContent=L(s.p);
    camera(s,!same);place(s);call.classList.add('in');
    s.lead=reduce.matches?0:(same?1150:650);
    var len=L(s.p).length;
    dur=s.lead+Math.max(4500,2000+len*45);
    if(acts.length)dur=Math.max(dur,acts[acts.length-1][0]+3000);
    root.classList.toggle('done',false);
    root.querySelector('.tr-num').textContent=(n+1)+' / '+T.steps.length;
    segs.querySelectorAll('button').forEach(function(b,k){b.classList.toggle('past',k<n);b.classList.toggle('now',k===n);b.querySelector('b').style.width='';});
  }
  function advance(){
    var s=T.steps[i];
    if(!shown&&t>=s.lead){shown=true;if(!marks.length&&s.marks)marks=s.marks;draw();}
    while(ai<acts.length&&acts[ai][0]<=t){acts[ai][1](A);ai++;}
  }
  function tick(){
    var now=performance.now(),dt=Math.min(120,now-last);last=now;
    if(!on||!ready||!playing)return;
    t+=dt;
    advance();
    var b=segs.children[i];if(b)b.querySelector('b').style.width=Math.min(100,t/dur*100)+'%';
    if(t>=dur){
      if(i<T.steps.length-1)go(i+1);
      else{playing=false;playIcon();root.classList.add('done');root.classList.remove('paused');}
    }
  }
  function playIcon(){
    var b=root.querySelector('[data-a=play]');
    b.innerHTML=playing?ICO.pause:ICO.play;
    b.setAttribute('aria-label',playing?L(['Пауза','Pause']):L(['Продолжить','Play']));
    root.classList.toggle('paused',!playing);
  }
  function toggle(){
    if(!ready)return;
    if(!playing&&i===T.steps.length-1&&t>=dur){go(0,true);return;}
    playing=!playing;playIcon();
  }
  function exit(){if(exitCb)exitCb();else close();}

  addEventListener('keydown',function(e){
    if(!on||e.ctrlKey||e.metaKey||e.altKey||e.key==='Tab'||e.key==='F5')return;
    e.stopImmediatePropagation();
    if(e.key==='Enter')return;
    e.preventDefault();
    if(e.key===' ')toggle();else if(e.key==='ArrowRight')go(i+1,true);else if(e.key==='ArrowLeft')go(i-1,true);else if(e.key==='Home')go(0,true);else if(e.key==='Escape')exit();
  },true);
  addEventListener('resize',function(){
    if(!on||!ready)return;
    var was=mode;layout();
    /* при смене раскладки схемы рисуются по-другому, шаг начинается заново */
    if(was!==mode){go(i);return;}
    var s=T.steps[i];camera(s,true);place(s);if(shown)draw();
  });

  function open(key,onExit){
    if(on||!window.TOURS[key])return;
    if(!root)build();
    T=window.TOURS[key];KEY=key;exitCb=onExit||null;on=true;ready=false;cam=null;i=0;playing=true;
    var mine=++run;
    root.classList.add('on','wait');labels();layout();playIcon();
    svg.innerHTML='';call.classList.remove('in');segs.querySelectorAll('button').forEach(function(b){b.className='';});
    var started=false;
    function start(){if(started||!on||mine!==run)return;started=true;root.classList.remove('wait');ready=true;go(0);last=performance.now();clearInterval(timer);timer=setInterval(tick,40);}
    Promise.all(mount()).then(start);setTimeout(start,6000);
  }
  function close(){
    if(!on)return;
    on=false;ready=false;clearInterval(timer);root.classList.remove('on','wait','done','paused');
  }
  return {open:open,close:close,get on(){return on;},get key(){return KEY;},get step(){return i;},go:function(n){go(n,true);},
    /* для проверки: прокрутить текущий шаг к моменту ms */
    seek:function(ms){go(i,false);for(var x=0;x<=ms;x+=40){t=x;advance();}playing=false;playIcon();return dur;}};
})();
