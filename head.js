/* кадр камеры на главной: голова манекена из полигональной сетки.
   Следит за курсором, моргает и меняет выражение лица, по клику сразу следующее */
(function(){
  var cv=document.getElementById('camHead');
  if(!cv||!cv.getContext)return;
  var g=cv.getContext('2d'),W=cv.width,H=cv.height;
  var verts=[],faces=[];

  function lerp(a,b,t){return a+(b-a)*t;}
  function clamp(v){return Math.max(0,Math.min(1,v));}
  function smooth(v){v=clamp(v);return v*v*(3-2*v);}
  function bell(v,s){return Math.exp(-(v*v)/(s*s));}
  /* значение по опорным точкам [высота, значение], высота по убыванию */
  function curve(k,y){
    if(y>=k[0][0])return k[0][1];
    for(var i=1;i<k.length;i++){
      if(y>=k[i][0]){var a=k[i-1],b=k[i];return lerp(a[1],b[1],(a[0]-y)/(a[0]-b[0]));}
    }
    return k[k.length-1][1];
  }
  var HALF=[[1,0],[.97,.24],[.9,.43],[.8,.57],[.62,.69],[.4,.74],[.2,.72],[.05,.70],[-.2,.67],[-.45,.58],[-.62,.47],[-.74,.33],[-.83,.2],[-.87,0]];
  var FRONT=[[1,0],[.97,.22],[.9,.44],[.8,.62],[.62,.78],[.4,.86],[.2,.82],[.05,.77],[-.2,.80],[-.45,.78],[-.62,.74],[-.74,.72],[-.83,.62],[-.87,.46]];
  var BACK=[[1,0],[.97,.3],[.9,.55],[.8,.72],[.62,.87],[.4,.93],[.2,.90],[.05,.82],[-.2,.62],[-.45,.34],[-.62,.12],[-.74,-.08],[-.83,-.25],[-.87,-.46]];

  /* черты лица: насколько точка выходит вперёд или уходит назад */
  function relief(x,y){
    var ax=Math.abs(x),d=0;
    var nose=y>.2?0:y>-.2?lerp(.02,.25,(.2-y)/.4):y>-.29?lerp(.25,0,(-.2-y)/.09):0;
    d+=nose*bell(x,lerp(.07,.12,clamp((.1-y)/.3)));
    d+=.055*bell(ax-.1,.045)*bell(y+.21,.04);             /* крылья носа */
    d-=.11*bell(ax-.28,.14)*bell(y-.08,.095);             /* глазницы */
    d+=.06*bell(ax-.28,.095)*bell(y-.075,.055);           /* глазное яблоко */
    d+=.07*bell(y-.24,.065)*bell(ax-.24,.28);             /* надбровья */
    d+=.05*bell(ax-.46,.15)*bell(y+.11,.13);              /* скулы */
    d+=.065*bell(x,.17)*bell(y+.42,.038);                 /* верхняя губа */
    d-=.05*bell(x,.21)*bell(y+.485,.018);
    d+=.06*bell(x,.15)*bell(y+.545,.038);                 /* нижняя губа */
    d-=.03*bell(x,.14)*bell(y+.63,.035);
    d+=.07*bell(x,.2)*bell(y+.74,.08);                    /* подбородок */
    return d;
  }
  /* точка на передней стороне головы по координатам лица */
  function surf(x,y){
    var w=curve(HALF,y),f=curve(FRONT,y),b=curve(BACK,y);
    var s=Math.pow(Math.min(1,Math.abs(x)/w),1/.9),c=Math.sqrt(1-s*s);
    return [x,y,(f-b)/2+(f+b)/2*Math.pow(c,.85)+relief(x,y)*Math.min(1,c*1.6)];
  }

  /* сетка из колец: ring(i,j) возвращает точку */
  function grid(rows,cols,ring,mark){
    var base=verts.length,i,j;
    for(i=0;i<rows;i++)for(j=0;j<=cols;j++)verts.push(ring(i,j));
    var n=cols+1;
    for(i=0;i<rows-1;i++)for(j=0;j<cols;j++){
      var a=base+i*n+j,f=[a,a+n,a+n+1,a+1];
      if(mark&&mark(i,a,a+1))f.mouth=true;
      faces.push(f);
    }
  }

  var YS=[1,.97,.9,.8,.68,.55,.42,.33,.26,.19,.13,.09,.06,.02,-.05,-.11,-.17,-.21,-.25,-.3,-.37,-.42,-.45,-.485,-.52,-.55,-.6,-.66,-.74,-.8,-.84,-.87];
  var COLS=28,LIP=YS.indexOf(-.485);
  grid(YS.length,COLS,function(i,j){
    var y=YS[i],u=j/COLS*2-1;
    var th=Math.PI*(u<0?-1:1)*Math.pow(Math.abs(u),1.45);   /* спереди кольца гуще */
    var s=Math.sin(th),c=Math.cos(th);
    var w=curve(HALF,y),f=curve(FRONT,y),b=curve(BACK,y);
    var x=w*(s<0?-1:1)*Math.pow(Math.abs(s),.9);
    var z=(f-b)/2+(f+b)/2*(c<0?-1:1)*Math.pow(Math.abs(c),.85);
    if(c>0)z+=relief(x,y)*Math.min(1,c*1.6);
    var v=[x,y,z,1];
    if(c>0){
      /* насколько точку двигает каждое движение мимики */
      var ax=Math.abs(x),front=smooth(c*1.4);
      v.m={
        brow:bell(y-.25,.1)*bell(ax-.26,.24)*front,
        inner:bell(y-.24,.1)*bell(ax-.11,.14)*front,
        outer:bell(y-.25,.1)*bell(ax-.45,.15)*front,
        corner:bell(y+.48,.085)*bell(ax-.22,.1)*front,
        cheek:bell(y+.16,.15)*bell(ax-.38,.17)*front,
        jaw:(i>LIP?1:0)*bell(x,.34)*front
      };
    }
    return v;
  },function(i,a,b){
    return i===LIP&&Math.abs((verts[a][0]+verts[b][0])/2)<.19&&verts[a][2]>0;
  });
  /* шея и плечи: четвёртое число говорит, насколько точка поворачивается вместе с головой.
     Плечи стоят на месте, шея скручивается плавно */
  var NY=[-.35,-.6,-.85,-1.05,-1.2,-1.32,-1.48,-1.75];
  var NW=[.34,.34,.35,.39,.55,.86,1.22,1.34];
  var ND=[.34,.34,.35,.37,.4,.43,.46,.48];
  grid(NY.length,22,function(i,j){
    var th=j/22*Math.PI*2-Math.PI;
    return [NW[i]*Math.sin(th),NY[i],-.08+ND[i]*Math.cos(th),smooth((NY[i]+1.18)/.56)];
  });
  /* уши */
  [-1,1].forEach(function(side){
    grid(7,10,function(i,j){
      var a=i/6*Math.PI,th=j/10*Math.PI*2-Math.PI;
      var r=Math.sin(a),dy=Math.cos(a);
      var x=side*(.70+.085*r*Math.cos(th*side));
      return [x,-.02+.22*dy,-.1+.12*r*Math.sin(th)-.03*dy,1];
    });
  });

  var P=new Array(verts.length),T=new Array(verts.length);
  for(var k=0;k<verts.length;k++){P[k]=[0,0];T[k]=[0,0,0];}
  var LIGHT=(function(v){var l=Math.hypot(v[0],v[1],v[2]);return [v[0]/l,v[1]/l,v[2]/l];})([-.55,.45,.7]);

  /* ---------- выражения лица ---------- */
  var REST={raise:0,asym:0,angry:0,sad:0,smile:.05,smirk:0,open:0,lid:1};
  var MOODS={
    calm:{},
    smile:{raise:.2,smile:1,lid:.7},
    surprise:{raise:1,open:1,lid:1.55,smile:0},
    angry:{angry:1,smile:-.5,lid:.75},
    doubt:{asym:1,smirk:.8,lid:.8,smile:0},
    sad:{sad:1,smile:-.9,lid:.65},
    squint:{angry:.35,lid:.38,smile:.1}
  };
  var ORDER=['calm','smile','calm','doubt','surprise','calm','squint','angry','calm','sad'];
  function target(name){var o={},k;for(k in REST)o[k]=k in MOODS[name]?MOODS[name][k]:REST[k];return o;}
  var face=target('calm'),want=target('calm'),gaze=[0,0],blink=1;

  /* высота брови: side -1 слева, 1 справа; t от переносицы (0) к виску (1) */
  function browLift(side,t){
    return face.raise*.075+face.asym*(side>0?.09:-.02)
      +face.angry*lerp(-.085,.035,t)+face.sad*lerp(.085,-.035,t);
  }
  function cornerLift(side){return face.smile*.085+face.smirk*(side>0?.08:-.015);}

  var yawNow=0,pitchNow=0;
  function turn(x,y,z,m,out){
    var cy=Math.cos(yawNow*m),sy=Math.sin(yawNow*m),cp=Math.cos(pitchNow*m),sp=Math.sin(pitchNow*m);
    /* поворот вокруг оси шеи, кивок вокруг её середины */
    var rx=x*cy+(z+.08)*sy,rz=-x*sy+(z+.08)*cy,up=y+.55;
    out[0]=rx;out[1]=up*cp-rz*sp-.55;out[2]=up*sp+rz*cp-.08;
  }
  var tmp=[0,0,0],S=H*.385,OX=W/2,OY=H*.47;
  function flat(p,out){
    turn(p[0],p[1],p[2],1,tmp);
    var q=5/(5-tmp[2]);
    out=out||[0,0];
    out[0]=OX+tmp[0]*S*q;out[1]=OY-tmp[1]*S*q;
    return out;
  }
  /* насколько участок лица повёрнут к камере */
  function facing(x){
    var nx=x*.9,nz=1,l=Math.hypot(nx,nz);
    return (-nx*Math.sin(yawNow)+nz*Math.cos(yawNow))/l;
  }
  function trace(pts,move){
    for(var i=0;i<pts.length;i++){var p=flat(pts[i]);if(i||!move)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1]);}
  }
  function on(x,y,lift){var p=surf(x,y);p[2]+=lift||.02;return p;}

  function features(){
    var i,t;
    g.lineCap='round';g.lineJoin='round';
    [-1,1].forEach(function(side){
      var cx=side*.275,cy=.07;
      if(facing(cx)<.42)return;
      /* глаз: два века, внутри зрачок */
      var h=face.lid*blink,up=[],low=[];
      for(i=0;i<=10;i++){
        t=i/10;var x=cx-.115+.23*t,a=Math.sin(Math.PI*t);
        up.push(on(x,cy+.05*h*a,.035));
        low.push(on(x,cy-.032*Math.min(1.2,h)*a+face.smile*.016*a,.035));
      }
      low.reverse();
      g.beginPath();trace(up,true);trace(low,false);g.closePath();
      g.fillStyle='#e9e9e9';g.fill();
      g.save();g.clip();
      var iris=flat(on(cx+gaze[0]*.05,cy-gaze[1]*.03,.045));
      g.beginPath();g.arc(iris[0],iris[1],H*.02,0,7);g.fillStyle='#111';g.fill();
      g.beginPath();g.arc(iris[0]-H*.006,iris[1]-H*.007,H*.005,0,7);g.fillStyle='#fff';g.fill();
      g.restore();
      g.beginPath();trace(up,true);g.strokeStyle='#161616';g.lineWidth=H*.016;g.stroke();
      /* бровь */
      var brow=[];
      for(i=0;i<=8;i++){
        t=i/8;var bx=side*(.11+.35*t);
        brow.push(on(bx,.215+.035*Math.sin(Math.PI*t*.85)+browLift(side,t),.04));
      }
      g.beginPath();trace(brow,true);g.strokeStyle='#141414';g.lineWidth=H*.026;g.stroke();
    });
    /* рот: линия губ, в открытом виде тёмный овал */
    if(facing(0)<.3)return;
    var top=[],bot=[],half=.2+face.smile*.03-face.open*.05;
    for(i=0;i<=12;i++){
      t=i/6-1;
      var mx=t*half,corner=cornerLift(t<0?-1:1)*t*t,round=1-t*t;
      top.push(on(mx,-.485+corner+face.open*.022*round,.03));
      bot.push(on(mx,-.49+corner-face.open*.115*round,.03));
    }
    bot.reverse();
    g.beginPath();trace(top,true);trace(bot,false);g.closePath();
    g.fillStyle='rgba(14,14,14,'+clamp(face.open*1.6)+')';g.fill();
    g.strokeStyle='#161616';g.lineWidth=H*.017;g.stroke();
  }

  function draw(yaw,pitch){
    yawNow=yaw;pitchNow=pitch;
    var i;
    for(i=0;i<verts.length;i++){
      var v=verts[i],x=v[0],y=v[1],z=v[2],m=v.m;
      if(m){
        var side=x<0?-1:1;
        y+=face.raise*.075*m.brow+face.asym*(side>0?.09:-.02)*m.brow
          +face.angry*(-.08*m.inner+.035*m.outer)+face.sad*(.08*m.inner-.03*m.outer)
          +cornerLift(side)*m.corner+Math.max(0,face.smile)*.03*m.cheek
          -face.open*.13*m.jaw;
        x+=side*face.smile*.035*m.corner;
        z+=Math.max(0,face.smile)*.035*m.cheek+face.angry*.03*m.inner;
      }
      turn(x,y,z,v[3],T[i]);
      var q=5/(5-T[i][2]);
      P[i][0]=OX+T[i][0]*S*q;P[i][1]=OY-T[i][1]*S*q;
    }
    if(gl){mesh();g.clearRect(0,0,W,H);g.drawImage(glc,0,0);}
    else paint();
    features();
  }

  /* оттенок грани по освещению; грани, повёрнутые от камеры, пропускаются */
  function shade(f){
    var a=P[f[0]],b=P[f[1]],c=P[f[2]],d=P[f[3]];
    if((c[0]-a[0])*(d[1]-b[1])-(c[1]-a[1])*(d[0]-b[0])>=0)return -1;
    var A=T[f[0]],B=T[f[1]],C=T[f[2]],D=T[f[3]];
    var ux=C[0]-A[0],uy=C[1]-A[1],uz=C[2]-A[2],vx=D[0]-B[0],vy=D[1]-B[1],vz=D[2]-B[2];
    var nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,len=Math.hypot(nx,ny,nz)||1;
    if(nz<0){nx=-nx;ny=-ny;nz=-nz;}
    var lit=Math.max(0,(nx*LIGHT[0]+ny*LIGHT[1]+nz*LIGHT[2])/len);
    var tone=20+188*Math.pow(lit,1.3);
    return f.mouth?lerp(tone,8,clamp(face.open*1.5)):tone;
  }

  /* сетку рисует видеокарта: тысячи граней обычным холстом тормозили всю страницу */
  var glc=document.createElement('canvas'),gl=null,fill,edge;
  glc.width=W;glc.height=H;
  try{gl=glc.getContext('webgl',{antialias:true});}catch(e){}
  if(gl){
    var shader=function(type,src){var s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s;};
    var prog=gl.createProgram();
    gl.attachShader(prog,shader(gl.VERTEX_SHADER,'attribute vec3 p;attribute float t;varying float v;uniform vec2 size;void main(){v=t;gl_Position=vec4(p.x/size.x*2.0-1.0,1.0-p.y/size.y*2.0,-p.z*0.4,1.0);}'));
    gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,'precision mediump float;varying float v;void main(){gl_FragColor=vec4(v,v,v,1.0);}'));
    gl.linkProgram(prog);
    if(gl.getProgramParameter(prog,gl.LINK_STATUS)){
      gl.useProgram(prog);
      gl.uniform2f(gl.getUniformLocation(prog,'size'),W,H);
      var ap=gl.getAttribLocation(prog,'p'),at=gl.getAttribLocation(prog,'t');
      gl.enableVertexAttribArray(ap);gl.enableVertexAttribArray(at);
      gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.viewport(0,0,W,H);
      var bufFill=gl.createBuffer(),bufEdge=gl.createBuffer();
      fill=new Float32Array(faces.length*6*4);edge=new Float32Array(faces.length*8*4);
    }else gl=null;
  }
  function put(arr,n,i,tone,lift){arr[n]=P[i][0];arr[n+1]=P[i][1];arr[n+2]=T[i][2]+lift;arr[n+3]=tone/255;return n+4;}
  function send(buf,arr,n,mode){
    gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,arr.subarray(0,n),gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(ap,3,gl.FLOAT,false,16,0);
    gl.vertexAttribPointer(at,1,gl.FLOAT,false,16,12);
    gl.drawArrays(mode,0,n/4);
  }
  var TRI=[0,1,2,0,2,3],LINE=[0,1,1,2,2,3,3,0];
  function mesh(){
    var i,k,n=0,m=0;
    for(i=0;i<faces.length;i++){
      var f=faces[i],tone=shade(f);
      if(tone<0)continue;
      var rim=f.mouth&&face.open>.2?tone:tone+(255-tone)*.3+28;
      for(k=0;k<6;k++)n=put(fill,n,f[TRI[k]],tone,0);
      for(k=0;k<8;k++)m=put(edge,m,f[LINE[k]],Math.min(255,rim),.006);
    }
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    send(bufFill,fill,n,gl.TRIANGLES);
    send(bufEdge,edge,m,gl.LINES);
  }
  /* запасной вариант без WebGL: один неподвижный кадр */
  function paint(){
    var i,list=[];
    for(i=0;i<faces.length;i++){
      var f=faces[i],tone=shade(f);
      if(tone>=0)list.push([T[f[0]][2]+T[f[2]][2],f,Math.round(tone)]);
    }
    list.sort(function(m,n){return m[0]-n[0];});
    g.clearRect(0,0,W,H);
    g.lineWidth=1;g.lineJoin='round';
    for(i=0;i<list.length;i++){
      var p=list[i][1],l=list[i][2],e=Math.min(255,l+90);
      g.beginPath();
      g.moveTo(P[p[0]][0],P[p[0]][1]);g.lineTo(P[p[1]][0],P[p[1]][1]);
      g.lineTo(P[p[2]][0],P[p[2]][1]);g.lineTo(P[p[3]][0],P[p[3]][1]);g.closePath();
      g.fillStyle='rgb('+l+','+l+','+l+')';g.fill();
      g.strokeStyle='rgba('+e+','+e+','+e+',.62)';g.stroke();
    }
  }

  /* ---------- жизнь ---------- */
  var reduce=matchMedia('(prefers-reduced-motion: reduce)'),t0=performance.now();
  var aim=null,seen=0,yaw=.3,pitch=0,step=0,moodAt=t0+3500,blinkAt=t0+2500,shown='';
  var mouse=null;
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
  function next(now){step=(step+1)%ORDER.length;want=target(ORDER[step]);moodAt=now+(ORDER[step]==='calm'?2600:3400);}
  var win=cv.closest('.cam')||cv;
  win.style.cursor='pointer';
  win.addEventListener('click',function(){next(performance.now());if(ORDER[step]==='calm')next(performance.now());});

  function tick(){
    look();
    var now=performance.now(),t=(now-t0)/1000,watch=aim&&now-seen<4000,k;
    if(now>moodAt)next(now);
    for(k in face)face[k]+=(want[k]-face[k])*.22;
    blink=1;
    if(now>blinkAt){blink=Math.abs(now-blinkAt-90)/90;if(now>blinkAt+180){blink=1;blinkAt=now+2200+Math.random()*3500;}}
    var ty=watch?.65*aim[0]:.5*Math.sin(t*.42)+.07*Math.sin(t*1.13);
    var tp=watch?.34*aim[1]:.045*Math.sin(t*.67)-.02;
    var ease=watch?.24:.09;
    yaw+=(ty-yaw)*ease;pitch+=(tp-pitch)*ease;
    /* зрачки смотрят на курсор раньше, чем успевает повернуться голова */
    var gx=watch?Math.max(-1,Math.min(1,aim[0]*1.3-yaw*.9)):0,gy=watch?aim[1]*.7:0;
    gaze[0]+=(gx-gaze[0])*.45;gaze[1]+=(gy-gaze[1])*.45;
    var key=[yaw,pitch,blink,gaze[0],gaze[1],face.raise,face.asym,face.angry,face.sad,face.smile,face.smirk,face.open,face.lid].map(function(n){return n.toFixed(2);}).join();
    if(key!==shown){shown=key;draw(yaw,pitch);}
  }
  draw(yaw,pitch);
  /* голова оживает, когда главная уже загрузилась; камера снимает с низкой частотой */
  if(gl)setTimeout(function(){
    moodAt=performance.now()+2500;blinkAt=performance.now()+1500;
    setInterval(function(){
      if(document.hidden||!cv.offsetParent||reduce.matches)return;
      tick();
    },60);
  },2600);
  cv.headDraw=draw;
  cv.headMood=function(name){want=target(name);face=target(name);moodAt=performance.now()+60000;};
})();
