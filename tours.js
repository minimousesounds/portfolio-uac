/* Разборы шести кейсов. Ключ совпадает с полем shot в cases.js.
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
  /* блоки экрана сначала закрыты цветом фона, потом по очереди встают на место */
  function rise(k,n,rects,color,t0,gap,from){
    return {
      start:function(A){rects.forEach(function(r){A.cover(k,[r[0]-1,r[1]-1,r[2]+2,r[3]+2],color);});},
      acts:rects.map(function(r,j){return [t0+j*gap,function(A){A.slice(k,n,r,from||'up');}];})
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
  var ST=[[['В работе','In progress'],'#1f6fd1','#e3efff'],[['Тестирование','Testing'],'#a35a06','#ffefd8'],[['Готово','Done'],'#0a7f2e','#dff8e5'],[['Бэклог','Backlog'],'#5c636d','#e9ebef']];
  function drop(A,open){
    var fx=A.fx('s1'),d=fx.querySelector('.tf-drop');
    if(!d){d=A.div('tf-drop',ST.map(function(s){return '<div style="color:'+s[1]+'"><i style="background:'+s[1]+'"></i>'+A.L(s[0])+'</div>';}).join(''),'left:1678px;top:232px');fx.appendChild(d);void d.offsetWidth;}
    d.classList.toggle('on',open);
  }
  function dropHover(A,n){A.fx('s1').querySelectorAll('.tf-drop div').forEach(function(e,k){e.classList.toggle('hov',k===n);});}
  function status(A){
    var fx=A.fx('s1'),s=ST[2];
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
      [6200,function(A){A.cursor(1714,322);dropHover(A,2);}],hit(7600,function(A){drop(A,false);status(A);}),cur(8600,1640,270)]},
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
    start:function(A){A.cover('s2',[744,600,432,408],'#a4a5a7');A.cover('s2',[1272,662,432,346],'#a4a5a7');},
    acts:[mk(1400,[{r:[216,124,432,72]}]),[3000,function(A){A.mark([]);A.slice('s2',1,[744,600,432,408],'up','border-radius:0 0 40px 40px');}],
      mk(4400,[{r:[754,721,413,61]}]),[5800,function(A){A.mark([]);A.slice('s2',1,[1272,662,432,346],'up','border-radius:0 0 40px 40px');}]]},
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
     4. Соль
     ===================================================================== */
  /* проблема: экран гаснет, и место в рецепте теряется */
  function buildKitchen(box,A){
    var L=A.L;
    box.appendChild(A.div('to-cap',L(['СХЕМА: ПРОБЛЕМА','SKETCH: THE PROBLEM']),'left:720px;top:30px'));
    var rows='';
    [['Нарежьте помидоры','Chop the tomatoes'],['Разогрейте масло','Heat the oil'],['Посолите воду','Salt the water'],['Положите пасту','Add the pasta'],['Потушите соус','Simmer the sauce'],['Слейте воду','Drain the pasta'],['Смешайте и подавайте','Toss and serve']].forEach(function(r,n){
      rows+='<div class="kt-row"><b>'+(n+1)+'</b>'+L(r)+'</div>';
    });
    box.appendChild(A.div('kt-phone','<h4>'+L(['Паста с томатами','Tomato pasta'])+'</h4>'+rows+'<div class="kt-off">'+L(['Экран выключен','Screen is off'])+'</div>',A.at(720,90,480,940)));
  }
  function ktRow(A,n){A.body('kitchen').querySelectorAll('.kt-row').forEach(function(e,k){e.classList.toggle('sel',k===n);});}
  function ktOff(A,v){A.body('kitchen').querySelector('.kt-off').classList.toggle('on',v);}
  function timer(box){
    return [box[0],function(A){var d=A.fx('s1').querySelector(box[1]);if(d)d.textContent=box[2];}];
  }
  function tickTimers(t0,count){
    function f(s){var m=Math.floor(s/60),x=s%60;return (m<10?'0':'')+m+':'+(x<10?'0':'')+x;}
    var acts=[];
    for(var n=1;n<=count;n++)acts.push(timer([t0+n*1000,'.kt-t1',f(522-n)]),timer([t0+n*1000,'.kt-t2',f(190-n)]));
    return {start:function(A){A.add('s1','kt-time kt-t1',[1028,188,134,48],'',f(522));A.add('s1','kt-time kt-t2',[1028,345,134,48],'',f(190));},acts:acts};
  }
  var SOLBG='#ede3d7';
  var sol={
   name:['Соль','Sol'],zoom:1.6,src:['sol-1','sol-5'],sketch:{kitchen:buildKitchen},
   steps:[
   {scene:'kitchen',cam:[640,10,640,1050],
    k:['Проблема','Problem'],h:['Руки заняты, а экран гаснет','Hands are busy, the screen goes dark'],
    p:['Во время готовки руки в муке, телефон выключает экран, и место в рецепте теряется. Чтобы пролистать текст, приходится мыть руки.',
       'While you cook, your hands are covered in flour, the phone turns the screen off, and you lose your place in the recipe. To scroll the text you have to wash your hands.'],
    start:function(A){ktRow(A,2);},
    acts:[[2200,function(A){ktOff(A,true);}],[4600,function(A){ktRow(A,0);ktOff(A,false);}],mk(5800,[{r:[744,194,432,72]}]),mk(7400,[])]},
   mix({scene:'s1',cam:[60,50,1800,980],m:[86,72,508,936],
    k:['Идея','Idea'],h:['Управлять голосом','Run it with your voice'],
    p:['Основных экранов три: шаг рецепта, таймеры и помощник. Главное можно сказать вслух, а крупные кнопки остаются на случай, когда голос не подходит.',
       'There are three main screens: the recipe step, the timers and the helper. The main actions can be said aloud, and large buttons remain for when voice does not fit.']},
    rise('s1',0,[[86,72,508,936],[706,72,508,936],[1326,72,508,936]],SOLBG,900,800),
    {}),
   {scene:'s1',cam:[60,60,620,960],m:[86,400,508,610],
    k:['Уровень 1','Level 1'],h:['Соль поняла и сделала','Sol heard and did it'],
    p:['Когда команда расслышана уверенно, приложение выполняет её сразу. Человек говорит «Дальше», и открывается следующий шаг.',
       'When the command is heard clearly, the app acts at once. You say "Next" and the next step opens.'],
    start:function(A){A.cover('s1',[220,778,230,90],'#fbf7ee');},
    acts:[mk(1400,[{r:[116,780,88,88],ring:true}]),[3000,function(A){A.slice('s1',0,[220,778,230,90],'left');}],
      cur(4200,460,1000,true),cur(4600,455,931),hit(5600,function(A){A.mark([{r:[347,887,216,89]}]);})]},
   mix({scene:'s1',cam:[680,60,620,960],m:[706,130,508,880],
    k:['Уровень 2','Level 2'],h:['Соль не уверена и переспрашивает','Sol is not sure and asks'],
    p:['Если приложение не уверено, что расслышало, оно переспрашивает и ждёт «да» или «нет». Таймеры при этом продолжают идти.',
       'If the app is not sure what it heard, it asks again and waits for yes or no. The timers keep running meanwhile.'],
    start:function(A){A.cover('s1',[735,728,449,251],'#fbf7ee');A.cover('s1',[736,620,200,100],'#fbf7ee');},
    acts:[mk(1600,[{r:[737,155,445,138]},{r:[737,312,445,138]}]),[3400,function(A){A.mark([]);A.slice('s1',0,[735,728,449,251],'up');}],
      mk(4400,[{r:[737,730,445,247]}]),[6200,function(A){A.mark([]);A.slice('s1',0,[736,620,200,100],'left');}],
      cur(6600,1120,1010,true),cur(6900,1062,905),hit(7800,function(A){A.mark([{r:[967,861,189,89]}]);})]},tickTimers(0,10)),
   {scene:'s1',cam:[60,620,1800,420],m:[86,760,1128,260],
    k:['Уровень 3','Level 3'],h:['Соль не расслышала, есть кнопки','Sol did not hear, use buttons'],
    p:['Когда голос не срабатывает, то же самое можно сделать крупными кнопками внизу экрана.',
       'When voice does not work, the same actions are available as large buttons at the bottom of the screen.'],
    marks:[{r:[117,887,446,89]},{r:[764,861,392,89]},{r:[1357,887,446,89]}]},
   mix({scene:'s1',cam:[1300,60,580,960],m:[1326,80,508,930],
    k:['Соль Плюс','Sol Plus'],h:['Помощник по подписке','A helper by subscription'],
    p:['Голос и таймеры остаются бесплатными. Платный помощник подсказывает, что делать, если что-то пошло не так, например картошка пережарилась.',
       'Voice and timers stay free. The paid helper says what to do when something goes wrong, for example when the potatoes are overcooked.']},
    rise('s1',0,[[1357,155,445,174],[1357,347,445,103],[1357,469,445,147],[1357,627,445,85]],'#fbf7ee',900,1400)),
   mix({scene:'s2',cam:[60,280,1800,520],m:[72,290,1180,520],
    k:['Стиль','Style'],h:['Своя тема для кухни','A theme made for the kitchen'],
    p:['Цвета тёплые, а элементы крупные, потому что на экран смотрят издалека. Всего в теме семь компонентов.',
       'The colors are warm and the elements are large, because the screen is read from a distance. The theme has seven components.']},
    rise('s2',1,[[72,292,571,178],[674,292,571,144],[1277,292,571,162],[72,501,571,288],[674,467,571,321],[1277,485,571,303]],'#fbf7ee',900,500),
    {acts:[mk(4800,[{r:[114,334,313,94]}]),mk(6200,[])]}),
   {scene:'s1',cam:FULL,
    k:['Итог','Outcome'],h:['Пока это концепт','A concept for now'],
    p:['Я придумал и нарисовал проект сам, живых тестов с людьми не было. Правила пока остаются предположениями, и их нужно проверить на настоящей кухне.',
       'I came up with this project and designed it myself, and it was never tested with real people. For now the rules are assumptions that need checking in a real kitchen.']}
  ]};

  /* =====================================================================
     5. Пульт оператора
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
     6. Чат-бот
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

  return {ticket:ticket,map:map,system:system,sol:sol,panel:panel,chatbot:chat};
})();
