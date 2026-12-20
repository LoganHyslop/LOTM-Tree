// Run with node test.mjs. Emulate the small DOM surface used by the renderer.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
class Element {
  children = [];
  style = {setProperty() {}};
  clientWidth = 1156;
  append(...nodes) {this.children.push(...nodes)}
  replaceChildren(...nodes) {this.children = nodes}
  setAttribute(key,val) {this[key]=val}
  getContext() {return {scale(){},fillRect(){}}}
  blur() {}
  focus() {}
}
const nodes = {};
const select = key => nodes[key] ??= new Element();
const document = {querySelector:select,createElement:()=>new Element()};
const data = runInNewContext(scripts.join('\n')+'\npathways', {document, window:{},innerWidth:1280});
assert.equal(data.length,22);
for (const row of data) {
  assert.equal(row.length,10);
  for(const [at,name] of row) {
    if(at === undefined) continue;
    assert(Number.isInteger(at) && at>=1 && at<=1435 && name);
  }
}
const tree = select('#tree');
function apply(value) {
  select('#chapter').value = String(value);
  select('form').onsubmit({preventDefault(){}});
}
function check(chapter) {
  apply(chapter);
  while(!select('#prev').disabled) select('#prev').onclick();
  const seen = new Set();
  for (;;) {
    const start = parseInt(select('#range').textContent)-1;
    tree.children.slice(1).forEach((branch,i) => {
      seen.add(start+i);
      assert.equal(branch.children.length,11);
      branch.children.slice(1).forEach((node,j) => {
        const [at,name] = data[start+i][j];
        assert.equal(node.textContent,at<=chapter ? name : '???');
        if(!(at<=chapter)) assert.equal(node.children.length,0);
        assert.equal(node.href,at<=chapter ? "https://beyonder.pages.dev/read/lotm/webnovel/"+at+"/" : undefined);
      });
    });
    if(select('#next').disabled) break;
    select('#next').onclick();
  }
  assert.equal(seen.size,22);
}
for(const width of [1156,800,640,390,292]) {
  tree.clientWidth=width;
  for(const chapter of [1,5,6,1435,28,1]) check(chapter);
}
for(let c=1;c<=1435;c++) check(c);
for(const bad of ['','0','-2','10.5',1436,'3e2','abc']) {
  apply(bad);
  assert(select('#error').textContent);
  assert.equal(select('#current').textContent,'Ch. 1435');
}
assert(!html.includes('type="range"'));
console.log('Passed all chapters, pathway pages, rewinds and invalid inputs.');
