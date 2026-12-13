const M=Model,$=id=>document.getElementById(id),canvas=$('room'),ctx=canvas.getContext('2d');const names=['Personal distance','Facing alignment','Window affinity','Bar affinity','Greenery & books','Entrance affinity'],colors=['#00BFA5','#FFDF00','#259AFF','#925BFF','#91C900','#FF4F98'];let memory=M.initial();try{const v=JSON.parse(localStorage.getItem('spatial-homeostat-v3'));if(v&&M.keys.every(k=>Number.isFinite(v[k]))&&Array.isArray(v.samples)&&Array.isArray(v.history))memory=v}catch{}let chairs=[],selected=0,submitted=new Set(),drag=false,origin=null,ghost=null,animating=false,comparison=true;const weight=()=>Number($('weight').value)/100;function save(){try{localStorage.setItem('spatial-homeostat-v3',JSON.stringify(memory))}catch{}}function message(s){$('status').textContent=s}function line(g,x,y,X,Y,color,width=1){g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}function label(g,s,x,y){g.fillStyle='#202020';g.font='bold 13px monospace';g.textAlign='center';g.fillText(s,x,y)}function rect(g,x,y,w,h,fill){g.fillStyle=fill;g.fillRect(x,y,w,h);g.strokeStyle='#525252';g.lineWidth=1.4;g.strokeRect(x,y,w,h)}// Keep geometry in logical coordinates; backing pixels follow CSS size and DPR.
function prepare(g,w,h){const c=g.canvas,r=c.getBoundingClientRect(),cs=getComputedStyle(c),cw=r.width-parseFloat(cs.borderLeftWidth)-parseFloat(cs.borderRightWidth),ch=r.height-parseFloat(cs.borderTopWidth)-parseFloat(cs.borderBottomWidth);if(cw<=0||ch<=0)return false;const d=Math.max(1,window.devicePixelRatio||1),pw=Math.max(1,Math.round(cw*d)),ph=Math.max(1,Math.round(ch*d));if(c.width!==pw)c.width=pw;if(c.height!==ph)c.height=ph;g.setTransform(pw/w,0,0,ph/h,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';return true}
let heatCache=null,heatSamples=null;function heatLayer(){if(heatSamples===memory.samples&&heatCache)return heatCache;heatSamples=memory.samples;const c=document.createElement('canvas');c.width=120;c.height=90;const g=c.getContext('2d'),im=g.createImageData(c.width,c.height);for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const i=(y*c.width+x)*4;im.data[i]=192;im.data[i+1]=245;im.data[i+2]=0;im.data[i+3]=Math.round(255*.65*M.heat({x:(x+.5)*M.W/c.width,y:(y+.5)*M.H/c.height},memory.samples))}g.putImageData(im,0,0);return heatCache=c}
function drawGrid(g,x,y,right,bottom){
    g.fillStyle='#bcbcbc';
    for(let i=x+15;i<right;i+=15){
        for(let j=y+15;j<bottom;j+=15){
            if((i-x)%90===0 && (j-y)%90===0){
                g.fillRect(i-3,j-.5,6,1);
                g.fillRect(i-.5,j-3,1,6);
            }else g.fillRect(i-.7,j-.7,1.4,1.4);
        }
    }
}
// The visible wall extends from the plan boundary to the inner edge of its stroke.
const wallInset=2;
function drawWindows(g,map,wallWidth){
    const depth=wallInset+wallWidth/2;
    const edge=depth/5;
    const [left,top,right,bottom]=map.bounds||[0,0,M.W,M.H];
    const segments=map.windows;
    g.save();
    g.fillStyle='#fafafa';
    for(const [x,y,X,Y] of segments){
        if(x===X) g.fillRect(x===left?x:x-depth,y,depth,Y-y);
        else g.fillRect(x,y===top?y:y-depth,X-x,depth);
    }
    g.strokeStyle='#151515';
    for(const d of [edge/2,depth/2,depth-edge/2]){
        g.lineWidth=d===depth/2?edge*.8:edge;
        g.beginPath();
        segments.forEach(([x,y,X,Y],i)=>{
            const dx=x===X?(x===left?d:-d):0;
            const dy=y===Y?(y===top?d:-d):0;
            const prev=segments[i-1],next=segments[i+1];
            const joined=prev&&prev[2]===x&&prev[3]===y;
            const turns=next&&next[0]===X&&next[1]===Y;
            if(!joined) g.moveTo(x+dx,y+dy);
            g.lineTo(turns&&X===right?X-d:X+dx,turns&&Y===bottom?Y-d:Y+dy);
        });
        g.stroke();
    }
    g.restore();
}
function plan(g,showHeat=true){g.clearRect(0,0,M.W,M.H);g.fillStyle='#fafafa';g.fillRect(0,0,M.W,M.H);drawGrid(g,0,0,M.W,M.H);if(showHeat&&$('heat').checked&&memory.samples.length){g.drawImage(heatLayer(),0,0,M.W,M.H)}g.strokeStyle='#151515';g.lineWidth=5;g.strokeRect(wallInset,wallInset,M.W-2*wallInset,M.H-2*wallInset);drawWindows(g,M.maps.original,g.lineWidth);label(g,'CORNER GLAZING',150,519);rect(g,25,25,245,125,'#f2f2f2');rect(g,35,35,225,34,'#dcdcdc');rect(g,35,110,225,30,'#dcdcdc');rect(g,45,41,40,22,'#fafafa');label(g,'BAR',148,96);rect(g,540,25,155,125,'#f2f2f2');rect(g,550,35,135,30,'#dcdcdc');for(let x=555;x<680;x+=10)rect(g,x,40,6,20,'#fafafa');for(const [x,y,r] of [[575,105,20],[650,108,26]]){g.fillStyle='#dddddd';g.strokeStyle='#464646';g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();g.stroke();for(let a=0;a<6;a++){const t=a*Math.PI/3;line(g,x,y,x+r*Math.cos(t),y+r*Math.sin(t),'#464646')}}label(g,'BOOKS + PLANTS',617,143);g.fillStyle='#ececec';g.fillRect(595,220,125,100);g.setLineDash([5,5]);g.strokeStyle='#999999';g.strokeRect(595,220,125,100);g.setLineDash([]);line(g,718,220,718,320,'#fafafa',7);line(g,718,220,668,220,'#888');line(g,718,320,668,320,'#888');g.strokeStyle='#888';g.beginPath();g.arc(718,220,50,Math.PI/2,Math.PI);g.stroke();g.beginPath();g.arc(718,320,50,Math.PI,Math.PI*1.5);g.stroke();label(g,'ENTRY / CLEAR',650,274)}function drawChair(g,a,i,main,outline=false,pref=.5+(memory.distance-.5)*weight(),showCircle=true,showLabel=true){g.save();g.translate(a.x,a.y);if(showCircle&&$('overlay').checked&&!outline){g.strokeStyle='#727272';g.setLineDash([4,5]);g.beginPath();g.arc(0,0,(M.MIN+190*pref)/2,0,Math.PI*2);g.stroke();g.setLineDash([])}g.rotate(a.angle);g.strokeStyle='#191919';g.fillStyle=main&&i===selected?'#c0f500':'#ffffff';if(outline){g.setLineDash([4,4]);g.strokeRect(-22,-22,44,44)}else{g.lineWidth=1.3;g.fillRect(-18,-19,36,38);g.strokeRect(-18,-19,36,38);g.fillStyle='#111111';g.fillRect(-22,-22,8,44);g.fillStyle='#111111';g.beginPath();g.arc(0,0,9,0,Math.PI*2);g.fill();if($('overlay').checked){line(g,12,0,35,0,'#111111',2);line(g,35,0,29,-5,'#111111',2);line(g,35,0,29,5,'#111111',2)}}g.restore();if(showLabel&&!outline)label(g,`P${i+1}${main&&submitted.has(i)?' ✓':''}`,a.x,a.y+(Math.sin(a.angle)>.82&&a.y>42?-30:35))}function draw(g,c,main=false,showHeat=true){if(!prepare(g,M.W,M.H))return;plan(g,showHeat);if(main&&ghost){drawChair(g,ghost.a,ghost.i,true,true);const a=c[ghost.i];if(a){g.setLineDash([5,4]);line(g,ghost.a.x,ghost.a.y,a.x,a.y,'#555555',2);g.setLineDash([])}}c.forEach((a,i)=>drawChair(g,a,i,main,false,showHeat?.5+(memory.distance-.5)*weight():.5))}function render(){draw(ctx,chairs,true);$('person').value=selected;const disabled=animating||submitted.has(selected)||!chairs.length;for(const id of ['submit','left','right'])$(id).disabled=disabled;for(const id of ['generate','weight','reset'])$(id).disabled=animating;$('metrics').innerHTML=M.keys.map((k,i)=>`<div class="metric">${names[i]}<strong>${memory[k].toFixed(2)}</strong><meter min="0" max="1" value="${memory[k]}"></meter></div>`).join('')+`<p>${memory.n} submitted samples</p>`;$('viability').textContent=chairs.length&&M.valid(chairs)?'Viable: clear entrance, no overlaps or fixed furniture collisions.':animating?'Transition in progress.':'No viable geometry / candidate.';plot()}function compare(){if(!comparison||$('lab').hidden)return;const a=M.generate(chairs.length,M.initial()),b=M.generate(chairs.length,memory,[],weight());draw($('before').getContext('2d'),a||[],false,false);draw($('after').getContext('2d'),b||[],false,true);metricsTable($('labMetrics'),a,b,M.maps.original)}function plot(){const c=$('history'),g=c.getContext('2d');if(!prepare(g,340,180))return;g.clearRect(0,0,340,180);for(let y=10;y<=160;y+=50)line(g,20,y,330,y,'#ddd');const h=[M.initial(),...memory.history];M.keys.forEach((k,j)=>{g.strokeStyle=colors[j];g.lineWidth=2;g.beginPath();h.forEach((p,i)=>{const x=20+310*i/Math.max(1,h.length-1),y=160-150*p[k];i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()})}function newGroup(){const n=M.clamp(Math.round(Number($('count').value)||4),2,8);$('count').value=n;chairs=M.generate(n,memory,[],weight())||[];submitted.clear();selected=0;origin=null;ghost=null;$('feedback').innerHTML='';$('person').replaceChildren(...chairs.map((_,i)=>new Option(`P${i+1}`,i)));message(chairs.length?`New group · ${memory.n} historical samples · ${Math.round(weight()*100)}% memory influence.`:'No viable candidate found.');render();compare()}function adapt(){const next=M.generate(chairs.length,memory,chairs.map((a,i)=>submitted.has(i)?a:null),weight());if(!next){message('No new viable candidate; retained layout.');render();return}const old=chairs.map(a=>({...a})),start=performance.now();animating=true;function frame(now){const t=Math.min(1,(now-start)/650),s=t*t*(3-2*t);chairs=next.map((a,i)=>({...a,x:old[i].x+(a.x-old[i].x)*s,y:old[i].y+(a.y-old[i].y)*s,angle:old[i].angle+Math.atan2(Math.sin(a.angle-old[i].angle),Math.cos(a.angle-old[i].angle))*s}));render();if(t<1)requestAnimationFrame(frame);else{chairs=next;animating=false;origin=null;render();compare()}}requestAnimationFrame(frame)}function point(e){const r=canvas.getBoundingClientRect();const cs=getComputedStyle(canvas),l=parseFloat(cs.borderLeftWidth),t=parseFloat(cs.borderTopWidth),w=r.width-l-parseFloat(cs.borderRightWidth),h=r.height-t-parseFloat(cs.borderBottomWidth);return{x:(e.clientX-r.left-l)*M.W/w,y:(e.clientY-r.top-t)*M.H/h}}function remember(){if(!origin||origin.i!==selected)origin={i:selected,a:{...chairs[selected]}}}canvas.onpointerdown=e=>{if(animating)return;const p=point(e),i=chairs.findIndex(a=>Math.hypot(a.x-p.x,a.y-p.y)<28);if(i<0)return;selected=i;drag=!submitted.has(i);if(drag){remember();canvas.setPointerCapture(e.pointerId)}render()};canvas.onpointermove=e=>{if(!drag||animating)return;const p=point(e),next=chairs.map((a,i)=>i===selected?{...a,x:p.x,y:p.y}:a);if(M.valid(next)){chairs=next;ghost=origin;render()}};canvas.onpointerup=canvas.onpointercancel=()=>drag=false;$('person').onchange=e=>{selected=Number(e.target.value);origin=null;render()};for(const [id,d] of [['left',-1],['right',1]])$(id).onclick=()=>{remember();chairs[selected].angle+=d*Math.PI/12;ghost=origin;render()};$('generate').onclick=newGroup;$('heat').onchange=$('overlay').onchange=()=>{render();compare()};$('weight').oninput=()=>{$('weightLabel').textContent=$('weight').value+'%'};$('weight').onchange=()=>{origin=null;ghost=null;adapt()};$('submit').onclick=()=>{const f=M.feature(chairs,selected),prev=memory;memory=M.update(memory,f,chairs[selected],$('mode').value==='fast'?Number($('rate').value)/100:null);submitted.add(selected);save();$('feedback').innerHTML=`<strong>P${selected+1} · feedback → collective update</strong><div class="delta">${M.keys.map((k,i)=>`<span>${names[i]} · observed ${f[k].toFixed(2)}</span><span>${prev[k].toFixed(2)} → ${memory[k].toFixed(2)} (${(memory[k]-prev[k]>=0?'+':'')+(memory[k]-prev[k]).toFixed(2)})</span>`).join('')}</div>`;message('Feedback recorded. Unsubmitted chairs adapting…');adapt()};$('reset').onclick=()=>{if(confirm('Clear collective feedback?')){memory=M.initial();save();newGroup()}};$('legend').innerHTML=names.map((n,i)=>`<span style="--series:${colors[i]}">${n}</span>`).join('');

// Redraw on layout changes and when moving between displays with different DPR.
let resizePending=false;function queueRedraw(){if(resizePending)return;resizePending=true;requestAnimationFrame(()=>{resizePending=false;draw(ctx,chairs,true);plot();compare();designDraw()})}const ro=new ResizeObserver(queueRedraw);for(const id of ['room','history','before','after'])ro.observe($(id));window.addEventListener('resize',queueRedraw);function watchDpr(){const q=matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);q.addEventListener('change',()=>{queueRedraw();watchDpr()},{once:true})}watchDpr();
function metricsTable(el,a,b,map){const avg=(c,k)=>c?c.reduce((s,_,i)=>s+M.feature(c,i,map)[k],0)/c.length:null;const fmt=v=>v===null?'—':v.toFixed(2);el.innerHTML='<table><thead><tr><th>Layout metric</th><th>Default</th><th>Learned</th><th>Change</th></tr></thead><tbody>'+M.keys.map((k,i)=>{const x=avg(a,k),y=avg(b,k);return `<tr><td>${names[i]}</td><td>${fmt(x)}</td><td>${fmt(y)}</td><td>${x===null||y===null?'—':(y-x>=0?'+':'')+(y-x).toFixed(2)}</td></tr>`}).join('')+`<tr><td>Geometry</td><td>${a&&M.valid(a,map)?'Pass':'No candidate'}</td><td>${b&&M.valid(b,map)?'Pass':'No candidate'}</td><td>—</td></tr></tbody></table><p class="hint">Normalized geometric proxies, not measured satisfaction.</p>`}
function drawMap(g,c,map,pref){
    if(!prepare(g,M.W,M.H))return;
    g.save();
    const [x,y,X,Y]=map.bounds||[0,0,M.W,M.H];
    const corner=map===M.maps.corner?map.obstacles[0]:null;
    const wallWidth=4, floor='#fcfcfa';
    g.fillStyle='#e6e9ec';
    g.fillRect(0,0,M.W,M.H);
    // Keep a visible strip of exterior beyond the full perimeter.
    g.translate(M.W*.025,M.H*.025);
    g.scale(.95,.95);
    const room=new Path2D();
    room.moveTo(x,y);
    room.lineTo(X,y);
    if(corner){
        room.lineTo(X,corner.y);
        room.lineTo(corner.x,corner.y);
        room.lineTo(corner.x,Y);
    }else room.lineTo(X,Y);
    room.lineTo(x,Y);
    room.closePath();
    g.clip(room);
    g.fillStyle=floor;
    g.fill(room);
    drawGrid(g,x,y,X,Y);

    // Draw personal space behind the architecture, independent of wall stroke width.
    if($('overlay').checked){
        g.save();
        g.lineWidth=1;
        g.strokeStyle='#a0a6aa';
        g.setLineDash([5,6]);
        for(const a of c||[]){
            g.beginPath();
            g.arc(a.x,a.y,(M.MIN+190*pref)/2,0,Math.PI*2);
            g.stroke();
        }
        g.restore();
    }
    g.strokeStyle='#151515';
    g.lineWidth=2*wallWidth;
    g.stroke(room);
    drawWindows(g,map,wallWidth);
    line(g,...map.entrance,floor,2*wallWidth);
    const zones=map.obstacles.slice(corner?1:0);
    zones.forEach((o,i)=>{
        const entry=i===2;
        const gap=wallWidth+6;
        const left=Math.max(x+gap,o.x),top=Math.max(y+gap,o.y);
        const w=Math.min(X-gap,o.x+o.w)-left,h=Math.min(Y-gap,o.y+o.h)-top;
        g.save();
        g.fillStyle=entry?floor:'#eef4d6';
        g.fillRect(left,top,w,h);
        g.strokeStyle=entry?'#93978a':'#646b51';
        g.lineWidth=1;
        if(entry)g.setLineDash([5,4]);
        g.strokeRect(left,top,w,h);
        g.font='bold 12px monospace';
        g.textAlign='center';
        g.textBaseline='middle';
        g.fillStyle='#30342c';
        g.fillText(['BAR','BOOKS + PLANTS','ENTRY / CLEAR'][i],left+w/2,top+h/2,w-10);
        g.restore();
    });
    c?.forEach((a,i)=>drawChair(g,a,i,false,false,pref,false,false));
    const labels=[];
    c?.forEach((a,i)=>{
        const offsets=[[0,40],[0,-40],[42,0],[-42,0]];
        const [dx,dy]=offsets.find(([u,v])=>{
            const px=a.x+u,py=a.y+v;
            return px>x+16&&px<X-16&&py>y+14&&py<Y-14
                && u*Math.cos(a.angle)+v*Math.sin(a.angle)<34
                && !map.obstacles.some(o=>px>o.x-12&&px<o.x+o.w+12&&py>o.y-10&&py<o.y+o.h+10)
                && !c.some(b=>b!==a&&Math.hypot(px-b.x,py-b.y)<40)
                && !labels.some(([lx,ly])=>Math.abs(lx-px)<22&&Math.abs(ly-py)<16);
        })||offsets[0];
        labels.push([a.x+dx,a.y+dy]);
        label(g,'P'+(i+1),a.x+dx,a.y+dy+4);
    });
    if(!c)label(g,'No viable candidate',360,270);
    g.restore();
}
let designs=null;function designGenerate(){const map=M.maps[$('map').value],n=M.clamp(Math.round(Number($('designCount').value)||6),2,8),w=Number($('designWeight').value)/100;$('designCount').value=n;const a=M.generate(n,M.initial(),[],0,map),b=M.generate(n,memory,[],w,map);designs={map,a,b,w};$('designStatus').textContent=`${map.name} · ${n} occupants · ${memory.n} feedback samples · ${Math.round(w*100)}% memory influence · location heatmap excluded`;designDraw();metricsTable($('designMetrics'),a,b,map)}function designDraw(){if(!designs||$('design').hidden)return;const {map,a,b,w}=designs;drawMap($('designBefore').getContext('2d'),a,map,.5);drawMap($('designAfter').getContext('2d'),b,map,.5+(memory.distance-.5)*w)}$('labTab').onclick=()=>{$('lab').hidden=false;$('design').hidden=true;queueRedraw()};$('designTab').onclick=()=>{$('lab').hidden=true;$('design').hidden=false;designGenerate()};$('designGenerate').onclick=designGenerate;$('map').onchange=designGenerate;$('designWeight').oninput=()=>{$('designWeightLabel').textContent=$('designWeight').value+'%'};$('designWeight').onchange=designGenerate;$('rate').oninput=()=>{$('rateLabel').textContent=$('rate').value+'%'};window.addEventListener('resize',designDraw);ro.observe($('designBefore'));ro.observe($('designAfter'));newGroup();
