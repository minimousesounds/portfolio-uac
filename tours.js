/* Разборы кейсов. Ключ совпадает с полем shot в cases.js.
   Шаг: scene, cam [x,y,w,h] в координатах экрана 1920x1080, m (кадр для телефона), k, h, p (ru, en),
   marks (рамки), start(A) и acts [[мс, функция(A)]]. A: то, что даёт tour.js. */
window.TOURS=(function(){
  var FULL=[0,0,1920,1080];

  /* несколько заготовок анимации в один шаг */
  function mix(step){
    var parts=[].slice.call(arguments,1),starts=[],acts=(step.acts||[]).slice();
    if(step.start)starts.push(step.start);
    parts.forEach(function(p){if(p.start)starts.push(p.start);acts=acts.concat(p.acts||[]);});
    step.start=function(A){starts.forEach(function(f){f(A);});};
    step.acts=acts.sort(function(a,b){return a[0]-b[0];});
    return step;
  }
  /* место блока: [x,y,w,h,свой цвет фона] или {r,en}, если на английском макете оно другое */
  function place(A,q){return q.r?A.L([q.r,q.en]):q;}
  /* блоки экрана сначала закрыты цветом фона, потом по очереди встают на место */
  function rise(k,n,rects,color,t0,gap,from){
    return {
      start:function(A){rects.forEach(function(q){var r=place(A,q);A.cover(k,[r[0]-1,r[1]-1,r[2]+2,r[3]+2],r[4]||color);});},
      acts:rects.map(function(q,j){return [t0+j*gap,function(A){A.slice(k,n,place(A,q),from||'up');}];})
    };
  }
  function cur(t,x,y,jump){return [t,function(A){A.cursor(x,y,jump);}];}
  function hit(t,fn){return [t,function(A){A.click();if(fn)fn(A);}];}
  function mk(t,list){return [t,function(A){A.mark(list);}];}

  /* =====================================================================
     1. Тикет
     ===================================================================== */
  function buildOld(box,A){
    var L=A.L,div=A.div,at=A.at;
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
     [L(['Дедлайн','Due date']),'13.11, 15:00'],[L(['Сложность','Complexity']),L(['Средняя','Medium'])],[L(['Теги','Tags']),L(['API, Оптимизация','API, Speed'])],
     [L(['Исполнители','Assignees']),L(['ВВ, ИИ','VV, II'])],[L(['Учёт времени','Time tracked']),'03:45']].forEach(function(r,n){
      b.appendChild(div('to-row to-prop','<span>'+r[0]+'</span><b>'+r[1]+'</b>',at(484,336+n*76,952,66)));
    });
    box.appendChild(a);box.appendChild(b);
  }
  function oldTab(A,n,quiet){
    var box=A.body('old');
    box.querySelectorAll('.to-tab').forEach(function(e,k){e.classList.toggle('sel',k===n);});
    box.querySelector('.to-a').classList.toggle('on',n===0);
    box.querySelector('.to-b').classList.toggle('on',n===1);
    box.classList.toggle('quiet',!!quiet);
  }
  var VAR=[
    {n:['A. Описание первым','A. Description first'],b:[[0,0,368,56,0],[0,68,116,52,1],[126,68,116,52,2],[252,68,116,52,3],[0,132,368,180,4],[0,324,368,90,5],[0,426,368,42,6]]},
    {n:['B. Срок крупно','B. Big due date'],b:[[0,0,368,56,0],[0,68,368,130,7],[0,210,178,52,1],[190,210,178,52,2],[0,274,368,130,4],[0,416,368,52,6]]},
    {n:['C. Список свойств','C. Property list'],b:[[0,0,368,46,0],[0,54,368,38,1],[0,98,368,38,8],[0,142,368,38,9],[0,186,368,38,10],[0,230,368,38,3],[0,274,368,38,11],[0,318,368,38,12],[0,364,368,104,4]]},
    {n:['D. Две колонки','D. Two columns'],b:[[0,0,368,56,0],[0,68,232,190,4],[244,68,124,150,5],[0,270,232,198,13],[244,230,124,110,14],[244,352,124,116,6]]}
  ];
  var WORD=[['Название','Title'],['Статус','Status'],['Люди','People'],['Срок','Due'],['Описание','Description'],['Свойства','Properties'],['Файлы','Files'],['Дедлайн и время','Due date and time'],
    ['Исполнители','Assignees'],['Тип','Type'],['Приоритет','Priority'],['Наблюдатели','Observers'],['Сложность','Complexity'],['Подзадачи','Subtasks'],['Время','Time']];
  function buildVar(box,A){
    var two=A.mode()==='dock';
    VAR.forEach(function(v,n){
      var x=two?[540,980][n%2]:100+n*440,y=two?[20,590][n>>1]:260;
      var c=A.div('tv-card'+(n===3?' best':''),'',A.at(x,y,400,500));
      v.b.forEach(function(q,k){var e=A.div('tv-blk',A.L(WORD[q[4]]),A.at(16+q[0],16+q[1],q[2],q[3]));e.style.transitionDelay=(k*70)+'ms';c.appendChild(e);});
      box.appendChild(c);
      box.appendChild(A.div('tv-name'+(n===3?' best':''),A.L(v.n),A.at(x,y+508,400,46)));
    });
  }
  function vcard(A,n){var b=A.body('var'),c=b.querySelectorAll('.tv-card')[n],m=b.querySelectorAll('.tv-name')[n];if(c){c.classList.add('in');m.classList.add('in');}}
  var ST=[[['В работе','In progress'],'#1f6fd1','#e3efff'],[['На паузе','On hold'],'#a35a06','#ffefd8'],[['На проверке','In review'],'#1f6fd1','#e3efff'],[['Готово','Done'],'#0a7f2e','#dff8e5']];
  function drop(A,open){
    var fx=A.fx('s1'),d=fx.querySelector('.tf-drop');
    if(!d){d=A.div('tf-drop','<p>'+A.L(['Поиск','Search'])+'</p>'+ST.map(function(s){return '<div><span style="color:'+s[1]+';background:'+s[2]+'"><i style="background:'+s[1]+'"></i>'+A.L(s[0])+'</span><em>\u2197</em></div>';}).join(''),'left:1678px;top:232px');fx.appendChild(d);void d.offsetWidth;}
    d.classList.toggle('on',open);
  }
  function dropHover(A,n){A.fx('s1').querySelectorAll('.tf-drop div').forEach(function(e,k){e.classList.toggle('hov',k===n);});}
  function status(A){
    var fx=A.fx('s1'),s=ST[3];
    fx.appendChild(A.div('tf-cover','','left:1684px;top:201px;width:146px;height:30px;background:#fff'));
    fx.appendChild(A.div('tf-chip','<i style="background:'+s[1]+'"></i>'+A.L(s[0])+'<em></em>','left:1688px;top:205px;height:22px;color:'+s[1]+';background:'+s[2]));
  }
  function collapse(A){
    var fx=A.fx('s1');
    fx.appendChild(A.div('tf-cover tf-fade','','left:1562px;top:426px;width:356px;height:654px'));
    fx.appendChild(A.div('tf-cap tf-fade','','left:1576px;top:414px;width:328px;height:12px'));
    fx.appendChild(A.div('tf-chev tf-fade','<svg viewBox="0 0 16 16"><path d="M3 6l5 5 5-5"/></svg>','left:1872px;top:394px'));
    var p=A.div('tf-move','','left:1576px;top:526px;width:328px;height:520px;background:url('+A.src(0)+') -1576px -526px/1920px 1080px no-repeat');
    fx.appendChild(p);void p.offsetWidth;
    fx.querySelectorAll('.tf-fade').forEach(function(e){e.classList.add('on');});
    p.style.transform='translateY(-100px)';
  }

  var ticket={
   name:['Тикет','Ticket'],base:'assets/tour/',src:['ticket-1','ticket-2','ticket-3'],sketch:{old:buildOld,'var':buildVar},
   steps:[
   {scene:'s1',cam:FULL,
    k:['Тикет','Ticket'],h:['Главный экран трекера задач','The main screen of a task tracker'],
    p:['Здесь меняют статус и срок, пишут комментарии, считают время и прикладывают файлы. Нужно было разложить всё так, чтобы главное было видно сразу, а остальное не мешало.',
       'This is where people change status and due date, write comments, track time and attach files. The goal was to show what matters at once and keep the rest out of the way.']},
   {scene:'old',cam:[440,30,1040,1020],
    k:['Как было','Before'],h:['Половина тикета за вкладкой','Half of the ticket behind a tab'],
    p:['Описание лежало на одной вкладке, а статус, исполнители и срок на другой. Человек читал задачу, и чтобы сменить статус, ему приходилось переключаться.',
       'The description lived on one tab, while status, assignees and due date lived on another. After reading the task you had to switch tabs just to change the status.'],
    acts:[cur(500,640,420,true),cur(1300,1060,455),cur(2400,760,520),cur(3500,980,585),cur(4800,800,268),
      hit(6000,function(A){oldTab(A,1);}),cur(7200,900,372),mk(8300,[{r:[484,336,952,66]}])]},
   {scene:'old',cam:[440,30,1040,1020],start:function(A){oldTab(A,1,true);},
    k:['Как было','Before'],h:['Всё выглядит одинаково','Everything looks the same'],
    p:['На второй вкладке статус и срок выглядели так же, как сложность и теги. Важное нельзя было отличить от второстепенного, а каждый блок был обведён рамкой.',
       'On the second tab status and due date looked exactly like complexity and tags. Important things did not stand out, and every block had its own border.'],
    marks:[{r:[484,336,952,66]},{r:[484,564,952,66]},{r:[484,640,952,66]}]},
   {scene:'var',cam:function(mode){return mode==='dock'?[520,10,880,1140]:[80,240,1760,620];},
    k:['Поиск','Exploration'],h:['Четыре расположения','Four layouts'],
    p:['Все четыре варианта нарисованы на одних и тех же данных, чтобы отличалось только расположение. Я выбрал две колонки: слева задачу читают, справа меняют её свойства.',
       'All four were drawn with the same data, so that only the layout differed. I chose two columns: the task is read on the left and its properties are changed on the right.'],
    acts:[[200,function(A){vcard(A,0);}],[900,function(A){vcard(A,1);}],[1600,function(A){vcard(A,2);}],[2300,function(A){vcard(A,3);}],[5200,function(A){A.body('var').classList.add('pick');}]]},
   {scene:'s1',cam:[900,40,1020,520],m:[1400,130,520,300],
    k:['Как стало','After'],h:['Статус рядом с описанием','Status next to the description'],
    p:['Свойства переехали с отдельной вкладки вправо и собраны в карточку. Статус меняется там же, где читают задачу, и переключаться больше не нужно.',
       'Properties moved from a separate tab into a card on the right. You change the status right where you read the task, with no switching.'],
    marks:[{r:[1688,205,134,22],ring:true}],
    acts:[cur(1600,1180,300,true),cur(3600,1800,218),hit(4800,function(A){drop(A,true);}),
      [6200,function(A){A.cursor(1714,391);dropHover(A,3);}],hit(7600,function(A){drop(A,false);status(A);}),cur(8600,1640,270)]},
   {scene:'s1',cam:[880,40,1040,360],
    k:['Уровень 1','Level 1'],h:['Видно сразу','Seen at once'],
    p:['Наверху видно, что это за задача, в каком она статусе, кто её делает и к какому сроку.','The top shows what the task is, what status it is in, who is doing it and by when.'],
    marks:[{r:[1576,162,328,208]},{r:[896,58,560,70]}]},
   {scene:'s1',cam:[880,180,1040,590],
    k:['Уровень 2','Level 2'],h:['Рабочая зона','Working area'],
    p:['Описание, подзадачи и учёт времени нужны всё время, пока человек делает задачу. Поэтому таймер с записями получил отдельный блок.',
       'People need the description, subtasks and time tracking all the while they work on a task. That is why the timer and its entries got a block of their own.'],
    marks:[{r:[896,200,646,216],en:[896,200,646,196]},{r:[896,428,646,288],en:[896,408,646,288]},{r:[1576,538,328,214]}]},
   {scene:'s1',cam:[1240,360,680,690],
    k:['Уровень 3','Level 3'],h:['По необходимости','When needed'],
    p:['Наблюдатели, сложность, теги, файлы и публикации нужны реже. Они менее заметны, а блоки можно свернуть.',
       'Observers, complexity, tags, files and releases are needed less often. They stand out less, and the blocks can be collapsed.'],
    marks:[{r:[1576,382,328,144]},{r:[1576,764,328,164]},{r:[1576,940,328,88]}],
    acts:[cur(5200,1520,620,true),cur(6000,1882,404),hit(7200,function(A){A.mark([]);collapse(A);})]},
   {scene:'s2',cam:[50,80,900,920],m:[430,240,500,560],
    k:['Права','Permissions'],h:['Пока тикет у своей команды','While the team owns the ticket'],
    p:['Статус, исполнителей, подзадачи, таймер и файлы можно менять. Когда тикет передают в другую команду, эту возможность нужно убрать.',
       'Status, assignees, subtasks, timer and files can all be edited. Once the ticket is handed to another team, that has to go away.'],
    marks:[{r:[736,271,111,48]},{r:[466,472,139,22],en:[512,452,94,22]},{r:[651,583,29,28],ring:true},{r:[860,744,22,22],ring:true}]},
   {scene:'s2',cam:[980,40,900,640],m:[1110,60,760,240],
    k:['Права','Permissions'],h:['Остаётся только просмотр','Only viewing remains'],
    p:['Прежней команде нужны история и переписка, но менять чужой тикет она уже не должна. Поэтому все кнопки редактирования пропадают, а по хлебным крошкам видно, где тикет сейчас.',
       'The previous team still needs the history and the chat, but must not edit a ticket that is no longer theirs. So every editing control disappears, and the breadcrumbs show where the ticket is now.'],
    marks:[{r:[1152,79,99,18],en:[1146,79,64,18]},{r:[1570,214,272,46]}]},
   {scene:'s3',cam:[200,70,470,940],m:[210,230,450,510],
    k:['Телефон','Phone'],h:['Порядок тот же','The same order'],
    p:['Статус, исполнители и срок стоят наверху, остальные свойства свёрнуты в один блок.','Status, assignees and due date stay on top, the other properties are folded into one block.'],
    marks:[{r:[232,260,400,36]},{r:[235,662,394,53]}]},
   {scene:'s3',cam:[1250,70,470,940],
    k:['Телефон','Phone'],h:['Место для переписки','Room for the chat'],
    p:['Когда в чате открыта клавиатура, шапка сжимается до хлебных крошек и вкладок.','When the keyboard is open in the chat, the header shrinks to breadcrumbs and tabs.'],
    marks:[{r:[1280,122,412,90]},{r:[1276,808,424,168]}]},
   {scene:'s1',cam:FULL,
    k:['Итог','Outcome'],h:['Уже работает в продукте','Already live in the product'],
    p:['Тикетом пользуются разработчики и проект-менеджеры, и отзывы очень хорошие. Сменить статус и вернуться к описанию теперь можно за 2 клика вместо 4.',
       'Developers and project managers use the ticket, and the feedback is very good. Changing the status and getting back to the description now takes 2 clicks instead of 4.']}
  ]};

  /* =====================================================================
     2. Карта проекта
     ===================================================================== */
  /* схема «как было»: управление по трём углам, все ветки раскрыты, стрелки */
  function buildMapOld(box,A){
    var L=A.L,cap=L(['Управление','Controls']);
    box.appendChild(A.div('to-cap',L(['СХЕМА: КАК БЫЛО','SKETCH: BEFORE']),'left:240px;top:44px'));
    box.appendChild(A.div('to-win','',A.at(240,100,1440,920)));
    [[270,130],[1350,130],[270,900]].forEach(function(p){box.appendChild(A.div('sk-ctl',cap,A.at(p[0],p[1],300,86)));});
    var col=[[[300,510]],[[640,250],[640,510],[640,770]],[[980,250],[980,380],[980,510],[980,640],[980,770]],[[1320,250],[1320,370],[1320,490],[1320,610],[1320,730],[1320,850]]];
    var link=[[0,0,1,0],[0,0,1,1],[0,0,1,2],[1,0,2,0],[1,0,2,3],[1,1,2,1],[1,1,2,2],[1,2,2,4],[2,0,3,2],[2,1,3,0],[2,2,3,4],[2,2,3,1],[2,3,3,5],[2,4,3,3]];
    var s='';
    link.forEach(function(q,n){
      var a=col[q[0]][q[1]],b=col[q[2]][q[3]],x1=a[0]+200,y1=a[1]+40,x2=b[0]-4,y2=b[1]+40;
      s+='<path class="sk-arrow" style="animation-delay:'+(300+n*120)+'ms" pathLength="1" d="M'+x1+' '+y1+'C'+(x1+90)+' '+y1+' '+(x2-90)+' '+y2+' '+x2+' '+y2+'"/>'+
         '<path class="sk-tip" style="animation-delay:'+(900+n*120)+'ms" d="M'+x2+' '+y2+'l-16 -9v18z"/>';
    });
    box.appendChild(A.div('sk-svg','<svg viewBox="0 0 1920 1080" width="1920" height="1080">'+s+'</svg>','left:0;top:0'));
    col.forEach(function(c,n){c.forEach(function(p,k){
      var d=A.div('sk-node','<i></i><i></i>',A.at(p[0],p[1],200,80));d.style.animationDelay=(n*220+k*60)+'ms';box.appendChild(d);
    });});
  }
  var map={
   name:['Карта проекта','Project map'],zoom:1.6,src:['map-1','map-2','map-3','map-4'],sketch:{old:buildMapOld},
   steps:[
   {scene:'s1',cam:FULL,
    k:['Карта','Map'],h:['Весь проект на одной схеме','The whole project in one view'],
    p:['Это задачи проекта, разложенные по этапам и связанные между собой. Чем больше становился проект, тем хуже читалась такая карта.',
       'These are the tasks of a project, laid out by stage and linked to each other. The bigger the project grew, the harder such a map was to read.'],
    marks:[],acts:[mk(2600,[{r:[40,420,300,137]}]),mk(3600,[{r:[500,196,260,133]},{r:[500,400,260,137]},{r:[500,700,260,137]}]),mk(4600,[{r:[960,196,260,133]},{r:[960,420,260,133]},{r:[960,700,260,137]}]),mk(5600,[])]},
   {scene:'old',cam:[220,30,1480,1010],m:[240,100,900,920],
    k:['Как было','Before'],h:['Три угла и все ветки открыты','Three corners, every branch open'],
    p:['Управление было разбросано по трём углам экрана, все ветки были всегда раскрыты, а стрелки мешали проследить путь задачи.',
       'The controls were scattered over three corners, every branch stayed open, and arrows made it hard to follow the path of a task.'],
    acts:[cur(900,900,560,true),cur(1800,420,175),mk(2700,[{r:[270,130,300,86]}]),cur(3600,1500,175),mk(4500,[{r:[270,130,300,86]},{r:[1350,130,300,86]}]),
      cur(5400,420,945),mk(6300,[{r:[270,130,300,86]},{r:[1350,130,300,86]},{r:[270,900,300,86]}]),mk(8200,[])]},
   {scene:'s1',cam:[560,640,1360,440],m:[620,860,720,220],
    k:['Как стало','After'],h:['Всё управление в одной панели','All controls in one panel'],
    p:['Отмену, поиск, фильтр по исполнителю, вид и масштаб больше не нужно искать по углам. Всё это собрано в плавающую панель, а рядом стоит мини-карта.',
       'Undo, search, the assignee filter, view and zoom no longer hide in corners. They sit in one floating panel, with the mini-map next to it.'],
    marks:[{r:[640,1016,640,44]},{r:[1680,940,220,120]}],
    acts:[cur(2200,900,900,true),cur(2900,700,1036),cur(3900,830,1036),cur(4900,1010,1036),cur(5900,1195,1036),cur(6900,1800,1000)]},
   mix({scene:'s1',cam:[0,150,1680,760],m:[460,640,1260,260],
    k:['Связи','Links'],h:['Путь задачи читается','The path of a task reads clearly'],
    p:['Стрелки я убрал, остались линии. Путь выбранной задачи подсвечен целиком, и видно, откуда она идёт и что будет после неё.',
       'I removed the arrows and kept plain lines. The path of the selected task is highlighted as a whole, so you see where it comes from and what follows.']},
    {acts:[cur(1200,330,640,true),cur(1900,220,500),hit(2900,function(A){A.mark([{r:[40,420,300,137]}]);}),
      mk(3900,[{r:[40,420,300,137]},{r:[500,700,260,137]}]),mk(4700,[{r:[40,420,300,137]},{r:[500,700,260,137]},{r:[960,700,260,137]}]),
      mk(5500,[{r:[40,420,300,137]},{r:[500,700,260,137]},{r:[960,700,260,137]},{r:[1420,700,240,137]}])]}),
   mix({scene:'s4',cam:[240,60,1452,470],m:[252,60,940,470],
    k:['Сворачивание','Collapsing'],h:['Лишнее можно убрать','Hide what you do not need'],
    p:['Ветка сворачивается одной кнопкой. Свёрнутая карточка показывает, сколько в ней задач и в каких они статусах, поэтому раскрывать её ради этого не нужно.',
       'A branch collapses with one button. The collapsed card shows how many tasks are inside and their statuses, so there is no need to open it just for that.'],
    acts:[cur(1700,560,420,true),mk(2200,[{r:[306,180,296,180]}]),cur(2600,590,270),hit(3500,function(A){A.slice('s4',3,[740,72,440,444],'pop');A.mark([{r:[794,180,296,186]}]);}),
      cur(4400,1086,272),hit(5600,function(A){A.slice('s4',3,[1228,72,440,444],'pop');A.mark([{r:[1282,180,296,186]}]);})],
    start:function(A){A.cover('s4',[738,70,444,448],'#fff');A.cover('s4',[1226,70,444,448],'#fff');A.cover('s4',[494,562,444,448],'#fff');A.cover('s4',[982,562,444,448],'#fff');}}),
   mix({scene:'s4',cam:[480,520,960,520],
    k:['Поиск','Search'],h:['Поиск видит свёрнутые ветки','Search looks inside branches'],
    p:['Если то, что ищут, лежит в свёрнутой ветке, карточка подсвечивается и пишет, сколько там найдено.',
       'If what you are looking for sits in a collapsed branch, the card lights up and says how many matches it holds.'],
    marks:[{r:[550,672,296,191]}]},rise('s4',3,[[496,564,440,444],[984,564,440,444]],'#fff',900,2600)),
   mix({scene:'s3',cam:[60,340,1800,400],m:[80,360,1000,380],
    k:['Релизы','Releases'],h:['Релизы колонками','Releases as columns'],
    p:['В карточке очереди релизы стоят колонками, и в каждой своя оценка и задачи по направлениям. Видно, какие задачи войдут в релиз, а какие пока остались без него.',
       'Inside the queue card releases stand as columns, each with its own estimate and tasks by area. You can see which tasks go into a release and which have none yet.']},
    rise('s3',2,[[104,450,560,208],[680,450,560,238],[1256,450,560,238]],'#fff',1200,900),
    {acts:[mk(5200,[{r:[680,450,560,72]},{r:[1256,450,560,72]}])]}),
   {scene:'s2',cam:[180,50,1560,980],m:[720,60,480,960],
    k:['Телефон','Phone'],h:['То же самое на телефоне','The same on a phone'],
    p:['Панель переехала наверх. В шторке выбирают, до какого уровня раскрыть карту. В такой же шторке видны статусы свёрнутой ветки.',
       'The panel moved to the top. A bottom sheet lets you choose how many levels to open. The same kind of sheet shows the statuses of a collapsed branch.'],
    start:function(A){A.cover('s2',[744,726,432,282],'#a4a5a7');A.cover('s2',[1272,662,432,346],'#a4a5a7');},
    acts:[mk(1400,[{r:[216,124,432,72]}]),[3000,function(A){A.mark([]);A.slice('s2',1,[744,726,432,282],'up','border-radius:0 0 40px 40px');}],
      mk(4400,[{r:[754,847,413,61]}]),[5800,function(A){A.mark([]);A.slice('s2',1,[1272,662,432,346],'up','border-radius:0 0 40px 40px');}]]},
   {scene:'s1',cam:FULL,
    k:['Итог','Outcome'],h:['Уже работает в продукте','Already live in the product'],
    p:['Сворачивание веток, панель и мини-карта уже в продукте. Картой пользуются разработчики и проект-менеджеры, и отзывы очень хорошие.',
       'Branch collapsing, the panel and the mini-map are in production. Developers and project managers use the map, and the feedback is very good.']}
  ]};

  /* =====================================================================
     3. Дизайн-система
     ===================================================================== */
  /* тридцать файлов: до библиотеки у каждого своё, после переноса все одинаковые */
  function buildFiles(box,A){
    var L=A.L,dock=A.mode()==='dock';
    var lib=dock?[470,20,980,230]:[80,120,420,880];
    var cols=dock?5:6,w=dock?184:200,h=dock?112:160,x0=dock?468:560,y0=dock?300:140,g=16;
    var tint=['#2f6fdb','#2b8a57','#7b52c9','#5c636d','#1f8f96','#c2571b'],rd=[0,4,8,18,2,12];
    box.appendChild(A.div('to-cap ds-cap',L(['СХЕМА','SKETCH']),'left:'+x0+'px;top:'+(y0-56)+'px'));
    box.appendChild(A.div('ds-count','',A.at(x0+300,y0-56,cols*w+(cols-1)*g-300,40)));
    var p=A.div('ds-lib','<b>'+L(['Библиотека','Library'])+'</b><span>'+L(['Переменные','Variables'])+'</span>'+
      '<div class="ds-sw"><i style="background:#2b2f3a"></i><i style="background:#2f6fdb"></i><i style="background:#f2f3f7"></i><i style="background:#2b8a57"></i><i style="background:#b3372b"></i></div>'+
      '<span>'+L(['Компоненты','Components'])+'</span><div class="ds-cmp"><em class="b"></em><em class="f"></em><em class="t"></em></div>'+
      '<div class="ds-theme"><span>'+L(['Тёмная тема','Dark theme'])+'</span><u></u></div>',A.at(lib[0],lib[1],lib[2],lib[3]));
    box.appendChild(p);
    for(var n=0;n<30;n++){
      var c=n%cols,r=Math.floor(n/cols),v=(n*5+Math.floor(n/3))%6,v2=(n*7+2)%6;
      var d=A.div('ds-file','<em class="b" style="background:'+tint[v]+';border-radius:'+rd[v2]+'px;width:'+(70+((n*13)%40))+'px"></em>'+
        '<em class="f" style="border-radius:'+rd[v]+'px;border-color:'+tint[v2]+'55"></em><em class="t"></em>',A.at(x0+c*(w+g),y0+r*(h+g),w,h));
      d.style.animationDelay=(n*45)+'ms';box.appendChild(d);
    }
  }
  function files(A){return A.body('files').querySelectorAll('.ds-file');}
  function count(A,s){A.body('files').querySelector('.ds-count').textContent=s;}
  function visit(t,k){
    var order=[0,1,2,3,4,5,11,10,9,8,7,6];
    return [t,function(A){
      var f=files(A),d=f[order[k]];
      f.forEach(function(e){e.classList.remove('now');});d.classList.add('now','fixed');
      var w=A.body('files'),x=parseFloat(d.style.left),y=parseFloat(d.style.top);
      A.cursor(x+70,y+(A.mode()==='dock'?38:46),k===0);A.click();
      count(A,A.L(['Открыт файл ','File opened: '])+(k+1)+A.L([' из 30',' of 30']));
    }];
  }
  function filesCam(mode){return mode==='dock'?[450,0,1020,1080]:[40,60,1840,970];}
  var VIS=[];for(var vk=0;vk<12;vk++)VIS.push(visit(1400+vk*560,vk));
  var system={
   name:['Дизайн-система','Design system'],zoom:1.6,src:['system-1','system-2','system-3'],sketch:{files:buildFiles},
   steps:[
   {scene:'files',cam:filesCam,
    k:['Задача','Task'],h:['Тридцать файлов, и в каждом своё','Thirty files, each on its own'],
    p:['В продукте около тридцати файлов Figma. В каждом были свои копии кнопок, полей и таблиц, и выглядели они по-разному.',
       'The product has about thirty Figma files. Each had its own copies of buttons, inputs and tables, and they did not look alike.']},
   {scene:'files',cam:filesCam,
    k:['Как было','Before'],h:['Одну правку вносили тридцать раз','One fix was made thirty times'],
    p:['Чтобы поправить одну кнопку, приходилось открывать все файлы по очереди.','To fix one button you had to open every file in turn.'],
    acts:VIS.slice()},
   {scene:'files',cam:filesCam,start:function(A){A.body('files').classList.add('lib');},
    k:['Что сделано','What I did'],h:['Переменные, потом компоненты','Variables first, then components'],
    p:['Сначала я привязал цвета и шрифты к переменным, потом заменил старые копии компонентами из библиотеки. На каждый файл заводился отдельный тикет.',
       'First I bound colors and fonts to variables, then replaced the old copies with components from the library. Each file got its own ticket.'],
    acts:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29].map(function(n){
      return [2000+n*190,function(A){files(A)[n].classList.add('same');count(A,A.L(['Переведено файлов: ','Files moved: '])+(n+1)+A.L([' из 30',' of 30']));}];})},
   {scene:'files',cam:filesCam,start:function(A){var b=A.body('files');b.classList.add('lib','still');b.querySelectorAll('.ds-file').forEach(function(e){e.classList.add('same');});},
    k:['Темы','Themes'],h:['Тёмная тема без новых макетов','Dark theme without new screens'],
    p:['Цвета привязаны к переменным, поэтому тёмная тема включается одним переключателем, и рисовать для неё отдельные макеты не нужно.',
       'Colors are bound to variables, so dark theme turns on with one switch, and there is no need to draw separate screens for it.'],
    acts:[[1800,function(A){var b=A.body('files');b.classList.remove('still');var u=b.querySelector('.ds-theme u');A.cursor(parseFloat(b.querySelector('.ds-lib').style.left)+(A.mode()==='dock'?900:340),A.mode()==='dock'?214:948);void u.offsetWidth;}],
      hit(3000,function(A){A.body('files').classList.add('dark');}),hit(5600,function(A){A.body('files').classList.remove('dark');}),hit(7200,function(A){A.body('files').classList.add('dark');})]},
   mix({scene:'s1',cam:[60,290,1800,500],m:[60,290,950,500],
    k:['Библиотека','Library'],h:['Базовые компоненты','Base components'],
    p:['Это кнопки, поля, статусы, переключатели, вкладки и уведомления. Для каждого компонента я описал, зачем он нужен.',
       'These are buttons, inputs, statuses, toggles, tabs and notifications. I described what each component is for.']},
    rise('s1',0,[[72,312,425,145],[522,312,425,75],[973,312,425,108],[1423,312,425,75],[72,482,425,94],[522,412,425,131],[973,445,425,179],[1423,412,425,131],[72,601,425,168],[522,568,425,200],[973,650,425,119],[1423,568,425,200]],'#fff',900,260)),
   mix({scene:'s2',cam:[60,180,1800,720],m:[60,180,1200,720],
    k:['Блоки','Blocks'],h:['Блоки самого продукта','Blocks for the product itself'],
    p:['Из базовых компонентов собраны крупные блоки: карточка тикета, чат, план, изменённые файлы, навигация и таймер.',
       'Larger blocks are built from the base components: the ticket card, the chat, the plan, changed files, navigation and the timer.']},
    rise('s2',1,[[72,196,577,245],[672,196,577,201],[1271,196,577,249],[72,464,577,421],[672,420,577,465],[1271,467,577,417]],'#fff',1000,600)),
   mix({scene:'s3',cam:[60,270,1800,540],m:[60,270,1200,570],
    k:['Данные и окна','Data and dialogs'],h:['Таблицы, окна, пустые экраны','Tables, dialogs, empty states'],
    p:['Здесь же таблица, пустое состояние, удаление с вводом названия, загрузка, контекстное меню и шторка для телефона.',
       'Also here: the table, the empty state, deletion that asks you to type the name, loading, the context menu and the phone bottom sheet.']},
    rise('s3',2,[[72,282,580,250],[670,282,580,228],[1268,282,580,283],[72,550,580,247],[670,528,580,269],[1268,583,580,214]],'#fff',1000,600),
    {acts:[mk(5400,[{r:[1268,282,580,283]}])]}),
   {scene:'files',cam:filesCam,start:function(A){var b=A.body('files');b.classList.add('lib','still');b.querySelectorAll('.ds-file').forEach(function(e){e.classList.add('same');});count(A,A.L(['30 файлов на одной библиотеке','30 files on one library']));},
    k:['Итог','Outcome'],h:['Все файлы на одной библиотеке','Every file on one library'],
    p:['Библиотеки опубликованы, все файлы переведены, и правки быстро доходят до каждого. В системе 2 темы, 50 базовых компонентов и больше 2700 вариантов.',
       'The libraries are published, every file has been moved over, and a change reaches all of them quickly. The system has 2 themes, 50 base components and over 2700 variants.']}
  ]};

  /* =====================================================================
     4. Пульт оператора
     ===================================================================== */
  /* восемь вкладок по оборудованию (названия скрыты) превращаются в пять разделов по задачам */
  function buildTabs(box,A){
    var L=A.L,dock=A.mode()==='dock';
    box.appendChild(A.div('to-cap',L(['СХЕМА: СТРУКТУРА','SKETCH: STRUCTURE']),dock?'left:520px;top:20px':'left:160px;top:200px'));
    box.appendChild(A.div('pt-lbl pt-l1',L(['8 вкладок по оборудованию','8 tabs, one per piece of equipment']),dock?A.at(520,80,880,40):A.at(160,270,1600,40)));
    for(var n=0;n<8;n++){
      var r=dock?[520+(n%2)*450,140+Math.floor(n/2)*90,430,70]:[160+n*202,330,186,90];
      var d=A.div('pt-tab','<i></i>',A.at(r[0],r[1],r[2],r[3]));d.style.animationDelay=(n*110)+'ms';box.appendChild(d);
    }
    box.appendChild(A.div('pt-lbl pt-l2',L(['5 разделов по задачам','5 sections, one per task']),dock?A.at(520,540,880,40):A.at(160,600,1600,40)));
    [['Обзор','Overview'],['Станции','Stations'],['События','Events'],['Анализ','Analysis'],['Настройки','Settings']].forEach(function(s,n){
      var r=dock?[520,600+n*92,880,76]:[230+n*296,660,276,130];
      box.appendChild(A.div('pt-sec',L(s),A.at(r[0],r[1],r[2],r[3])));
    });
  }
  function sec(t,n){return [t,function(A){var b=A.body('tabs');b.classList.add('merge');b.querySelectorAll('.pt-sec')[n].classList.add('in');}];}
  function value(A,v){var d=A.fx('s3').querySelector('.pt-val');d.textContent=A.L([v,v.replace(',','.')]);d.classList.remove('bump');void d.offsetWidth;d.classList.add('bump');}
  var PBG='#272e38',PCARD='#3b424c';
  var panel={
   name:['Пульт оператора','Operator panel'],zoom:1.6,src:['panel-1','panel-2','panel-7','panel-8'],sketch:{tabs:buildTabs},
   steps:[
   {scene:'s1',cam:FULL,
    k:['Проект','Project'],h:['Пульт насосной станции','A pumping station panel'],
    p:['Заказчик попросил сделать интерфейс красивее. Я перерисовал готовые экраны, но оказалось, что переделывать нужно весь UX и рассчитывать его на молодых специалистов.',
       'The client asked me to make the interface look better. I redrew the existing screens, but it turned out the whole UX had to change to suit younger specialists.']},
   {scene:'tabs',cam:function(mode){return mode==='dock'?[500,0,920,1080]:[130,180,1660,640];},
    k:['Структура','Structure'],h:['Пять разделов вместо восьми вкладок','Five sections instead of eight tabs'],
    p:['Вкладки были по оборудованию. Я разобрался, как работает станция, и собрал разделы по задачам человека за пультом.',
       'The tabs followed the equipment. I worked out how the station runs and grouped the sections by what the person at the panel has to do.'],
    acts:[sec(2600,0),sec(3000,1),sec(3400,2),sec(3800,3),sec(4200,4)]},
   mix({scene:'s1',cam:[660,150,1230,840],m:[1321,192,532,620],
    k:['Аварии','Alarms'],h:['Всё срочное в одном месте','Everything urgent in one place'],
    p:['Справа стоит список того, что требует внимания. Из него можно сразу открыть насос или квитировать аварию, то есть отметить, что её увидели.',
       'On the right is the list of what needs attention. From there you can open the pump or acknowledge the alarm right away.']},
    rise('s1',0,[[1342,258,490,175],[1342,448,490,122],[1342,585,490,122]],PCARD,1000,1300,'right'),
    {acts:[cur(4800,1250,520,true),cur(5200,1432,390),hit(6400,function(A){A.mark([{r:[1358,372,148,44],en:[1358,372,118,44]}]);})]}),
   {scene:'s1',cam:[40,160,1270,680],m:[680,170,620,520],
    k:['Цвет','Color'],h:['Заметно только отклонение','Only deviations stand out'],
    p:['Значения крупные и спокойные, а красный и жёлтый появляются там, где что-то отличается от нормы. Поэтому проблему видно сразу.',
       'Values are large and calm, and red and amber appear where something is off. That is why a problem is seen at once.'],
    acts:[mk(1600,[{r:[908,454,178,126]}]),mk(3200,[{r:[908,454,178,126]},{r:[692,192,295,172]}]),mk(4800,[{r:[908,454,178,126]},{r:[692,192,295,172]},{r:[712,606,570,42]}])]},
   mix({scene:'s2',cam:[660,170,1220,800],m:[1257,192,596,769],
    k:['Насос','Pump'],h:['Что случилось и что проверить','What happened and what to check'],
    p:['Карточка насоса начинается с того, что случилось и что проверить. Ниже режим, уставка и сброс аварии.',
       'The pump card starts with what happened and what to check. Mode, setpoint and alarm reset come below.']},
    {acts:[mk(1500,[{r:[1282,268,547,166],en:[1282,268,547,143]}]),mk(3400,[{r:[1282,480,547,58],en:[1282,457,547,58]}]),mk(5000,[{r:[1282,553,547,112],en:[1282,530,547,112]}]),
      cur(6000,1180,900,true),cur(6300,1420,818),mk(6600,[{r:[1282,788,268,56],en:[1282,765,268,56]}])]}),
   mix({scene:'s2',cam:[60,200,1200,620],m:[88,540,560,280],
    k:['Причина','Cause'],h:['Видно, что за чем произошло','You can see what led to what'],
    p:['Давление за час и события станции стоят рядом. По ним видно, что давление начало падать, когда остановился насос Н5.',
       'Pressure for the last hour and the station events sit side by side. They show the pressure started to fall when pump P5 stopped.']},
    {start:function(A){A.add('s2','tf-cover tf-wipe',[100,600,530,156],'background:#262d37');},
     acts:[mk(5200,[{r:[88,553,555,249]},{r:[660,553,555,207]}])]}),
   {scene:'s3',cam:[80,340,1760,400],m:[96,362,832,357],
    k:['Управление','Input'],h:['И пальцем, и мышью','By finger and by mouse'],
    p:['Один и тот же параметр на сенсорном экране меняют крупными кнопками, а на компьютере колесом и клавишами. Значение применяется только по кнопке.',
       'The same setting is changed with large buttons on a touch screen, or with the wheel and keys on a computer. It applies only after you confirm.'],
    start:function(A){A.add('s3','pt-val',[428,428,122,96],'',A.L(['4,0','4.0']));},
    acts:[cur(1400,700,640,true),cur(1800,866,476),hit(2800,function(A){value(A,'4,5');}),hit(3900,function(A){value(A,'5,0');}),
      cur(4700,710,660),hit(5700,function(A){A.mark([{r:[518,622,385,72]}]);}),mk(7200,[{r:[992,416,832,248]}])]},
   mix({scene:'s4',cam:[60,260,1800,560],m:[72,273,774,535],
    k:['События','Events'],h:['Что было за смену','What happened on the shift'],
    p:['Сверху стоит то, что требует действия, а ниже уже обработанные события. На графике отмечен момент аварийной остановки.',
       'Events that need action are at the top, and handled ones are below. The chart marks the moment of the emergency stop.']},
    rise('s4',3,[[96,386,725,81],[96,481,725,81],[96,612,725,47],[96,674,725,47],[96,736,725,47]],'#f2f3f7',900,420),
    {start:function(A){A.add('s4','tf-cover tf-wipe',[912,355,909,322],'background:#fff');}}),
   {scene:'s1',cam:FULL,
    k:['Итог','Outcome'],h:['Новый дизайн приняли','The new design was accepted'],
    p:['Его одобрили все. Вместо восьми вкладок по оборудованию теперь пять разделов по задачам.',
       'Everyone approved it. Eight tabs organized by equipment became five sections organized by tasks.']}
  ]};

  /* =====================================================================
     5. Чат-бот
     ===================================================================== */
  var chat={
   name:['Чат-бот','Chatbot'],zoom:1.6,src:['chatbot-1','chatbot-2','chatbot-3','chatbot-4','chatbot-5','chatbot-6','chatbot-7','chatbot-8'],
   steps:[
   {scene:'s1',cam:FULL,
    k:['Задача','Task'],h:['Помощник для инвестиционного блока','An assistant for the investment unit'],
    p:['Сотрудники не технические специалисты, а данные лежат в разных системах. Бот отвечает на вопросы, называет источники и собирает отчёты.',
       'The staff are not technical people, and the data sits in different systems. The bot answers questions, names its sources and builds reports.']},
   mix({scene:'s1',cam:[420,90,1380,740],m:[600,100,1030,700],
    k:['Уточнение','Clarification'],h:['Бот переспрашивает','The bot asks first'],
    p:['Объект есть в двух проектах, поэтому бот сначала спрашивает, по какому смотреть, и только потом отвечает. Этапы ответа свёрнуты в одну строку.',
       'The object exists in two projects, so the bot first asks which one to check and only then answers. The answer steps are folded into one line.']},
    rise('s1',0,[[1236,112,388,54],[602,176,884,72],[1478,258,146,52],[602,324,342,50],[602,386,884,372]],'#fff',900,1100),
    {acts:[mk(7000,[{r:[606,328,332,42]}])]}),
   {scene:'s1',cam:[132,22,1656,1036],m:[1304,22,484,1036],
    k:['Источники','Sources'],h:['Ответ можно проверить','The answer can be checked'],
    p:['Под ответом стоят источники. Нажатие открывает документ сбоку, и нужный пункт в нём подсвечен.',
       'Sources sit under the answer. A click opens the document at the side with the relevant clause highlighted.'],
    acts:[mk(1400,[{r:[636,648,420,52]}]),cur(1800,1100,820,true),cur(2200,760,664),
      hit(3300,function(A){A.mark([]);A.add('s1','tf-shade',[132,22,1656,1036]);A.slice('s1',1,[1304,22,484,1036],'right');}),
      mk(5200,[{r:[1332,284,428,98]}]),cur(6200,1708,1018)]},
   mix({scene:'s3',cam:[420,90,1380,930],m:[600,590,1030,460],
    k:['Отчёт','Report'],h:['Варианты стоят над полем','Options sit above the input'],
    p:['Отчёт собирается по шагам. Варианты ответа вынесены в строку над полем ввода, чтобы в переписке оставался только текст.',
       'A report is built step by step. Answer options sit in a panel above the input, so the conversation itself stays plain text.']},
    rise('s3',2,[[606,600,1012,304]],'#fff',1400,0),
    {acts:[mk(2800,[{r:[606,600,1012,300]}]),cur(4600,1300,760,true),cur(5000,1506,873),hit(6200,function(A){A.mark([{r:[1414,858,186,30]}]);})]}),
   {scene:'s4',cam:[420,22,1380,800],m:[600,60,1180,520],
    k:['Отчёт','Report'],h:['Бот сообщает, что отчёт готов','The bot tells you it is ready'],
    p:['Главные цифры бот пишет прямо в ответе и прикладывает к нему файл. Когда отчёт готов, приходит уведомление.',
       'The bot puts the key figures into the answer and attaches the file. When the report is ready, a notification comes.'],
    start:function(A){A.cover('s4',[1312,102,458,164],'#fff');},
    acts:[mk(1500,[{r:[606,244,872,100]}]),mk(3200,[{r:[628,358,828,76]}]),[4600,function(A){A.mark([]);A.slice('s4',3,[1312,102,458,164],'right');}],mk(5800,[{r:[1320,110,440,146]}])]},
   mix({scene:'s5',cam:[420,200,1380,720],m:[600,320,1030,580],
    k:['Расхождение','Conflict'],h:['Когда данные расходятся','When sources disagree'],
    p:['Если в двух системах разные цифры, бот говорит об этом, показывает обе и просит выбрать, какой источник считать верным.',
       'If two systems give different figures, the bot says so, shows both and asks which source to trust.']},
    rise('s5',4,[[606,668,1012,232]],'#fff',3000,0),
    {acts:[mk(1400,[{r:[628,330,828,128]}]),mk(4400,[{r:[624,720,480,124]},{r:[1118,720,482,124]}]),cur(5600,1500,940,true),cur(6000,1490,873),hit(7000,function(A){A.mark([{r:[1374,860,226,26],en:[1451,860,149,26]}]);})]}),
   mix({scene:'s6',cam:[420,90,1380,640],m:[600,100,900,640],
    k:['Таблицы','Tables'],h:['Ответ таблицей','An answer as a table'],
    p:['Когда данных много, ответ приходит таблицей, а под ней стоят те же источники.',
       'When there is a lot of data, the answer comes as a table, with the same kind of sources under it.']},
    rise('s6',5,[[626,330,830,46],[626,376,830,44],[626,420,830,44],[626,464,830,62],[626,526,830,46],[628,612,452,80]],'#fff',1100,420)),
   {scene:'s7',cam:FULL,
    k:['Тема','Theme'],h:['Светлая и тёмная','Light and dark'],
    p:['Стиль сайта заказчика я перенёс в токены, поэтому чат выглядит как остальные его сервисы. На тех же токенах сделана и тёмная тема.',
       'I moved the client\'s site style into tokens, so the chat looks like their other services. The dark theme is built on the same tokens.'],
    start:function(A){A.slice('s7',5,FULL,'gone');}},
   {scene:'s8',cam:[150,40,1620,1000],m:[736,52,448,976],
    k:['Телефон','Phone'],h:['Планшет и телефон','Tablet and phone'],
    p:['Есть версии для планшета и телефона. На телефоне источник открывается шторкой снизу, а широкая таблица сокращается до двух столбцов со ссылкой на полную.',
       'There are tablet and phone versions. On a phone the source opens as a bottom sheet, and a wide table shrinks to two columns with a link to the full one.'],
    start:function(A){A.cover('s8',[736,188,448,838],'#959595');},
    acts:[[1500,function(A){A.slice('s8',7,[736,188,448,838],'up','border-radius:0 0 40px 40px');}],mk(3600,[{r:[764,284,392,110],en:[764,284,392,80]}]),mk(5400,[{r:[1332,392,374,304]}])]},
   {scene:'s1',cam:FULL,
    k:['Итог','Outcome'],h:['Чат-бот уже работает','The chatbot is live'],
    p:['В компании им активно пользуются. Я нарисовал больше 35 экранов и три сквозных сценария на базе Ant Design.',
       'It is actively used across the company. I designed more than 35 screens and three end-to-end scenarios on top of Ant Design.']}
  ]};

  /* =====================================================================
     6. Автотесты
     ===================================================================== */
  /* кусок картинки n из места (sx,sy) ставится в другое место: на телефоне так сближаются далёкие колонки */
  function paste(A,k,n,r,sx,sy,css){return A.add(k,'tf-cover',r,'background:url('+A.src(n)+') '+(-sx)+'px '+(-sy)+'px/1920px 1080px no-repeat'+(css?';'+css:''));}
  function dock(A){return A.mode()==='dock';}
  /* часть анимации только для широкого экрана или только для телефона */
  function when(isDock,part){
    return {start:function(A){if(dock(A)===isDock&&part.start)part.start(A);},
      acts:(part.acts||[]).map(function(a){return [a[0],function(A){if(dock(A)===isDock)a[1](A);}];})};
  }
  var PHONES=[[216,72,432,936],[744,72,432,936],[1272,72,432,936]];
  /* запуск сценария: статусы, поля, лог и ошибка появляются по ходу */
  function runStart(A){
    var L=A.L,W='#fff',G='#f2f3f7';
    A.cover('s1',L([[538,86,68,30],[432,86,76,30]]),W);
    [[880,196],[880,248],[880,300],[870,392],[870,442],[870,492],[880,556]].forEach(function(q){A.cover('s1',[q[0],q[1],66,26],W);});
    A.cover('s1',[864,684,84,26],W);
    A.add('s1','tf-cover at-wait',[338,596,623,72],'','<div><b>6</b><span>'+L(['Сравнить текст','Compare text'])+'</span><em>'+L(['Итого','Total'])+'</em></div>');
    A.cover('s1',[1050,364,300,22],G);A.cover('s1',[1050,427,300,22],G);A.cover('s1',[1040,465,236,56],G,8);
    A.add('s1','tf-cover at-total',[1537,554,324,49],'','<span>'+L(['Итого','Total'])+'</span><b>'+L(['3 980 ₽','$39.80'])+'</b>');
    A.cover('s1',[1012,980,880,76],G);A.cover('s1',[1820,956,70,22],G);
    A.add('s1','tf-cover at-url',[1070,188,300,24],'','shop.example/cart');
    A.add('s1','tf-cover at-cart',[1002,222,896,700],'','<b>'+L(['Магазин','Shop'])+'</b><h5>'+L(['Корзина','Cart'])+'</h5><i></i><i></i><u>'+L(['Оформить','Checkout'])+'</u>');
    A.add('s1','tf-cover at-now',[336,182,627,52],'opacity:0');
  }
  function ok(t,row,fn){return [t,function(A){
    var q=[[880,196],[880,248],[880,300],[870,392],[870,442],[870,492],[880,556]][row];
    A.slice('s1',0,[q[0],q[1],66,26],'pop');if(fn)fn(A);
  }];}
  function now(t,y,x,w,h){return [t,function(A){var d=A.fx('s1').querySelector('.at-now');d.style.cssText=A.at(x||336,y,w||627,h||52);}];}
  function drop(A,cls){A.fx('s1').querySelectorAll(cls).forEach(function(d){d.classList.add('at-gone');});}
  var autotests={
   name:['Автотесты','Autotests'],zoom:1.6,src:['autotests-1','autotests-2','autotests-3','autotests-4','autotests-5'],
   steps:[
   {scene:'s1',cam:FULL,
    k:['Раздел','Section'],h:['Проверка сайта без кода','Checking a site without code'],
    p:['Слева лежат сценарии, в середине стоят шаги выбранного сценария, а справа эмулятор показывает проверяемую страницу.',
       'Scenarios are on the left, the steps of the chosen one are in the middle, and the emulator on the right shows the page being checked.']},
   {scene:'s1',cam:[330,130,1020,540],m:[560,140,770,500],
    k:['Шаги','Steps'],h:['Сценарий собирается из шагов','A scenario is built from steps'],
    p:['Кнопка открывает список шагов: нажать, вставить текст, подождать, сравнить. Всего их двадцать видов, поэтому они разложены по группам и есть поиск.',
       'The button opens a list of steps: click, paste text, wait, compare. There are twenty kinds in all, so they are sorted into groups and can be searched.'],
    acts:[cur(900,1180,560,true),cur(1200,905,161),
      hit(2300,function(A){A.slice('s1',1,[560,186,760,446],'pop','border-radius:16px;box-shadow:0 10px 40px rgba(20,24,33,.22)');}),
      cur(3400,700,305),mk(5000,[{r:[576,262,358,326]},{r:[946,262,358,356]}]),mk(7200,[{r:[576,202,728,40]}])]},
   {scene:'s1',cam:[330,60,1580,1010],m:[330,140,640,590],
    k:['Запуск','Run'],h:['Шаги выполняются по очереди','Steps run one after another'],
    p:['Во время запуска у каждого шага появляется время и отметка. В эмуляторе в этот момент видно, что происходит на странице.',
       'During a run every step gets its time and a check mark. At the same moment the emulator shows what is happening on the page.'],
    start:runStart,
    acts:[[900,function(A){A.cursor(1600,240,true);}],[1100,function(A){A.cursor(A.L([1807,1833]),92);}],hit(2100),
      now(2500,182),ok(3000,0),now(3100,234),ok(3600,1),now(3700,286),
      ok(4300,2,function(A){drop(A,'.at-cart,.at-url');}),
      now(4600,378,360,591),ok(5200,3,function(A){A.slice('s1',0,[1050,364,300,22],'fade');}),
      now(5300,428,360,591),ok(5900,4,function(A){A.slice('s1',0,[1050,427,300,22],'fade');}),
      now(6000,478,360,591),ok(6500,5,function(A){A.slice('s1',0,[1012,980,880,25],'fade');}),
      now(6600,542),ok(7100,6,function(A){A.slice('s1',0,[1040,465,236,56],'fade');A.slice('s1',0,[1012,1005,880,25],'fade');}),
      now(7200,594,336,627,76),
      [9000,function(A){
        drop(A,'.at-wait,.at-total,.at-now');
        A.slice('s1',0,[338,596,623,72],'pop');A.slice('s1',0,[1537,554,324,49],'pop');A.slice('s1',0,[864,684,84,26],'fade');
        A.slice('s1',0,[1012,1030,880,26],'fade');A.slice('s1',0,[1820,956,70,22],'fade');
        A.slice('s1',0,A.L([[538,86,68,30],[432,86,76,30]]),'pop');
      }]]},
   {scene:'s1',cam:[330,300,1580,770],m:[330,540,640,190],
    k:['Ошибка','Failure'],h:['Видно, где тест остановился','You can see where the test stopped'],
    p:['Под упавшим шагом написано, какой текст ожидали и какой оказался на странице. В эмуляторе видно это же место, а в логе есть время ошибки.',
       'Under the failed step it says which text was expected and which one was on the page. The emulator shows the same place, and the log has the time of the failure.'],
    acts:[mk(1300,[{r:[340,598,619,68]}]),mk(3300,[{r:[340,598,619,68]},{r:[1539,556,320,45]}]),mk(5300,[{r:[340,598,619,68]},{r:[1539,556,320,45]},{r:[1012,1030,360,24]}])]},
   mix({scene:'s3',cam:[320,130,620,460],m:[330,140,600,450],
    k:['Тесты API','API tests'],h:['Два подключения в сценарии','Two connections in one scenario'],
    p:['Один сценарий может обращаться к сервису заказов и к сервису оплаты. У каждого запроса подписано, через какое подключение он идёт.',
       'One scenario can call both the orders service and the payments service. Every request is labeled with the connection it goes through.']},
    rise('s3',2,[0,1,2,3,4,5].map(function(n){return [340,186+n*54,579,46];}),'#fff',900,380),
    {acts:[mk(4200,[0,2,4].map(function(n){return {r:[838,197+n*54,44,24]};})),mk(6400,[1,3,5].map(function(n){return {r:[838,197+n*54,44,24]};}))]}),
   mix({scene:'s4',cam:[330,140,1580,790],m:[344,200,710,470],
    k:['Дашборд','Dashboard'],h:['Результаты по браузерам','Results by browser'],
    p:['Каждый тест запускается в нескольких браузерах, и результаты стоят рядом. «Оформление заказа» упало везде, а «Промокод» только в Safari.',
       'Each test runs in several browsers, and the results sit side by side. Checkout failed everywhere, and Promo code failed only in Safari.'],
    start:function(A){if(dock(A))paste(A,'s4',3,[620,201,430,716],1085,201);}},
    when(false,rise('s4',3,[0,1,2,3,4,5,6,7,8,9,10,11].map(function(n){return [1086,247+n*56,434,52,n===2?'#fff7f5':'#fff'];}),'#fff',900,170,'fade')),
    {acts:[[3900,function(A){A.mark([{r:dock(A)?[345,358,706,53]:[345,358,1549,53]}]);}],
      [6100,function(A){var d=dock(A)?465:0;A.mark([{r:[361,482,150,30]},{r:[1425-d,484,64,25]}]);}]]}),
   mix({scene:'s5',cam:[180,50,1560,980],m:[744,72,432,936],
    k:['Телефон','Phone'],h:['Посмотреть и запустить','View and run'],
    p:['Версия для телефона пока есть только в макетах. На телефоне можно посмотреть, где упал тест, и запустить его ещё раз, но не изменить.',
       'The phone version exists only in mockups so far. On a phone you can see where a test failed and run it again, but not edit it.']},
    rise('s5',4,PHONES,'#f2f3f7',800,450),
    {acts:[mk(3400,[{r:[764,494,392,79]}]),mk(5400,[{r:[764,932,392,48]}])]}),
   {scene:'s4',cam:FULL,
    k:['Итог','Outcome'],h:['Автотестами пользуются','People use the autotests'],
    p:['Раздел работает в продукте. Сценарий собирают без кода, а после запуска сразу видно, в каком браузере и на каком шаге он упал.',
       'The section is live in the product. A scenario is built without code, and after a run you can see at once which browser and which step failed.']}
  ]};

  /* =====================================================================
     7. Вики
     ===================================================================== */
  /* прежняя панель с обрезанными вкладками и семь вариантов замены */
  function buildPanels(box,A){
    var L=A.L,d=dock(A);
    var lab=d?[[520,16],[520,560]]:[[140,190],[680,190]];
    box.appendChild(A.div('to-cap',L(['СХЕМА: КАК БЫЛО','SKETCH: BEFORE']),'left:'+lab[0][0]+'px;top:'+lab[0][1]+'px'));
    box.appendChild(A.div('to-cap wk-cap2',L(['7 ВАРИАНТОВ','7 VERSIONS']),'left:'+lab[1][0]+'px;top:'+lab[1][1]+'px'));
    var bars='';for(var b=0;b<(d?3:7);b++)bars+='<i style="width:'+[70,54,62,40,58,48,66][b]+'%"></i>';
    var tabs=L([['Карта п…','Привяз…','API','Базы да…','Очеред…'],['Project…','Linked…','API','Databa…','Queues']]);
    box.appendChild(A.div('wk-old','<h4>'+L(['Привязанные методы','Linked methods'])+'</h4>'+bars+'<nav>'+tabs.map(function(q,n){return '<span'+(n===1?' class="sel"':'')+'>'+q+'</span>';}).join('')+'</nav>',d?A.at(520,66,880,450):A.at(140,250,460,620)));
    /* где в каждом варианте стоит переключатель, в процентах от карточки */
    var V=[[[8,84,28,10],[40,84,11,10],[53,84,11,10],[66,84,11,10],[79,84,11,10]],
      [[82,8,12,11],[82,23,12,11],[82,38,12,11],[82,53,12,11],[82,68,12,11]],
      [[8,8,84,13]],[[8,82,40,12],[52,82,40,12]],
      [[8,8,84,9],[8,20,84,9],[8,58,84,9],[8,70,84,9],[8,82,84,9]],
      [[8,84,26,10],[37,84,26,10],[66,84,16,10],[85,84,8,10]],
      [[6,8,34,9],[6,21,34,9],[6,34,34,9],[6,47,34,9],[6,60,34,9]]];
    V.forEach(function(v,n){
      var c=n%4,r=Math.floor(n/4),q=d?[520+c*225,612+r*226,205,206]:[680+c*268,250+r*320,240,300];
      box.appendChild(A.div('wk-var'+(n===1?' best':''),v.map(function(z){return '<u style="left:'+z[0]+'%;top:'+z[1]+'%;width:'+z[2]+'%;height:'+z[3]+'%"></u>';}).join(''),A.at(q[0],q[1],q[2],q[3])));
    });
  }
  function variant(t,n){return [t,function(A){A.body('panels').querySelectorAll('.wk-var')[n].classList.add('in');}];}
  var LINES=[[705,326,585,31],[1309,326,585,31],[1309,390,585,31],[705,605,585,31],[1309,605,585,31]];
  var wiki={
   name:['Вики','Wiki'],zoom:1.6,src:['wiki-1','wiki-2','wiki-3','wiki-4','wiki-5','wiki-6'],sketch:{panels:buildPanels},
   steps:[
   {scene:'s1',cam:FULL,
    k:['Раздел','Section'],h:['Описание проекта в одном месте','The project described in one place'],
    p:['В вики лежат сервисы, методы, экраны, базы данных и очереди проекта. Слева открывается нужный сервис, а в середине описан выбранный метод.',
       'The wiki holds the services, methods, screens, databases and queues of a project. You open a service on the left and read about the chosen method in the middle.']},
   mix({scene:'s1',cam:[590,140,950,710],m:[590,140,570,710],
    k:['Метод','Method'],h:['Всё о методе на одной странице','Everything about a method on one page'],
    p:['Сначала идут параметры и ответ. Ниже стоят ссылки на экран, базу данных и очередь, с которыми метод связан.',
       'Parameters and the response come first. Below are links to the screen, the database and the queue the method is connected to.']},
    rise('s1',0,[[604,288,916,250],[604,597,916,146],[604,802,417,36]],'#fff',900,900),
    {acts:[mk(4800,[{r:[604,802,417,36],en:[604,802,342,36]}])]}),
   {scene:'panels',cam:function(mode){return mode==='dock'?[500,0,920,1080]:[110,170,1670,730];},
    k:['Проблема','Problem'],h:['Названия вкладок обрезались','Tab names were cut off'],
    p:['Разделы переключались вкладками внизу панели, и названия туда не помещались. Я нарисовал семь вариантов, из них выбрали полосу с иконками у правого края.',
       'You switched sections with tabs at the bottom of the panel, and their names did not fit. I drew seven versions, and the icon strip at the right edge was chosen.'],
    acts:[[1200,function(A){A.body('panels').classList.add('cut');}],[3200,function(A){A.body('panels').classList.add('vars');}]]
      .concat([0,1,2,3,4,5,6].map(function(n){return variant(3400+n*330,n);}),[[6800,function(A){A.body('panels').classList.add('pick');}]])},
   {scene:'s1',cam:[1080,60,840,520],m:[1480,60,440,420],
    k:['Решение','Solution'],h:['Полоса с иконками справа','An icon strip on the right'],
    p:['Панель переключается нажатием на иконку, а полное название раздела стоит в заголовке панели.',
       'You switch the panel by clicking an icon, and the full name of the section stands in the panel header.'],
    acts:[mk(1300,[{r:[1868,132,50,230]}]),cur(2400,1740,470,true),cur(2700,1893,202),
      hit(3800,function(A){A.mark([]);A.slice('s1',2,[1545,128,375,952],'fade');}),mk(4900,[{r:[1555,142,200,28]}]),
      cur(6400,1893,294),hit(7500,function(A){A.mark([]);A.slice('s1',0,[1545,128,375,952],'fade');}),mk(8500,[{r:[1555,142,140,28]}])]},
   mix({scene:'s4',cam:[170,90,1580,900],m:[720,100,480,480],
    k:['Панели','Panels'],h:['Одна полоса на всех экранах','The same strip on every screen'],
    p:['Карта проекта, методы и базы данных открываются в одном и том же месте. Полосу с иконками я перенёс на все экраны вики.',
       'The project map, methods and databases open in the same place. I moved the icon strip to every wiki screen.']},
    rise('s4',3,[[170,90,500,910],[710,90,500,910],[1250,90,500,910]],'#f2f3f7',800,650)),
   mix({scene:'s2',cam:[690,140,1220,600],m:[700,150,650,500],
    k:['Версии','Versions'],h:['Что изменилось между версиями','What changed between versions'],
    p:['Две версии сервиса стоят рядом. Убранное отмечено красным, добавленное зелёным, а внизу написано, на каких экранах вызывается метод.',
       'Two versions of a service sit side by side. Removed lines are red, added ones are green, and a note below says which screens call the method.'],
    start:function(A){if(dock(A)){A.cover('s2',[1000,232,905,425],'#fff');paste(A,'s2',1,[1010,236,340,196],1308,236);paste(A,'s2',1,[1010,483,340,164],1308,483);}}},
    when(false,rise('s2',1,LINES,'#fff',1200,700,'left')),
    {acts:[[5200,function(A){A.mark([{r:dock(A)?[705,326,645,31]:[704,670,1192,50]}]);}]]}),
   mix({scene:'s3',cam:[350,150,1560,720],m:[740,260,700,590],
    k:['Экраны','Screens'],h:['Методы привязаны к экранам','Methods are attached to screens'],
    p:['Экраны лежат на холсте в том порядке, в котором их видит покупатель. Под каждым подписано, какие методы, базы и очереди он использует.',
       'Screens lie on a canvas in the order a customer sees them. Under each one are the methods, databases and queues it uses.']},
    rise('s3',2,[[380,718,94,32],[766,718,172,32],[1152,718,149,32],[1152,760,133,32],[1152,802,149,32]],'#f7f8fa',1200,450,'pop'),
    {acts:[mk(4800,[{r:[1152,718,149,116]}]),[6600,function(A){A.mark([{r:dock(A)?[766,718,172,32]:[1546,186,318,276]}]);}]]}),
   {scene:'s5',cam:[490,140,1420,740],m:[500,200,590,570],
    k:['Доступы','Access'],h:['Право на правку включает просмотр','Edit rights turn on viewing'],
    p:['Менять описание, не видя его, нельзя. Поэтому, когда сотруднику разрешают редактирование, просмотр включается сам.',
       'Nobody can edit a description they cannot see. So when a person is allowed to edit, viewing turns on by itself.'],
    start:function(A){if(dock(A))paste(A,'s5',4,[760,205,330,561],1500,205);},
    acts:[[900,function(A){A.cursor(dock(A)?940:1400,600,true);}],[1200,function(A){A.cursor(dock(A)?975:1715,732);}],
      hit(2300,function(A){var d=dock(A)?740:0;paste(A,'s5',4,[1701-d,718,28,28],1701,270);}),
      [3000,function(A){var d=dock(A)?740:0;paste(A,'s5',4,[1515-d,718,28,28],1515,270);}],
      [4200,function(A){A.mark([{r:dock(A)?[506,703,582,60]:[506,703,1388,60]}]);}]]},
   {scene:'s6',cam:[180,50,1560,980],m:[1272,72,432,936],
    k:['Телефон','Phone'],h:['Те же разделы в шторке','The same sections in a sheet'],
    p:['На телефоне для полосы с иконками нет места, поэтому разделы открываются шторкой снизу, и названия в ней видны целиком.',
       'A phone has no room for the icon strip, so the sections open as a sheet from the bottom, with their names shown in full.'],
    start:function(A){A.cover('s6',[1272,560,432,448],'#96979b;border-radius:0 0 48px 48px');},
    acts:[[1600,function(A){A.slice('s6',5,[1272,584,432,424],'up','border-radius:20px 20px 48px 48px');}],mk(3600,[{r:[1282,660,412,290]}])]},
   {scene:'s1',cam:FULL,
    k:['Итог','Outcome'],h:['Вики работает в продукте','The wiki is live'],
    p:['Ей пользуются, и названия разделов в новой панели больше не обрезаются. Экраны есть для компьютера, планшета и телефона.',
       'People use it, and section names in the new panel are no longer cut off. There are screens for desktop, tablet and phone.']}
  ]};

  /* =====================================================================
     8. Админка
     ===================================================================== */
  /* галочка «Только непрочитанные»: на телефоне она придвинута к доске */
  function unread(A){return dock(A)?A.L([664,662]):A.L([1714,1792]);}
  var admin={
   name:['Админка','Admin panel'],zoom:1.6,src:['admin-1','admin-2','admin-3','admin-4','admin-5'],
   steps:[
   {scene:'s1',cam:FULL,
    k:['Раздел','Section'],h:['Место, где ведут клиентов','Where clients are managed'],
    p:['Зарегистрироваться в продукте самому нельзя. Клиент оставляет заявку, а дальше менеджер ведёт его в админке.',
       'You cannot sign up for the product on your own. A client leaves a request, and a manager takes it from there in the admin panel.']},
   mix({scene:'s2',cam:[260,140,1130,630],m:[268,200,680,565],
    k:['Заявки','Requests'],h:['Сначала приходит заявка','It starts with a request'],
    p:['В списке стоят заявки на регистрацию и просьбы увеличить лимиты. Четыре статуса показывают, что сейчас с каждой из них.',
       'The list holds sign-up requests and requests for higher limits. Four statuses show where each of them stands.'],
    start:function(A){if(dock(A))paste(A,'s2',1,[780,204,162,558],1215,204);}},
    when(false,rise('s2',1,[0,1,2,3,4,5,6,7].map(function(n){return [274,250+n*64,1100,61,n===5?'#e3eefd':'#fff'];}),'#fff',900,260)),
    {acts:[[4000,function(A){var w=dock(A)?668:1102;A.mark([{r:[273,377,w,63]},{r:[273,697,w,63]}]);}],
      [6000,function(A){A.mark([{r:dock(A)?[786,254,122,500]:[1221,254,122,500]}]);}]]}),
   mix({scene:'s2',cam:[1180,130,740,540],m:[1405,140,510,520],
    k:['Отказ','Rejection'],h:['Отказать без причины нельзя','A rejection needs a reason'],
    p:['Если менеджер отклоняет заявку, он обязательно пишет почему. Причина и вся история решения остаются в карточке заявки.',
       'If a manager rejects a request, they have to write why. The reason and the whole history of the decision stay in the request card.']},
    rise('s2',1,[[1425,433,471,98]],'#fff',1700,0),
    {acts:[mk(2900,[{r:[1425,433,471,98]}]),mk(5200,[{r:[1425,550,471,104]}])]}),
   mix({scene:'s1',cam:[680,140,1230,640],m:[684,140,610,640],
    k:['Клиент','Client'],h:['Вся работа с клиентом на одном экране','Everything about a client on one screen'],
    p:['Тариф, лимиты, деньги и контакты собраны в одной карточке. Лимиты, которые почти закончились, выделены цветом.',
       'The plan, limits, money and contacts are gathered in one card. Limits that have almost run out are marked with color.']},
    rise('s1',0,[[692,228,592,257],[1304,228,592,193],[692,505,592,269],[1304,505,592,217]],'#fff',900,600),
    {acts:[mk(4600,[{r:[713,286,550,36]},{r:[713,382,550,36]}])]}),
   {scene:'s3',cam:[600,200,720,580],m:[676,228,568,525],
    k:['Бухгалтерия','Accounting'],h:['Видно, каким станет баланс','You can see the new balance'],
    p:['В бухгалтерии стоят пополнения и списания по всем клиентам. Когда баланс меняют вручную, окно сразу показывает, сколько было и сколько станет.',
       'Accounting shows top-ups and charges for all clients. When a balance is changed by hand, the window shows the amount before and after right away.'],
    start:function(A){A.cover('s3',[714,408,200,20],'#f2f3f7');A.cover('s3',[703,597,514,69],'#fff');},
    acts:[cur(900,1120,560,true),cur(1200,800,418),hit(2200,function(A){A.slice('s3',2,[714,408,200,20],'fade');}),
      [3000,function(A){A.slice('s3',2,[703,597,514,69],'up');}],mk(4000,[{r:[704,598,512,67]}]),[5600,function(A){A.cursor(A.L([1126,1153]),710);}]]},
   {scene:'s4',cam:[250,60,1670,600],m:[560,60,580,440],
    k:['Поддержка','Support'],h:['Обращения стоят на доске','Support requests sit on a board'],
    p:['Обращения разложены по статусам. Их можно отобрать по менеджеру или оставить только непрочитанные, чтобы сразу ответить тем, кто ждёт.',
       'Requests are arranged by status. You can filter them by manager or keep only the unread ones, to answer those who are waiting first.'],
    start:function(A){if(dock(A))paste(A,'s4',3,A.L([[640,70,212,44],[640,70,132,44]]),A.L([1690,1770]),70);},
    acts:[[900,function(A){A.cursor(dock(A)?900:1300,300,true);}],[1500,function(A){A.cursor(unread(A),91);}],
      hit(2700,function(A){
        A.add('s4','tf-cover at-check',[unread(A)-9,82,18,18],'','<svg viewBox="0 0 18 18"><path d="M4 9.5l3.3 3.3L14 6"/></svg>');
        [[568,A.L([343,364]),264,290],[860,343,262,150],[1150,190,264,320]].forEach(function(r){A.cover('s4',r,'#f2f3f7').classList.add('at-in');});
      }),
      [4400,function(A){A.mark([{r:[572,198,254,140],en:[572,198,254,161]},{r:[864,198,252,139]},{r:[280,198,254,160],en:[280,198,254,139]},{r:[280,376,254,152],en:[280,355,254,152]}]);}]]},
   mix({scene:'s4',cam:[1000,120,920,560],m:[1441,128,479,540],
    k:['Переписка','Chat'],h:['Ответ рядом с обращением','The reply is next to the request'],
    p:['Обращение открывается сбоку, и доска остаётся на экране. Над перепиской видно, что это за клиент и какой у него баланс.',
       'A request opens at the side, and the board stays on the screen. Above the chat you can see which client it is and their balance.']},
    rise('s4',3,[{r:[1461,277,348,98],en:[1461,277,348,78]},{r:[1662,387,238,78],en:[1662,367,238,58]},{r:[1552,477,348,98],en:[1552,437,348,98]},{r:[1461,587,268,58],en:[1461,547,268,58]}],'#fff',900,900),
    {acts:[mk(5400,[{r:[1461,214,438,24]}])]}),
   {scene:'s1',cam:[0,50,1000,560],m:[0,56,440,330],
    k:['Доступы','Access'],h:['Каждому свои разделы','Everyone gets their own sections'],
    p:['Сотрудникам открывают только те разделы админки, которые нужны им для работы.',
       'Employees are given only the sections of the admin panel they need for their work.'],
    acts:[mk(1300,[{r:[12,68,224,304]}])]},
   mix({scene:'s5',cam:[180,50,1560,980],m:[744,72,432,936],
    k:['Телефон','Phone'],h:['Клиент и переписка в телефоне','Clients and chat on a phone'],
    p:['С телефона видно баланс и лимиты клиента, и ответить на обращение тоже можно. Есть экраны и для планшета.',
       'On a phone you can see a client\'s balance and limits, and answer a support request too. There are tablet screens as well.']},
    rise('s5',4,PHONES,'#f2f3f7',800,450),
    {acts:[mk(3600,[{r:[764,218,392,115]}]),mk(5400,[{r:[764,349,392,254]}])]}),
   {scene:'s1',cam:FULL,
    k:['Итог','Outcome'],h:['От заявки до приглашения','From request to invitation'],
    p:['Теперь клиента можно провести от заявки до приглашения на почту в одном разделе.',
       'A client can now be taken from a request to an email invitation in one section.']}
  ]};

  return {ticket:ticket,map:map,autotests:autotests,wiki:wiki,admin:admin,system:system,panel:panel,chatbot:chat};
})();
