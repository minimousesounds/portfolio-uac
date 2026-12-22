/* Разбор кейса «Тикет»: камера по экранам, рамки, линии, печатающиеся пояснения, управление проигрыванием */
window.Tour=(function(){
  var SRC=['assets/tour/ticket-1.jpg','assets/tour/ticket-2.jpg','assets/tour/ticket-3.jpg'];
  var root,view,world,svg,call,cur,segs,els={},exitCb=null;
  var on=false,playing=true,i=0,t=0,dur=1,shown=false,acts=[],ai=0,timer=0,last=0,cam=null,marks=[],mode='float',ready=false;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)');

  function en(){return document.documentElement.lang==='en';}
  function L(p){return en()?p[1]:p[0];}

  /* ---------- шаги ---------- */
  function steps(){return STEPS;}
  var FULL=[0,0,1920,1080];
  var STEPS=[
   {scene:'s1',cam:FULL,side:'left',
    k:['Тикет','Ticket'],h:['Главный экран трекера задач','The main screen of a task tracker'],
    p:['Здесь меняют статус и срок, пишут комментарии, считают время и прикладывают файлы. Нужно было разложить всё так, чтобы главное было видно сразу, а остальное не мешало.',
       'This is where people change status and due date, write comments, track time and attach files. The goal was to show what matters at once and keep the rest out of the way.']},

   {scene:'old',cam:[440,30,1040,1020],side:'left',
    k:['Как было','Before'],h:['Половина тикета за вкладкой','Half of the ticket behind a tab'],
    p:['Описание лежало на одной вкладке, а статус, исполнители и срок на другой. Человек читал задачу, и чтобы сменить статус, ему приходилось переключаться.',
       'The description lived on one tab, while status, assignees and due date lived on another. After reading the task you had to switch tabs just to change the status.'],
    acts:[
      [500,function(){cursor(640,420,true);}],
      [1300,function(){cursor(1060,455);}],
      [2400,function(){cursor(760,520);}],
      [3500,function(){cursor(980,585);}],
      [4800,function(){cursor(800,268);}],
      [6000,function(){click();oldTab(1);}],
      [7200,function(){cursor(900,372);}],
      [8300,function(){mark([{r:[484,336,952,66]}]);}]
    ]},

   {scene:'old',cam:[440,30,1040,1020],side:'left',start:function(){oldTab(1,true);},
    k:['Как было','Before'],h:['Всё выглядит одинаково','Everything looks the same'],
    p:['На второй вкладке статус и срок выглядели так же, как сложность и теги. Важное нельзя было отличить от второстепенного, а каждый блок был обведён рамкой.',
       'On the second tab status and due date looked exactly like complexity and tags. Important things did not stand out, and every block had its own border.'],
    marks:[{r:[484,336,952,66]},{r:[484,564,952,66]},{r:[484,640,952,66]}]},

   {scene:'var',cam:function(){return mode==='dock'?[520,10,880,1140]:[80,240,1760,620];},side:'left',
    k:['Поиск','Exploration'],h:['Четыре расположения','Four layouts'],
    p:['Все четыре варианта нарисованы на одних и тех же данных, чтобы отличалось только расположение. Выбраны две колонки: слева задачу читают, справа меняют её свойства.',
       'All four were drawn with the same data, so that only the layout differed. Two columns won: the task is read on the left and its properties are changed on the right.'],
    acts:[[200,function(){vcard(0);}],[900,function(){vcard(1);}],[1600,function(){vcard(2);}],[2300,function(){vcard(3);}],[5200,function(){els.var.classList.add('pick');}]]},

   {scene:'s1',cam:[900,40,1020,520],m:[1400,130,520,300],side:'left',
    k:['Как стало','After'],h:['Статус рядом с описанием','Status next to the description'],
    p:['Свойства переехали с отдельной вкладки вправо и собраны в карточку. Статус меняется там же, где читают задачу, и переключать ничего не нужно.',
       'Properties moved from a separate tab into a card on the right. Status is changed right where the task is read, with nothing to switch.'],
    marks:[{r:[1688,205,134,22],ring:true}],
    acts:[
      [1600,function(){cursor(1180,300,true);}],
      [3600,function(){cursor(1800,218);}],
      [4800,function(){click();drop(true);}],
      [6200,function(){cursor(1714,322);dropHover(2);}],
      [7600,function(){click();drop(false);status();}],
      [8600,function(){cursor(1640,270);}]
    ]},

   {scene:'s1',cam:[880,40,1040,360],side:'left',
    k:['Уровень 1','Level 1'],h:['Видно сразу','Seen at once'],
    p:['Что это за задача, в каком она статусе, кто её делает и к какому сроку.',
       'What the task is, what status it is in, who is doing it and by when.'],
    marks:[{r:[1576,162,328,208]},{r:[896,58,560,70]}]},

   {scene:'s1',cam:[880,180,1040,590],side:'left',
    k:['Уровень 2','Level 2'],h:['Рабочая зона','Working area'],
    p:['Описание, подзадачи и учёт времени. К ним возвращаются всё время, пока человек делает задачу. Таймер с записями получил отдельный блок.',
       'Description, subtasks and time tracking. People return to them all the time while working. The timer and its entries got a block of their own.'],
    marks:[{r:[896,200,646,216]},{r:[896,428,646,288]},{r:[1576,538,328,214]}]},

   {scene:'s1',cam:[1240,360,680,690],side:'left',
    k:['Уровень 3','Level 3'],h:['По необходимости','When needed'],
    p:['Наблюдатели, сложность, теги, файлы и публикации нужны реже. Они менее заметны, а блоки можно свернуть.',
       'Observers, complexity, tags, files and releases are needed less often. They are quieter, and the blocks can be collapsed.'],
    marks:[{r:[1576,382,328,144]},{r:[1576,764,328,164]},{r:[1576,940,328,88]}],
    acts:[[5200,function(){cursor(1520,620,true);}],[6000,function(){cursor(1882,404);}],[7200,function(){click();mark([]);collapse();}]]},

   {scene:'s2',cam:[50,80,900,920],m:[430,240,500,560],side:'left',
    k:['Права','Permissions'],h:['Пока тикет у своей команды','While the team owns the ticket'],
    p:['Статус, исполнителей, подзадачи, таймер и файлы можно менять. Но что должно остаться, когда тикет передают в другую команду?',
       'Status, assignees, subtasks, timer and files can all be edited. What should remain when the ticket is handed to another team?'],
    marks:[{r:[736,271,111,48]},{r:[466,472,139,22]},{r:[651,583,29,28],ring:true},{r:[860,744,22,22],ring:true}]},

   {scene:'s2',cam:[980,40,900,640],m:[1110,60,760,240],side:'left',
    k:['Права','Permissions'],h:['Остаётся только просмотр','Only viewing remains'],
    p:['Прежней команде нужны история и переписка, но менять чужой тикет она уже не должна. Всё, что меняет тикет, пропадает. Где тикет сейчас, видно по хлебным крошкам.',
       'The previous team still needs the history and the chat, but must not edit a ticket that is no longer theirs. Every editing control disappears. The breadcrumbs show where the ticket is now.'],
    marks:[{r:[1152,79,99,18]},{r:[1570,214,272,46]}]},

   {scene:'s3',cam:[200,70,470,940],m:[210,230,450,510],side:'left',
    k:['Телефон','Phone'],h:['Порядок тот же','The same order'],
    p:['Статус, исполнители и срок стоят наверху, остальные свойства свёрнуты в один блок.',
       'Status, assignees and due date stay on top, the other properties are folded into one block.'],
    marks:[{r:[232,260,400,36]},{r:[235,662,394,53]}]},

   {scene:'s3',cam:[1250,70,470,940],side:'left',
    k:['Телефон','Phone'],h:['Место для переписки','Room for the chat'],
    p:['Когда в чате открыта клавиатура, шапка сжимается до хлебных крошек и вкладок.',
       'When the keyboard is open in the chat, the header shrinks to breadcrumbs and tabs.'],
    marks:[{r:[1280,122,412,90]},{r:[1276,808,424,168]}]},

   {scene:'s1',cam:FULL,side:'left',end:true,
    k:['Итог','Outcome'],h:['Уже работает в продукте','Already live in the product'],
    p:['Команда сказала, что это именно то, что она искала. Дальше нужно проверить, не тесно ли в правой колонке и находят ли люди свёрнутые свойства на телефоне.',
       'The team said it was exactly what they were looking for. Next to check: whether the right column gets crowded and whether people find the collapsed properties on a phone.']}
  ];

  /* ---------- сцены ---------- */
  function div(cls,html,css){var d=document.createElement('div');d.className=cls;if(html)d.innerHTML=html;if(css)d.style.cssText=css;return d;}
  function at(x,y,w,h){return 'left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px';}

  function buildOld(box){
    box.innerHTML='';
    box.appendChild(div('to-cap',L(['СХЕМА: КАК БЫЛО','SKETCH: BEFORE']),'left:460px;top:44px'));
    box.appendChild(div('to-win','',at(460,96,1000,934)));
    box.appendChild(div('to-crumbs',L(['Трекер  ›  Продукт  ›  Бэклог  ›  19390','Tracker  ›  Product  ›  Backlog  ›  19390']),at(484,116,952,30)));
    box.appendChild(div('to-title',L(['Ошибка доступа при создании комментария','Access error when posting a comment']),at(484,158,952,48)));
    var tabs=[[L(['Основное','Main']),484,190],[L(['Действия','Actions']),690,210],[L(['История','History']),916,190],[L(['Комментарии','Comments']),1122,250]];
    tabs.forEach(function(q,n){box.appendChild(div('to-tab'+(n?'':' sel'),q[0],at(q[1],236,q[2],62)));});
    var a=div('to-pane to-a on');
    a.appendChild(div('to-text',L(['Исполнитель не может оставить комментарий: сервер отвечает «У вас нет доступа к задаче», хотя человек назначен на неё.',
      'The assignee cannot post a comment: the server says there is no access to the task, although the person is assigned to it.']),at(484,336,952,150)));
    [508,548,588].forEach(function(y,n){a.appendChild(div('to-bar','',at(484,y,[880,930,610][n],18)));});
    a.appendChild(div('to-row',L(['Файлы','Files']),at(484,660,952,110)));
    a.appendChild(div('to-row',L(['Подзадачи и очереди','Subtasks and queues']),at(484,790,952,200)));
    var b=div('to-pane to-b');
    [[L(['Статус','Status']),L(['Тестирование','Testing'])],[L(['Тип','Type']),L(['Команда','Team'])],[L(['Приоритет','Priority']),L(['Низкий','Low'])],
     [L(['Дедлайн','Due date']),'13.11, 15:00'],[L(['Сложность','Complexity']),L(['Средняя','Medium'])],[L(['Теги','Tags']),L(['API, Оптимизация','API, Optimisation'])],
     [L(['Исполнители','Assignees']),'ВВ, ИИ'],[L(['Учёт времени','Time tracked']),'03:45']].forEach(function(r,n){
      b.appendChild(div('to-row to-prop','<span>'+r[0]+'</span><b>'+r[1]+'</b>',at(484,336+n*76,952,66)));
    });
    box.appendChild(a);box.appendChild(b);
  }
  function oldTab(n,quiet){
    var tabs=els.old.querySelectorAll('.to-tab');
    tabs.forEach(function(e,k){e.classList.toggle('sel',k===n);});
    els.old.querySelector('.to-a').classList.toggle('on',n===0);
    els.old.querySelector('.to-b').classList.toggle('on',n===1);
    els.old.classList.toggle('quiet',!!quiet);
  }

  var VAR=[
    {n:['A. Описание первым','A. Description first'],b:[[0,0,368,56,0],[0,68,116,52,1],[126,68,116,52,2],[252,68,116,52,3],[0,132,368,180,4],[0,324,368,90,5],[0,426,368,42,6]]},
    {n:['B. Срок крупно','B. Big due date'],b:[[0,0,368,56,0],[0,68,368,130,7],[0,210,178,52,1],[190,210,178,52,2],[0,274,368,130,4],[0,416,368,52,6]]},
    {n:['C. Список свойств','C. Property list'],b:[[0,0,368,46,0],[0,54,368,38,1],[0,98,368,38,8],[0,142,368,38,9],[0,186,368,38,10],[0,230,368,38,3],[0,274,368,38,11],[0,318,368,38,12],[0,364,368,104,4]]},
    {n:['D. Две колонки','D. Two columns'],b:[[0,0,368,56,0],[0,68,232,190,4],[244,68,124,150,5],[0,270,232,198,13],[244,230,124,110,14],[244,352,124,116,6]]}
  ];
  var WORD=[['Название','Title'],['Статус','Status'],['Люди','People'],['Срок','Due'],['Описание','Description'],['Свойства','Properties'],['Файлы','Files'],['Дедлайн и время','Due date and time'],
    ['Исполнители','Assignees'],['Тип','Type'],['Приоритет','Priority'],['Наблюдатели','Observers'],['Сложность','Complexity'],['Подзадачи','Subtasks'],['Время','Time']];
  function buildVar(box){
    box.innerHTML='';
    var two=mode==='dock';
    VAR.forEach(function(v,n){
      var x=two?[540,980][n%2]:100+n*440,y=two?[20,590][n>>1]:260;
      var c=div('tv-card'+(n===3?' best':''),'',at(x,y,400,500));
      v.b.forEach(function(q,k){var e=div('tv-blk',L(WORD[q[4]]),at(16+q[0],16+q[1],q[2],q[3]));e.style.transitionDelay=(k*70)+'ms';c.appendChild(e);});
      box.appendChild(c);
      box.appendChild(div('tv-name'+(n===3?' best':''),L(v.n),at(x,y+508,400,46)));
    });
  }
  function vcard(n){var c=els.var.querySelectorAll('.tv-card')[n],m=els.var.querySelectorAll('.tv-name')[n];if(c){c.classList.add('in');m.classList.add('in');}}

  /* ---------- «живые» элементы поверх экрана тикета ---------- */
  var ST=[['В работе','#1f6fd1','#e3efff'],['Тестирование','#a35a06','#ffefd8'],['Готово','#0a7f2e','#dff8e5'],['Бэклог','#5c636d','#e9ebef']];
  function drop(open){
    var d=els.fx.querySelector('.tf-drop');
    if(!d){d=div('tf-drop',ST.map(function(s){return '<div style="color:'+s[1]+'"><i style="background:'+s[1]+'"></i>'+s[0]+'</div>';}).join(''),'left:1678px;top:232px');els.fx.appendChild(d);void d.offsetWidth;}
    d.classList.toggle('on',open);
  }
  function dropHover(n){var r=els.fx.querySelectorAll('.tf-drop div');r.forEach(function(e,k){e.classList.toggle('hov',k===n);});}
  function status(){
    els.fx.appendChild(div('tf-cover','','left:1684px;top:201px;width:146px;height:30px;background:#fff'));
    var s=ST[2];
    els.fx.appendChild(div('tf-chip','<i style="background:'+s[1]+'"></i>'+s[0]+'<em></em>','left:1688px;top:205px;height:22px;color:'+s[1]+';background:'+s[2]));
  }
  function collapse(){
    els.fx.appendChild(div('tf-cover tf-fade','','left:1562px;top:426px;width:356px;height:654px'));
    els.fx.appendChild(div('tf-cap tf-fade','','left:1576px;top:414px;width:328px;height:12px'));
    els.fx.appendChild(div('tf-chev tf-fade','<svg viewBox="0 0 16 16"><path d="M3 6l5 5 5-5"/></svg>','left:1872px;top:394px'));
    var p=div('tf-slice','','left:1576px;top:526px;width:328px;height:520px;background:url('+SRC[0]+') -1576px -526px/1920px 1080px no-repeat');
    els.fx.appendChild(p);void p.offsetWidth;
    els.fx.querySelectorAll('.tf-fade').forEach(function(e){e.classList.add('on');});
    p.style.transform='translateY(-100px)';
  }
  function cursor(x,y,jump){
    if(jump){cur.style.transition='none';cur.style.left=x+'px';cur.style.top=y+'px';void cur.offsetWidth;cur.style.transition='';}
    else{cur.style.left=x+'px';cur.style.top=y+'px';}
    cur.classList.add('on');
  }
  function click(){cur.classList.remove('hit');void cur.offsetWidth;cur.classList.add('hit');}

  /* ---------- разметка ---------- */
  var ICO={prev:'<svg viewBox="0 0 24 24"><path d="M17 4L7 12l10 8z"/></svg>',next:'<svg viewBox="0 0 24 24"><path d="M7 4l10 8-10 8z"/></svg>',
    play:'<svg viewBox="0 0 24 24"><path d="M6 3l15 9-15 9z"/></svg>',pause:'<svg viewBox="0 0 24 24"><path d="M5 4h5v16H5zM14 4h5v16h-5z"/></svg>'};
  function build(){
    root=div('tr');root.id='tr';root.setAttribute('role','dialog');
    root.innerHTML='<header class="tr-top"><span class="tr-tag"></span><h2></h2><span class="tr-num"></span></header>'+
      '<div class="tr-view"><div class="tr-world"></div><svg class="tr-svg" xmlns="http://www.w3.org/2000/svg"></svg><div class="tr-pause"></div><div class="tr-load"></div></div>'+
      '<div class="tr-call"><span class="tr-k"></span><h3></h3><p></p></div>'+
      '<footer class="tr-bar"><div class="tr-btns"><button data-a="prev">'+ICO.prev+'</button><button data-a="play"></button><button data-a="next">'+ICO.next+'</button></div>'+
      '<div class="tr-segs"></div>'+
      '<div class="tr-btns tr-end"><button data-a="restart"></button><button data-a="close" class="pri"></button></div></footer>';
    document.body.appendChild(root);
    view=root.querySelector('.tr-view');world=root.querySelector('.tr-world');svg=root.querySelector('.tr-svg');call=root.querySelector('.tr-call');segs=root.querySelector('.tr-segs');
    ['s1','s2','s3','old','var'].forEach(function(k){els[k]=div('tr-scene tr-'+k);world.appendChild(els[k]);});
    [0,1,2].forEach(function(n){var im=new Image();im.alt='';im.draggable=false;els['s'+(n+1)].appendChild(im);});
    els.fx=div('tr-fx');els.s1.appendChild(els.fx);
    cur=div('tr-cur','<svg viewBox="0 0 24 24"><path d="M3 2l7.5 19 2.6-7.9L21 10.500z"/></svg><i></i>');world.appendChild(cur);
    root.querySelector('.tr-bar').addEventListener('click',function(e){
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
  function labels(){
    root.setAttribute('aria-label',L(['Разбор кейса','Case walkthrough']));
    root.querySelector('.tr-tag').textContent=L(['РАЗБОР','WALKTHROUGH']);
    root.querySelector('h2').textContent=L(['Тикет','Ticket']);
    root.querySelector('.tr-load').textContent=L(['ЗАГРУЗКА…','LOADING…']);
    root.querySelector('.tr-pause').textContent=L(['ПАУЗА','PAUSED']);
    root.querySelector('[data-a=restart]').textContent=L(['↻ СНАЧАЛА','↻ RESTART']);
    root.querySelector('[data-a=close]').textContent=L(['ЗАКРЫТЬ ✕','CLOSE ✕']);
    root.querySelector('[data-a=prev]').setAttribute('aria-label',L(['Предыдущий шаг','Previous step']));
    root.querySelector('[data-a=next]').setAttribute('aria-label',L(['Следующий шаг','Next step']));
    segs.innerHTML=STEPS.map(function(s,n){return '<button data-a="seg" data-s="'+n+'" aria-label="'+(n+1)+'. '+L(s.h)+'"><i><b></b></i></button>';}).join('');
    buildOld(els.old);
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
    var W=view.clientWidth,H=view.clientHeight,f=mode==='dock'&&s.m?s.m:typeof s.cam==='function'?s.cam():s.cam;
    var rx=12,ry=12,rw=W-24,rh=H-24;
    if(mode==='float'){
      var cw=Math.round(Math.min(460,Math.max(320,W*0.29)));
      root.style.setProperty('--cw',cw+'px');
      rx=cw+64;rw=W-cw-88;ry=24;rh=H-48;
    }
    var k=Math.min(rw/f[2],rh/f[3]);
    k=Math.min(k,Math.min(W/1920,H/1080)*3.2+0.25);
    cam={k:k,x:rx+rw/2-(f[0]+f[2]/2)*k,y:ry+rh/2-(f[1]+f[3]/2)*k,W:W,H:H};
    if(jump)world.style.transition='none';
    world.style.transform='translate('+cam.x+'px,'+cam.y+'px) scale('+cam.k+')';
    world.style.setProperty('--inv',String(Math.min(2.6,1.15/cam.k)));
    if(jump){void world.offsetWidth;world.style.transition='';}
  }
  function scr(r){return {x:cam.x+r[0]*cam.k,y:cam.y+r[1]*cam.k,w:r[2]*cam.k,h:r[3]*cam.k};}
  function rad(r){return [r.w/2+Math.max(10,r.h*0.45),r.h/2+Math.max(9,r.h*0.45)];}
  function hole(r){
    if(r.ring){var e=rad(r);return 'M'+(r.x+r.w/2-e[0])+' '+(r.y+r.h/2)+'a'+e[0]+' '+e[1]+' 0 1 0 '+(e[0]*2)+' 0a'+e[0]+' '+e[1]+' 0 1 0 '+(-e[0]*2)+' 0z';}
    var p=8;return 'M'+(r.x-p)+' '+(r.y-p)+'h'+(r.w+p*2)+'v'+(r.h+p*2)+'h'+(-(r.w+p*2))+'z';}
  function mark(list){marks=list||[];draw();}
  function draw(){
    if(!cam)return;
    var W=cam.W,H=cam.H,o='';
    svg.setAttribute('viewBox','0 0 '+W+' '+H);
    var rs=marks.map(function(m){var r=scr(m.r);r.ring=m.ring;return r;});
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
    if(s.marks&&s.marks.length){var r=scr(s.marks[0].r);cy=r.y+r.h/2;}
    call.style.left='24px';
    call.style.top=Math.round(Math.max(20,Math.min(H-h-20,cy-h/2)))+'px';
  }
  /* ---------- проигрывание ---------- */
  function go(n,resume){
    if(!ready)return;
    n=Math.max(0,Math.min(STEPS.length-1,n));
    var s=STEPS[n],prev=STEPS[i],same=cam&&prev.scene===s.scene&&n!==i;
    i=n;t=0;ai=0;shown=false;acts=s.acts||[];marks=[];svg.innerHTML='';
    if(resume){playing=true;playIcon();}
    els.fx.innerHTML='';cur.classList.remove('on','hit');
    els.old.classList.remove('quiet');
    if(s.scene==='old')oldTab(0,true);
    if(s.scene==='var'){buildVar(els.var);els.var.classList.remove('pick');}
    if(s.start)s.start();
    ['s1','s2','s3','old','var'].forEach(function(k){els[k].classList.toggle('on',k===s.scene);});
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
    root.querySelector('.tr-num').textContent=(n+1)+' / '+STEPS.length;
    segs.querySelectorAll('button').forEach(function(b,k){b.classList.toggle('past',k<n);b.classList.toggle('now',k===n);b.querySelector('b').style.width='';});
  }
  function tick(){
    var now=performance.now(),dt=Math.min(120,now-last);last=now;
    if(!on||!ready||!playing)return;
    t+=dt;
    var s=STEPS[i];
    if(!shown&&t>=s.lead){shown=true;if(!marks.length&&s.marks)marks=s.marks;draw();}
    while(ai<acts.length&&acts[ai][0]<=t){acts[ai][1]();ai++;}
    var b=segs.children[i];if(b)b.querySelector('b').style.width=Math.min(100,t/dur*100)+'%';
    if(t>=dur){
      if(i<STEPS.length-1)go(i+1);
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
    if(!playing&&i===STEPS.length-1&&t>=dur){go(0,true);return;}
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
    var s=STEPS[i];
    if(s.scene==='var'&&was!==mode){buildVar(els.var);[0,1,2,3].forEach(vcard);}
    camera(s,true);place(s);if(shown)draw();
  });

  function open(onExit){
    if(on)return;
    if(!root)build();
    exitCb=onExit||null;on=true;ready=false;cam=null;i=0;playing=true;
    root.classList.add('on','wait');labels();layout();playIcon();
    var ims=[1,2,3].map(function(n){var im=els['s'+n].querySelector('img');im.src=SRC[n-1];return im.decode?im.decode().catch(function(){}):Promise.resolve();});
    var started=false;
    function start(){if(started||!on)return;started=true;root.classList.remove('wait');ready=true;go(0);last=performance.now();clearInterval(timer);timer=setInterval(tick,40);}
    Promise.all(ims).then(start);setTimeout(start,6000);
  }
  function close(){
    if(!on)return;
    on=false;ready=false;clearInterval(timer);root.classList.remove('on','wait','done','paused');
  }
  return {open:open,close:close,get on(){return on;},get step(){return i;},go:function(n){go(n,true);},
    /* для проверки: прокрутить текущий шаг к моменту ms */
    seek:function(ms){go(i,false);var was=playing;playing=true;var s=STEPS[i];
      for(var x=0;x<=ms;x+=40){t=x;if(!shown&&t>=s.lead){shown=true;if(!marks.length&&s.marks)marks=s.marks;draw();}while(ai<acts.length&&acts[ai][0]<=t){acts[ai][1]();ai++;}}
      playing=false;playIcon();return dur;}};
})();
