/* кадр камеры на главной: силуэт гигачада в тёплой тени, видны только блики глаз.
   Следит за курсором и моргает, выражение зависит от того, на что наведён курсор */
(function(){
  var cv=document.getElementById('camHead');
  if(!cv||!cv.getContext)return;
  var g=cv.getContext('2d'),W=cv.width,H=cv.height;

  function lerp(a,b,t){return a+(b-a)*t;}
  function clamp(v){return Math.max(0,Math.min(1,v));}
  function smooth(v){v=clamp(v);return v*v*(3-2*v);}

  /* ---------- точки правой половины: x вбок, y вверх, z к камере.
     Пропорции: лицо делится на три равные части (волосы, брови, низ носа, подбородок),
     по ширине на пять глаз, рот в полтора раза шире носа, лоб и спинка носа в одну линию */
  var PT={
    T:[0,1.10,.10],th:[0,1.11,.66],t1:[.33,1.05,.36],ts:[.56,.81,.20],bt:[0,.93,-.46],bs1:[.54,.70,-.38],
    bk:[0,.42,-.92],bs2:[.68,.24,-.44],bkl:[0,-.14,-.82],bs3:[.54,-.20,-.50],bkn:[0,-.40,-.44],bs4:[.42,-.44,-.30],
    H0:[0,.71,.77],h1:[.25,.71,.73],h2:[.45,.58,.57],h3:[.59,.45,.38],
    F:[0,.41,.82],f1:[.27,.40,.79],f2:[.52,.37,.65],
    G:[0,.17,.93],b0:[.10,.165,.94],b1:[.28,.195,.93],b2:[.48,.18,.76],t:[.60,.14,.47],
    N:[0,.03,.90],ns:[.055,.03,.85],ei:[.12,.035,.71],eu:[.25,.07,.75],eo:[.38,.035,.68],ed:[.25,-.012,.74],
    u1:[.14,-.085,.76],u2:[.30,-.11,.76],u3:[.45,-.055,.68],
    NM:[0,-.13,.98],nm:[.07,-.13,.88],NT:[0,-.29,1.08],nt:[.07,-.285,1.0],al:[.14,-.31,.87],NB:[0,-.36,.92],nb:[.065,-.36,.89],
    c1:[.58,-.12,.66],c2:[.68,-.07,.40],c3:[.33,-.37,.66],c4:[.53,-.44,.50],
    UL:[0,-.465,.89],ua:[.07,-.453,.90],M:[0,-.53,.85],um:[.12,-.530,.85],mc:[.25,-.525,.76],
    LL:[0,-.605,.86],lb:[.10,-.595,.83],CG:[0,-.69,.81],k1:[.21,-.69,.82],
    CH:[0,-.82,.93],k2:[.24,-.83,.91],CB:[0,-.99,.79],k3:[.26,-.975,.76],
    j1:[.45,-.59,.66],j2:[.50,-.82,.62],j3:[.67,-.63,.36],j4:[.55,-.91,.42],ja:[.70,-.66,.05],un:[0,-.88,.22],
    sd1:[.66,.18,.16],sd2:[.68,-.28,.06],
    e1:[.67,.10,.07],e2:[.77,.13,-.09],e3:[.79,-.06,-.13],e4:[.73,-.27,-.04],e5:[.67,-.27,.09],ec:[.69,-.07,-.03]
  };
  var SKIN='H0 F f1,H0 f1 h1,h1 f1 h2,h2 f1 f2,h2 f2 h3,F G b0,F b0 f1,f1 b0 b1,f1 b1 f2,f2 b1 b2,f2 b2 t,f2 t h3,h3 t sd1,G N ns,G ns b0,b0 ns ei,b0 ei eu,b0 eu b1,b1 eu eo,b1 eo b2,b2 eo t,N NM nm,N nm ns,NM NT nt,NM nt nm,nm nt al,NT NB nb,NT nb nt,nt nb al,ns nm ei,ei nm u1,ei u1 ed,ed u1 u2,ed u2 eo,eo u2 u3,eo u3 t,t u3 c2,t c2 sd1,sd1 c2 sd2,nm al u1,u1 al c3,u1 c3 u2,u2 c3 c1,u2 c1 u3,u3 c1 c2,c1 c3 c4,c1 c4 c2,c2 c4 j3,c2 j3 sd2,al mc c3,j3 ja sd2,j3 j4 ja,CB k3 un,k3 j4 un,j4 ja un,sd2 ja bs4,ja un bs4,bs4 un bkn,ec e1 e2,ec e2 e3,ec e3 e4,ec e4 e5,ec e5 e1';
  var BEARD='LL CG k1,LL k1 lb,lb k1 mc,CG CH k1,k1 CH k2,CH CB k3,CH k3 k2,mc k1 j1,mc j1 c3,c3 j1 c4,c4 j1 j3,k1 k2 j2,k1 j2 j1,k2 k3 j4,k2 j4 j2,j1 j2 j3,j2 j4 j3,al nb ua,al ua mc,nb NB UL,nb UL ua';
  var LIPS='UL M um,UL um ua,ua um mc,M LL lb,M lb um,um lb mc';
  /* глазницы пустые, в тени надбровий */
  var SOCKET='ei eu eo,ei eo ed';
  var HAIR='H0 h1 th,h1 t1 th,h1 h2 t1,h2 ts t1,h2 h3 ts,th t1 T,t1 ts bs1,t1 bs1 bt,T t1 bt,ts h3 sd1,ts sd1 bs1,'+
    'bt bs1 bk,bs1 bs2 bk,bs1 sd1 bs2,bk bs2 bkl,bs2 bs3 bkl,bkl bs3 bkn,bs3 bs4 bkn,sd1 sd2 bs2,bs2 sd2 bs3,sd2 bs4 bs3';

  var verts=[],faces=[],index={},ref={};
  function add(x,y,z,w){var v=[x,y,z,w===undefined?1:w];v.base=[x,y,z];verts.push(v);return verts.length-1;}
  /* точка по имени: side -1 левая половина, 1 правая; точки на средней линии общие */
  function pt(name,side){
    var p=PT[name],key=p[0]?name+side:name;
    if(!(key in index)){index[key]=add(p[0]*side,p[1],p[2]);(ref[name]||(ref[name]=[])).push({i:index[key],s:p[0]?side:0});}
    return index[key];
  }
  function tri(a,b,c,kind){faces.push({v:[a,b,c],kind:kind||''});}
  [-1,1].forEach(function(side){
    function each(list,fn){list.split(',').forEach(function(s){var n=s.split(' ');fn(pt(n[0],side),pt(n[1],side),pt(n[2],side));});}
    each(SKIN,function(a,b,c){tri(a,b,c);});
    each(LIPS,function(a,b,c){tri(a,b,c,'lip');});
    each(SOCKET,function(a,b,c){tri(a,b,c,'socket');});
    each(BEARD,function(a,b,c){tri(a,b,c,'beard');});
    /* волосы: короткий зачёс крупными гранями */
    var n=0;
    each(HAIR,function(a,b,c){
      var A=verts[a],B=verts[b],C=verts[c];
      var x=(A[0]+B[0]+C[0])/3,y=(A[1]+B[1]+C[1])/3,z=(A[2]+B[2]+C[2])/3;
      var dx=x,dy=y-.1,dz=z+.05,l=Math.hypot(dx,dy,dz)||1,k=(n++%2?.015:.045)/l;
      var m=add(x+dx*k,y+dy*k,z+dz*k);
      tri(a,b,m,'hair');tri(b,c,m,'hair');tri(c,a,m,'hair');
    });
  });
  /* шея и плечи. Четвёртое число: насколько точка идёт за головой, плечи стоят на месте */
  var NECK=[[-.50,.44,.38],[-.92,.48,.38],[-1.16,.55,.43],[-1.34,.92,.47],[-1.52,1.34,.51],[-1.95,1.62,.56]];
  (function(){
    var rows=NECK.map(function(r){
      var row=[],w=smooth((r[0]+1.18)/.56);
      for(var j=0;j<=8;j++){var th=j/8*Math.PI*2-Math.PI;row.push(add(r[1]*Math.sin(th),r[0],-.10+r[2]*Math.cos(th),w));}
      return row;
    });
    for(var i=0;i<rows.length-1;i++)for(var j=0;j<8;j++){
      tri(rows[i][j],rows[i+1][j],rows[i+1][j+1]);tri(rows[i][j],rows[i+1][j+1],rows[i][j+1]);
    }
  })();

  /* ---------- выражения ---------- */
  var REST={brow:0,cock:0,knit:0,down:0,purse:0,tilt:0,chin:-.05,lid:.85,think:0};
  var MOODS={
    calm:{},
    think:{brow:.1,cock:1,knit:.8,down:.15,purse:1,tilt:.17,chin:.05,lid:.7,think:1},
    respect:{brow:1.2,down:1.15,tilt:-.03,chin:-.12,lid:.22}
  };
  function target(name){var o={},k;for(k in REST)o[k]=k in MOODS[name]?MOODS[name][k]:REST[k];return o;}
  var face=target('calm'),want=target('calm'),gaze=[0,0],blink=1;

  function move(name,fn){(ref[name]||[]).forEach(function(r){fn(verts[r.i],r.s);});}
  function by(names,dx,dy,dz){names.split(' ').forEach(function(n){move(n,function(v,s){v[0]+=typeof dx==='function'?dx(s):dx;v[1]+=typeof dy==='function'?dy(s):dy;v[2]+=dz||0;});});}
  function shape(){
    for(var i=0;i<verts.length;i++){var v=verts[i];v[0]=v.base[0];v[1]=v.base[1];v[2]=v.base[2];}
    var f=face;
    by('b0 b1 b2',0,f.brow*.065);by('f1 f2 F G',0,f.brow*.02);
    by('b1 b2',0,function(s){return f.cock*(s>0?.085:-.025);});
    by('b0',function(s){return -s*f.knit*.015;},-f.knit*.035,f.knit*.02);
    /* рот: уголки вниз, нижняя губа и подбородок поджаты вверх */
    by('mc',0,-f.down*.095);by('um',0,-f.down*.032);by('M UL ua',0,f.down*.014);
    by('LL lb',0,f.down*.035,f.down*.015);by('CG k1',0,f.down*.045,f.down*.035);by('CH k2',0,f.down*.018,f.down*.012);
    by('M um mc UL ua LL lb',f.purse*.04,0);
    by('mc',0,function(s){return f.purse*(s>0?.03:-.012);});
  }

  /* ---------- поворот и проекция ---------- */
  var yawNow=0,pitchNow=0,rollNow=0;
  function turn(x,y,z,m,out){
    var cy=Math.cos(yawNow*m),sy=Math.sin(yawNow*m),cp=Math.cos(pitchNow*m),sp=Math.sin(pitchNow*m);
    var cr=Math.cos(rollNow*m),sr=Math.sin(rollNow*m);
    /* поворот вокруг оси шеи, кивок и наклон вокруг её середины */
    var rx=x*cy+(z+.08)*sy,rz=-x*sy+(z+.08)*cy,up=y+.55;
    var ny=up*cp-rz*sp;
    out[0]=rx*cr-ny*sr;out[1]=rx*sr+ny*cr-.55;out[2]=up*sp+rz*cp-.08;
  }
  var P=[],T=[];
  for(var k=0;k<verts.length;k++){P[k]=[0,0];T[k]=[0,0,0];}
  var tmp=[0,0,0],S=H*.39,OX=W/2,OY=H*.46;
  function flat(p){
    turn(p[0],p[1],p[2]+.025,1,tmp);
    var q=5/(5-tmp[2]);
    return [OX+tmp[0]*S*q,OY-tmp[1]*S*q];
  }
  function at(name,side){return verts[index[PT[name][0]?name+side:name]];}
  /* насколько участок лица повёрнут к камере */
  function facing(x){
    var nx=x*.9,l=Math.hypot(nx,1);
    return (-nx*Math.sin(yawNow)+Math.cos(yawNow))/l;
  }
  /* от глаз виден только отблеск: он смотрит за курсором и гаснет, когда веко закрыто */
  function features(){
    [-1,1].forEach(function(side){
      var seen=clamp((facing(side*.3)-.3)*4);
      var open=face.lid*blink*(1-(side<0?face.think*.45:0));
      if(!seen||open<.06)return;
      var p=flat([side*.245+gaze[0]*.05,.03-gaze[1]*.035,.80]);
      var r=H*.06,glow=g.createRadialGradient(p[0],p[1],0,p[0],p[1],r);
      glow.addColorStop(0,'rgba(255,190,110,'+.55*seen+')');glow.addColorStop(1,'rgba(255,190,110,0)');
      g.fillStyle=glow;g.beginPath();g.arc(p[0],p[1],r,0,7);g.fill();
      g.save();g.translate(p[0],p[1]);g.rotate(-rollNow);g.scale(1,Math.max(.18,Math.min(1,open)));
      g.fillStyle='rgba(255,250,235,'+seen+')';
      g.beginPath();g.arc(0,0,H*.017,0,7);g.fill();
      g.restore();
    });
  }

  var LIGHT=(function(v){var l=Math.hypot(v[0],v[1],v[2]);return [v[0]/l,v[1]/l,v[2]/l];})([-.6,.5,.62]);
  /* лицо в тени: спереди свет едва намечает форму, по краю идёт контровый */
  function shade(f){
    var A=T[f.v[0]],B=T[f.v[1]],C=T[f.v[2]];
    var ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2];
    var nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,len=Math.hypot(nx,ny,nz)||1;
    if(nz<0){nx=-nx;ny=-ny;nz=-nz;}
    nx/=len;ny/=len;nz/=len;
    var lit=Math.max(0,nx*LIGHT[0]+ny*LIGHT[1]+nz*LIGHT[2]);
    var edge=Math.pow(1-nz,2.1)*(nx<0?235:165);
    var tone=14+30*lit*lit+edge;
    return Math.min(255,f.kind==='socket'?tone*.3:f.kind==='hair'?tone*.8:tone);
  }

  /* рисует видеокарта: так голова не тормозит страницу */
  var glc=document.createElement('canvas'),gl=null,fill;
  glc.width=W;glc.height=H;
  try{gl=glc.getContext('webgl',{antialias:true});}catch(e){}
  if(gl){
    var shader=function(type,src){var s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s;};
    var prog=gl.createProgram();
    gl.attachShader(prog,shader(gl.VERTEX_SHADER,'attribute vec3 p;attribute float t;varying float v;uniform vec2 size;void main(){v=t;gl_Position=vec4(p.x/size.x*2.0-1.0,1.0-p.y/size.y*2.0,-p.z*0.4,1.0);}'));
    gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,'precision mediump float;varying float v;void main(){gl_FragColor=vec4(v*1.28,v*.82,v*.58,1.0);}'));
    gl.linkProgram(prog);
    if(gl.getProgramParameter(prog,gl.LINK_STATUS)){
      gl.useProgram(prog);
      gl.uniform2f(gl.getUniformLocation(prog,'size'),W,H);
      var ap=gl.getAttribLocation(prog,'p'),a_t=gl.getAttribLocation(prog,'t');
      gl.enableVertexAttribArray(ap);gl.enableVertexAttribArray(a_t);
      gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.viewport(0,0,W,H);
      var bufFill=gl.createBuffer();
      fill=new Float32Array(faces.length*3*4);
    }else gl=null;
  }
  function put(arr,n,i,tone){arr[n]=P[i][0];arr[n+1]=P[i][1];arr[n+2]=T[i][2];arr[n+3]=tone/255;return n+4;}
  function send(buf,arr,n,mode){
    gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,arr.subarray(0,n),gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(ap,3,gl.FLOAT,false,16,0);
    gl.vertexAttribPointer(a_t,1,gl.FLOAT,false,16,12);
    gl.drawArrays(mode,0,n/4);
  }
  function mesh(){
    var i,k,n=0;
    for(i=0;i<faces.length;i++){
      var f=faces[i],tone=shade(f);
      for(k=0;k<3;k++)n=put(fill,n,f.v[k],tone);
    }
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    send(bufFill,fill,n,gl.TRIANGLES);
  }
  /* запасной вариант без WebGL: один неподвижный кадр */
  function paint(){
    var list=faces.map(function(f){return [T[f.v[0]][2]+T[f.v[1]][2]+T[f.v[2]][2],f];});
    list.sort(function(a,b){return a[0]-b[0];});
    g.clearRect(0,0,W,H);g.lineWidth=1;g.lineJoin='round';
    /* обводка тем же тоном, чтобы между гранями не было щелей */
    list.forEach(function(it){
      var f=it[1],tone=Math.round(shade(f));
      g.beginPath();
      f.v.forEach(function(i,k){if(k)g.lineTo(P[i][0],P[i][1]);else g.moveTo(P[i][0],P[i][1]);});
      g.closePath();
      g.fillStyle='rgb('+Math.min(255,Math.round(tone*1.28))+','+Math.round(tone*.82)+','+Math.round(tone*.58)+')';g.fill();
      g.strokeStyle=g.fillStyle;g.stroke();
    });
  }
  function draw(yaw,pitch,roll){
    yawNow=yaw;pitchNow=pitch;rollNow=roll===undefined?face.tilt:roll;
    shape();
    for(var i=0;i<verts.length;i++){
      var v=verts[i];
      turn(v[0],v[1],v[2],v[3],T[i]);
      var q=5/(5-T[i][2]);
      P[i][0]=OX+T[i][0]*S*q;P[i][1]=OY-T[i][1]*S*q;
    }
    if(gl){mesh();g.clearRect(0,0,W,H);g.drawImage(glc,0,0);}
    else paint();
    features();
  }

  /* ---------- жизнь ---------- */
  var reduce=matchMedia('(prefers-reduced-motion: reduce)'),t0=performance.now();
  var mouse=null,aim=null,seen=0,yaw=.3,pitch=0,blinkAt=t0+2500,mood='calm',moodAt=t0,hold=0,shown='';
  function setMood(name){
    if(name===mood)return;
    mood=name;want=target(name);moodAt=performance.now();
  }
  /* на что наведён курсор: кейсы разглядывает задумчиво, цифры, резюме и связь уважает.
     В изогнутых панелях браузер не видит строки под мышкой, поэтому берём подсветку, которую ставит сама страница */
  var THINK='.row,#bStart,.cmdrow',RESPECT='.stat,.ring,.cv,#bAbout,#bTg,.contact a';
  var over=null,px=0,py=0;
  function point(e){
    over=e.target&&e.target.closest?e.target:null;px=e.clientX;py=e.clientY;
    hold=e.pointerType==='touch'?performance.now()+2500:0;
  }
  document.addEventListener('pointerover',point,{passive:true});
  document.addEventListener('pointermove',point,{passive:true});
  document.documentElement.addEventListener('pointerleave',function(){over=null;},{passive:true});
  function sense(){
    if(!over)return 'calm';
    if(over.closest(RESPECT))return 'respect';
    if(over.closest(THINK)||document.querySelector('#pwL .row.hot'))return 'think';
    var lk=document.querySelector('#pwR [data-go].hot');
    if(lk)return /^(tg|mail|on)$/.test(lk.getAttribute('data-go'))?'respect':'think';
    var list=document.querySelectorAll('#pwR .stat,#pwR .ring');
    for(var i=0;i<list.length;i++){
      var r=list[i].getBoundingClientRect();
      if(r.width&&px>=r.left&&px<=r.right&&py>=r.top&&py<=r.bottom)return 'respect';
    }
    return 'calm';
  }
  function follow(e){mouse=[e.clientX,e.clientY];seen=performance.now();}
  function look(){
    if(!mouse)return;
    var r=cv.getBoundingClientRect();
    if(!r.width)return;
    var dx=(mouse[0]-(r.left+r.width/2))/(innerWidth*.42),dy=(mouse[1]-(r.top+r.height/2))/(innerHeight*.55);
    aim=[Math.max(-1,Math.min(1,dx)),Math.max(-1,Math.min(1,dy))];
    mouse=null;
  }
  addEventListener('pointermove',follow,{passive:true});
  addEventListener('pointerdown',follow,{passive:true});

  function tick(){
    look();
    var now=performance.now(),t=(now-t0)/1000,watch=aim&&now-seen<4000,k;
    if(hold&&now>hold){hold=0;over=null;}
    setMood(sense());
    for(k in face)face[k]+=(want[k]-face[k])*.25;
    blink=1;
    if(now>blinkAt){blink=Math.abs(now-blinkAt-90)/90;if(now>blinkAt+180){blink=1;blinkAt=now+2400+Math.random()*3500;}}
    var ty=watch?.65*aim[0]:.5*Math.sin(t*.42)+.07*Math.sin(t*1.13);
    var tp=watch?.34*aim[1]:.045*Math.sin(t*.67)-.02;
    /* уважение: один одобрительный кивок */
    if(mood==='respect')tp+=.2*Math.sin(Math.PI*Math.min(1,(now-moodAt)/900));
    tp+=face.chin;
    var ease=watch?.24:.09;
    yaw+=(ty-yaw)*ease;pitch+=(tp-pitch)*ease;
    /* глаза смотрят на курсор раньше головы, в задумчивости уходят вверх и в сторону */
    var gx=watch?Math.max(-1,Math.min(1,aim[0]*1.3-yaw*.9)):0,gy=watch?aim[1]*.7:0;
    gx=lerp(gx,.85,face.think);gy=lerp(gy,-.9,face.think);
    gaze[0]+=(gx-gaze[0])*.45;gaze[1]+=(gy-gaze[1])*.45;
    var key=[blink,gaze[0],gaze[1],face.lid,yaw,pitch,face.brow,face.cock,face.down,face.purse,face.tilt].map(function(n){return n.toFixed(2);}).join();
    if(key!==shown){shown=key;draw(yaw,pitch);}
  }
  draw(yaw,pitch);
  /* голова оживает, когда главная уже загрузилась; камера снимает с низкой частотой */
  if(gl)setTimeout(function(){
    blinkAt=performance.now()+1500;
    setInterval(function(){
      if(document.hidden||!cv.offsetParent||reduce.matches)return;
      tick();
    },60);
  },2600);
  cv.headDraw=draw;
  cv.headMood=function(name){mood=name;want=target(name);face=target(name);};
  cv.headTick=tick;
  cv.headInfo=function(){return {faces:faces.length,mood:mood};};
})();
