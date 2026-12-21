// Run with node test.mjs. Exercise the standalone page against a small DOM stub.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const page=readFileSync(new URL('index.html',import.meta.url),'utf8');
const code=page.match(/<script>([\s\S]*?)<\/script>/)[1];
const elements={};
const $=key=>elements[key]??={
  value:'',style:{},clientWidth:1350,clientHeight:720,
  classList:{toggle(){}},setPointerCapture(id){this.captured=id},focus(){},blur(){},
  setAttribute(k,v){this[k]=v}, addEventListener(k,f){this['on'+k]=f},
  getBoundingClientRect(){return {left:0,top:0,width:this.clientWidth,height:this.clientHeight}}
};
let draw,resize;
const {pathways,positions,lines,abilities,inspect,closePanel}=runInNewContext(code+';({pathways,positions,lines,abilities,inspect,closePanel})',{
  window:{matchMedia:()=>({matches:false})},
  document:{querySelector:$,addEventListener(k,f){$('document')['on'+k]=f}},
  requestAnimationFrame(fn){draw=fn;return 1},
  ResizeObserver:class {constructor(fn){resize=fn}observe(){}}
});
const map=$('#map');
const view=()=>{draw();return map.viewBox.split(' ').map(Number)};
const apply=n=>{$('#chapter').value=String(n);$('form').onsubmit({preventDefault(){}})};
const flat=pathways.flat();
assert.equal(pathways.length,22);
assert.equal(flat.length,220);
assert.equal(flat.filter(([at])=>at).length,209);
const badges=[...$('#crests').innerHTML.matchAll(/id="badge(\d+)".*?base64,([^"]+)/g)];
assert.equal(badges.length,22);
assert.equal(new Set(badges.map(m=>m[2])).size,22);
badges.forEach((m,i)=>{
  assert.equal(Number(m[1]),i);
  assert.equal(Buffer.from(m[2],'base64').toString('ascii',8,12),'WEBP');
});
let prevented=false;
map.ontouchmove({cancelable:true,preventDefault(){prevented=true}});
assert(prevented);
const rects=[];
positions.forEach((branch,i)=>{
  assert.equal(branch.length,10);
  rects.push([branch[0][0],branch[0][1]+217,84,90]);
  branch.forEach(([x,y],j)=>{
    const r=j===0||j===9?40:32;
    const [at,name]=pathways[i][j];
    if(at){
      assert(Number.isInteger(at)&&at>=1&&at<=1435&&name);
      assert(lines(name).every(part=>part.length<=15));
    }
    rects.push([x,y,r,r],[x,y+r+37,82,33]);
  });
});
rects.forEach(([x,y,w,h],k)=>{
  assert(x>=w && x+w<=6100 && y>=h && y+h<=3360);
  for(const [u,v,a,b] of rects.slice(0,k))
    assert(Math.abs(x-u)>=w+a || Math.abs(y-v)>=h+b,'Overlapping labels or orbs');
});
for(let n=1;n<=1435;n++) {
  apply(n);
  const known=flat.filter(([at])=>at<=n);
  assert.equal($('output').textContent,known.length+' / 220 known');
  if(n===1||known.some(([at])=>at===n)){
    const labels=$('#nodes').innerHTML.split('<g class="node"').slice(1);
    assert.equal(labels.length,220);
    labels.forEach((html,i)=>{
      const [at,name]=flat[i];
      if(at<=n){
        assert(html.includes(', '+name+', chapter '+at));
        assert(html.includes('role="button"') && !html.includes('https://'));
      }else{
        assert(html.includes('???')&&!html.includes('href='));
      }
    });
  }
}
const panel=$('#panel'),title=$('#identity'),list=$('#abilities');
const allNames=new Set(flat.map(slot=>slot[1]).filter(Boolean));
for(const [name,entries] of Object.entries(abilities)){
  assert(allNames.has(name),name);
  let previous=0;
  for(const [when,description] of entries){
    assert(Number.isInteger(when)&&when>=1&&when<=1435&&when>=previous);
    assert(description && !/[<>]/.test(description));
    previous=when;
  }
}
const href=n=>'href="https://beyonder.pages.dev/read/lotm/webnovel/'+n+'/"';
for(const [idx,[at,name]] of flat.entries()){
  const entries=abilities[name]||[];
  const dataset={i:Math.floor(idx/10),j:idx%10};
  inspect({dataset},false);
  const cutoffs=new Set([1435,...[at,...entries.map(e=>e[0])].filter(Boolean).flatMap(n=>[n,n-1]),1]);
  for(const n of cutoffs){
    apply(n);
    const known=at<=n, visible=known?entries.filter(e=>e[0]<=n):[];
    assert(!panel.hidden);
    assert(title.innerHTML.includes('>'+(known?name:'???')+'<'));
    assert.equal(title.innerHTML.includes('href='),known);
    if(known)assert(title.innerHTML.includes(href(at)));
    const bullets=list.innerHTML.match(/<li>.*?<\/li>/g);
    assert.equal(bullets.length,visible.length+Number(!visible.length||visible.length<entries.length));
    visible.forEach(([when,desc],k)=>{
      assert(bullets[k].includes(href(when))&&bullets[k].includes(desc));
    });
    if(!visible.length||visible.length<entries.length)assert.equal(bullets.at(-1),'<li>???</li>');
  }
}
$('document').onkeydown({key:'Escape'});
assert(panel.hidden&&!title.innerHTML&&!list.innerHTML);
// Verify both entry points, switching sequences and dismissal.
const target=(i,j)=>({closest:selector=>selector==='.node'?{dataset:{i,j}}:null});
apply(251);
map.onclick({detail:1,target:target(4,2)});
assert(title.innerHTML.includes('Magician')&&list.innerHTML.includes('???'));
assert.equal((list.innerHTML.match(/<a /g)||[]).length,3);
apply(296);
assert(!list.innerHTML.includes('???'));
assert.equal((list.innerHTML.match(/<a /g)||[]).length,9);
map.onkeydown({key:'Enter',target:target(4,0),preventDefault(){}});
assert(title.innerHTML.includes('Seer')&&!list.innerHTML.includes('bullet'));
$('#dismiss').onclick();
assert(panel.hidden);
$('#fit').onclick();
apply(1);
assert(!$('#nodes').innerHTML.includes('Spectator'));
for(const n of ['','-1',0,'1.5','3e2',1436]) {
  apply(n);
  assert($('#error').textContent);
  assert.equal($('#current').textContent,'Ch. 1');
}
assert(!page.includes('type="range"'));
for(const [width,height] of [[390,620],[320,435],[844,270],[1440,800]]) {
  map.clientWidth=width;map.clientHeight=height;resize();
  const initial=view();
  assert(initial[2]>=6099.99 && initial[3]>=3359.99);
  $('#plus').onclick();
  assert(view()[2]<initial[2]);
  for(let i=0;i<22;i++) {
    $('#branch').value=String(i);$('#branch').onchange();
    const [x,y,w,h]=view(), [u,v]=positions[i][0];
    assert(u-82>=x && u+82<=x+w && v-40>=y && v+110<=y+h);
  }
  const before=view();
  map.onwheel({preventDefault(){},deltaY:50,deltaX:0});
  assert(view()[1]>before[1]);
  const touch=(pointerId,clientX,clientY=100,target=map)=>({pointerId,clientX,clientY,button:0,target:{closest:()=>target}});
  for(const target of [map,$('mockLink'),$('mockOrb')]){
    const start=view();
    map.onpointerdown(touch(1,130,100,target));
    assert.equal(target.captured,1);
    map.onpointermove(touch(1,130,103,target));
    assert.deepEqual(view(),start);
    map.onpointermove(touch(1,130,136,target));
    assert(view()[1]<start[1]);
    map.onpointerup(touch(1,130,136,target));
    let cancelled=false;
    map.onclick({detail:1,preventDefault(){cancelled=true}});
    assert(cancelled);
  }
  map.onpointerdown(touch(1,100));map.onpointerdown(touch(2,200));
  map.onpointermove(touch(2,250));
  assert(view()[2]<before[2]);
  map.onpointerup(touch(1,100));map.onpointerup(touch(2,250));
  for(let i=0;i<22;i++){
    map.onclick({detail:0,target:{closest:()=>({dataset:{i}})}});
    const [x,y,w,h]=view(), [u,v]=positions[i][0];
    assert(u-84>=x && u+84<=x+w && v-40>=y && v+305<=y+h);
  }
  $('#fit').onclick();
  assert.deepEqual(view(),initial);
}
console.log('Passed ability reveal boundaries and rewinds, 1,435 chapter cutoffs, 220 node bounds, 22 emblems, touch drags, navigation, scroll, pinch and fit.');
