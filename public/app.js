
const $=s=>document.querySelector(s), icon=(i,n=18)=>`<i data-lucide="${i}" width="${n}" height="${n}"></i>`, icons=()=>{translate($('header'));translate($('main'));translate($('dialog'));lucide.createIcons({attrs:{'stroke-width':1.9}})}, esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pages=['Dashboard','Roadmap','Practice','Revision','Mistake log'],pic=['layout-dashboard','map','code-xml','refresh-ccw','notebook-pen']
const chapters=[[1,4,'Python foundations, arrays & strings'],[5,7,'Two pointers & sliding window'],[8,9,'Searching & sorting'],[10,11,'Recursion & backtracking'],[12,15,'Linked lists, stacks & queues'],[16,19,'Heaps & trees'],[20,23,'Graphs'],[24,24,'Greedy algorithms'],[25,28,'Dynamic programming'],[29,30,'Tries & final assessment']]
const dayIcons='timer blocks case-sensitive hash move-horizontal panels-left-bottom check-check search arrow-down-wide-narrow repeat git-fork link layers list-ordered chart-no-axes-column pyramid network waypoints route share-2 workflow list-tree milestone badge-check grid-2x2 backpack grid-3x3 whole-word text-search trophy'.split(' ')
const init=()=>({day:1,done:{},marks:{},notes:[],code:{},active:{},dark:false,concept:{},last:{},passed:{}})
let state=init()
Object.assign(state,user.progress||{})
let page=0,d=state.day,tab=state.last[d]||0,stage=0,filter='All',query='',chapter=0,level='All',only='All',qid='',timer,runner,runTime
const all=days.flatMap((day,i)=>day.qs.map((q,j)=>({...q,id:`${i+1}-${j}`,d:i+1,j}))),get=id=>all.find(q=>q.id===id)
const dateKey=(now=new Date())=>[now.getFullYear(),now.getMonth()+1,now.getDate()].join('-')
function streak(){let x=new Date(),n=0;if(!state.active[dateKey(x)])x.setDate(x.getDate()-1);while(state.active[dateKey(x)]){n++;x.setDate(x.getDate()-1)}return n}
function toast(msg){$('#toast').textContent=msg;$('#toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('show'),2900)}
function save(action=false){if(action)state.active[dateKey()]=1;queueSave()}
const marked=(id,i)=>!!state.marks[id]?.[i],revised=id=>[0,1,2].every(i=>marked(id,i)),done=()=>days.filter((_,i)=>state.done[i+1]).length,solved=()=>all.filter(q=>q.j>=3&&marked(q.id,0)).length
const btn=(act,label,cls='',extra='')=>`<button class="${cls}" data-action="${act}" ${extra}>${label}</button>`
const ib=(act,ico,label,cls='')=>btn(act,icon(ico,20),'icon '+cls,`aria-label="${label}" title="${label}"`)
const check=(act,on,label)=>`<label class="check"><input type="checkbox" data-check="${act}" ${on?'checked':''}><span>${label}</span></label>`
function head(){
 document.body.classList.toggle('dark',!!state.dark)
 $('header').innerHTML=`<div class="wrap top">${btn('page:0','<img src="logo.svg" alt="">DSA Studio','brand')}<nav>${pages.map((t,i)=>btn('page:'+i,icon(pic[i])+t,page===i?'selected':'')).join('')}</nav><div class="tools">${langPicker()}${ib('theme',state.dark?'sun':'moon','Toggle theme')}${btn('profile',esc(user.name.split(/\s+/).map(x=>Array.from(x)[0]).slice(0,2).join('')),'avatar','aria-label="Profile"')}</div></div>`
}
const title=(text,other='')=>`<section class="title"><h1>${text}</h1><div class="flex">${other}</div></section>`
const stats=()=>`<section class="card progress"><h2>Your progress</h2><div class="metrics"><div class="ring" style="--pct:${done()/30*360}deg"><div><b>${Math.round(done()/30*100)}%</b><small>Complete</small></div></div><div class="nums">${[['circle-check-big','Days completed',done(),30],['code-xml','Practice solved',solved(),150],['bookmark-check','Questions revised',all.filter(q=>revised(q.id)).length,240]].map(([i,n,k,m])=>`<div>${icon(i)}<span>${n}</span><strong>${k} <small>/ ${m}</small></strong></div>`).join('')}</div></div><div class="statsfoot">${icon('flame',19)}<strong>${streak()} day streak</strong>${btn('profile','View details','text')}</div></section>`
function daily(){
 const day=days[d-1],first=Math.max(1,Math.min(26,d-2))
 return `${title(`Python DSA Bootcamp`, `<span class="date">${icon('calendar-days',17)}${new Date().toLocaleDateString(language==='mix'?'en-IN':language+'-IN',{weekday:'long',month:'short',day:'numeric',year:'numeric'})}</span>`)}
 <div class="grid"><section class="hero"><div class="flex"><b class="daytag">DAY ${d} OF 30</b><span class="time">${icon('clock-3',16)}60 min</span></div><h2>${day.title}</h2><p>${day.desc}</p><div class="flex">${btn('start',icon(state.done[d]?'book-open':'play',17)+(state.done[d]?'Review lesson':state.concept[d]||tab?'Continue lesson':'Start lesson'),'primary')}${btn('pick',icon('calendar-range',17)+'Change day','ghost')}</div></section>
 ${stats()}
 <section class="card lesson" id="lesson"><div class="tabs">${['Concepts','Solved','Practice','Revision'].map((s,i)=>btn('tab:'+i,icon(['book-open','square-check-big','code-xml','list-checks'][i])+s+([1,2].includes(i)?`<small>${i===1?3:5}</small>`:''),tab===i?'active':'')).join('')}</div>
 <div class="pad">${tab===0?concept(day):tab===3?revisionDay():questions()}</div></section>
 <aside><section class="card outline"><div class="between"><h2>Course roadmap</h2>${btn('page:1','View all','text')}</div>${Array.from({length:5},(_,i)=>dayRow(i+first)).join('')}
 <div class="between switch">${btn('day:'+(d-1),'Previous day','secondary',d===1?'disabled':'')}${btn('day:'+(d+1),'Next day','secondary',d===30?'disabled':'')}</div></section>
 <section class="card note"><div class="between"><h2>${icon('notebook-pen')} Mistake log</h2>${btn('note:',icon('plus',16)+'Add note','text')}</div><p>${tr("Day")} ${d} · ${state.notes.filter(n=>n.d===d).length} ${tr("Mistake log")}</p>${state.notes.filter(n=>n.d===d).slice(0,2).map(n=>btn('edit:'+n.id,esc(n.text),'noteLink')).join('')}</section></aside></div>`
}
function dayRow(i){
 return btn('day:'+i,`<span class="dayicon">${icon(dayIcons[i-1],20)}</span><span><small>Day ${String(i).padStart(2,'0')}</small><strong>${days[i-1].title}</strong></span>${state.done[i]?icon('circle-check',20):i===d?'<span class="current">Current</span>':'<span class="circle"></span>'}`,`dayrow ${i===d?'chosen':''} ${state.done[i]?'complete':''}`)
}
function concept(day){
 return `<h2 class="topic"><span>${icon('book-open',21)}</span>${day.what}</h2><p>${day.lesson}</p>
 ${d===11?visual():`<div class="example"><h3>${icon('scan-line')}Dry run</h3><p>${day.ex}</p></div>`}
 ${d===11?`<p>${day.ex}</p>`:''}
 <div class="tip">${icon('lightbulb',21)}<div><strong>Quick trick</strong><p>${day.tip}</p></div></div>
 <div class="between end">${check('concept',state.concept[d],'Concept understood')}${btn('tab:1','See solved examples','primary')}</div>`
}
const stages=[['Start with an empty path','Abhi koi choice nahi li. Pehle 0 try karo.'],['Choose 0','Path 0 hai. Ab 0 ya 1 jod sakte ho.'],['Explore 00','Do bits ho gaye. 00 save karo.'],['Undo the last choice','Last 0 hatao. Wapas 0 par aakar 1 try karo.'],['Explore 01','01 save karo. Ab dono choices undo karo.'],['Choose 1','Pehli branch poori hui. Ab 1 se shuru karo.'],['Explore 10','10 save karo. Last bit undo karo.'],['Explore 11','11 bhi mil gaya. Saare chaar answers ready hain.']]
function visual(){
 let k=[0,1,3,1,4,2,5,6][stage],path=[0,...(k>0?[k===1||k===3||k===4?1:2]:[]),k]
 const xy=[[170,21],[91,78],[249,78],[47,135],[134,135],[206,135],[293,135]]
 return `<div class="diagram"><div class="between"><h3>${icon('git-fork',19)}Backtracking visualizer</h3><small>${tr("stage")} ${stage+1} / 8</small></div><div class="vis"><svg viewBox="0 0 340 161" role="img" aria-label="Decision tree for two binary digits">${xy.map(([x,y],i)=>{let [a,b]=xy[Math.floor((i-1)/2)]||[];return i?`<path d="M${a} ${b} L${x} ${y}" stroke="${path.includes(i)?'#8254fa':'#c8c3ea'}" stroke-width="2.3"/>`:''}).join('')}${xy.map(([x,y],i)=>`<g transform="translate(${x} ${y})"><rect x="-24" y="-16" width="48" height="32" rx="9" fill="${i===k?'#7042ef':path.includes(i)?'#e3dbff':'#fff'}" stroke="${path.includes(i)?'#8154ff':'#c5bce9'}" stroke-width="1.5"/><text y="5" font-size="15" font-weight="600" text-anchor="middle" fill="${i===k?'white':'#51427c'}">${['[ ]','0','1','00','01','10','11'][i]}</text></g>`).join('')}</svg><div><b>${stages[stage][0]}</b><p>${language==="mix"?stages[stage][1]:lessons.steps[stage][Object.keys(languages).indexOf(language)]}</p><div class="flex">${btn('step:-1','Back','secondary',stage?'':'disabled')}${btn('step:1',stage===7?'Replay':'Next step','primary')}</div></div></div></div>`
}
function questions(){
 const sample=tab===1,list=all.filter(q=>q.d===d&&(q.j<3)===sample)
 return `<h2>${sample?'Solved examples':'Practice questions'}</h2><p>${sample?'Open a solution to follow the variables step by step.':'Try it first. Open the hint if you get stuck.'}</p>${list.map(q=>qrow(q)).join('')}<div class="right end">${btn('tab:'+(tab+1),sample?'Start practice':'Review checklist','primary')}</div>`
}
function qrow(q,full=false){
 return btn('q:'+q.id,`${icon(marked(q.id,0)?'circle-check':'circle',18)}<span>${full?`<small>Day ${q.d} · ${days[q.d-1].title} · ${q.j<3?'Solved':'Practice'}</small>`:''}${q.name}</span><small class="diff ${q.diff}">${q.diff}</small>${icon('chevron-right',16)}`,'qrow '+(marked(q.id,0)?'isDone':''))
}
const labels=q=>[q.j<3?'Approach understood':'Solved independently','Traced edge cases','Retried without hints']
function checks(q){return `<div class="checks">${labels(q).map((s,i)=>check(q.id+':'+i,marked(q.id,i),s)).join('')}</div>`}
function revisionDay(){
 return `<h2>Day ${d} checklist</h2><p>Check each completed step. Review the rest later.</p>${check('concept',state.concept[d],'Concept understood')}${all.filter(q=>q.d===d).map(q=>`<div class="revrow">${qrow(q)}${checks(q)}</div>`).join('')}<div class="between end">${btn('complete',icon('check')+(state.done[d]?'Reopen day':'Complete day'),'primary')}${d<30?btn('day:'+(d+1),'Next day','secondary'):''}</div>`
}
function roadmap(){return title('30-day roadmap',`${done()} / 30 days completed`)+`<div class="road">${chapters.map(([a,b,s])=>`<section class="card"><h2>${s}</h2>${Array.from({length:b-a+1},(_,i)=>dayRow(a+i)).join('')}</section>`).join('')}</div>`}
function bank(){
 return title(page===2?'Practice library':'Revision',page===2?`${solved()} / 150 solved`:`${all.filter(q=>revised(q.id)).length} / 240 revised`)+`<div class="card pad"><div class="filters"><label>${icon('search')}<input type="search" placeholder="Search questions or topics" aria-label="Search questions" id="search" value="${esc(query)}"></label>${select('chapter',['All chapters',...chapters.map(x=>x[2])],chapter)}${select('level',['All','Easy','Medium','Hard'],level)}${select('filter',page===2?['All','Unsolved','Solved']:['All','To revise','Revised'],filter)}</div><div id="results">${results()}</div></div>`
}
function select(key,options,val){return `<select id="${key}" aria-label="${key}">${options.map((t,i)=>`<option ${val===(key==='chapter'?i:t)?'selected':''}>${t}</option>`).join('')}</select>`}
function results(){
 const c=chapters[chapter-1],rows=all.filter(q=>(page===3||q.j>=3)&&(!c||q.d>=c[0]&&q.d<=c[1])&&(level==='All'||q.diff===level)&&(`day ${q.d} ${q.name} ${q.task} ${days[q.d-1].title}`).toLowerCase().includes(query.toLowerCase().trim())&&(filter==='All'||(page===2?marked(q.id,0)=== (filter==='Solved'):revised(q.id)===(filter==='Revised'))))
 return `<p>${rows.length} questions</p>`+rows.map(q=>page===2?qrow(q,true):`<div class="revrow">${qrow(q,true)}${checks(q)}</div>`).join('')+(rows.length?'':'Try a different chapter or filter.')
}
function notes(){
 return title('Mistake log',btn('note:',icon('plus')+'Add note','primary'))+`<div class="card pad"><div class="filters">${select('only',['All','Open','Resolved'],only)}<span>${state.notes.length} saved</span></div>`+(state.notes.length?state.notes.filter(n=>only==='All'||n.fixed===(only==='Resolved')).map(n=>`<div class="entry"><div class="between"><strong>Day ${n.d} · ${esc(n.q?get(n.q).name:days[n.d-1].title)}</strong><div class="flex">${ib('edit:'+n.id,'pencil','Edit note')}${ib('delete:'+n.id,'trash-2','Delete note')}</div></div><p>${esc(n.text)}</p>${n.fix?`<b>Next time</b><p>${esc(n.fix)}</p>`:''}<div class="between">${check('fixed:'+n.id,n.fixed,'Resolved')}${btn(n.q?'q:'+n.q:'day:'+n.d,n.q?'Retry question':'Open lesson','text')}</div></div>`).join('')||`<p>No ${only.toLowerCase()} notes.</p>`:`<div class="empty">${icon('notebook-pen',36)}<h2>Save your first mistake</h2><p>Save what went wrong and how to fix it.</p></div>`)+`</div>`
}
function render(){head();$('main').innerHTML=page===0?daily():page===1?roadmap():page===4?notes():bank();icons()}


const modal=$('dialog')
function show(content,wide=false){
 modal.className=wide?'wide':''
 modal.innerHTML=content
 if(!modal.open)modal.showModal()
 modal.scrollTop=0;icons()
}
function mtitle(t){return `<div class="between mtitle"><h2>${t}</h2>${ib('close','x','Close')}</div>`}
function profile(){
 show(mtitle(tr('Your progress'))+`<div class="pad"><div class="identity"><b>${esc(user.name)}</b>${esc(user.email)}</div>${stats()}<p>${tr("review")} · ${Object.keys(state.active).length}<br>${tr("testPassed")} · ${Object.keys(state.passed).length} / 240</p><p>Progress is saved to your account.</p><div class="flex">${btn('export',icon('download')+'Export','primary')}${btn('import',icon('upload')+'Import','secondary')}<input hidden type="file" accept=".json" id="backup"></div><p id="importmessage"></p>${btn("logout",icon("log-out")+tr("logout"),"signout")}</div>`)
}
function picker(){
 show(mtitle('Choose a day')+`<div class="pad"><div class="pick">${days.map((day,i)=>btn('day:'+(i+1),i+1,`${state.done[i+1]?'finished':''} ${i+1===d?'primary':'secondary'}`,`title="${day.title}"`)).join('')}</div><p>Day ${d} · ${days[d-1].title}</p>${btn('page:1','View full roadmap','text')}</div>`)
}
function note(id='',edit){
 const n=edit?state.notes.find(x=>x.id===edit):{d:id?get(id).d:d,q:id,text:'',fix:''}
 show(mtitle(edit?'Edit mistake':'Add a mistake')+`<form class="pad" id="noteform" data-id="${edit||''}"><label>Lesson<select id="noteDay">${days.map((day,i)=>`<option value="${i+1}" ${n.d===i+1?'selected':''}>Day ${i+1} · ${day.title}</option>`).join('')}</select></label><label>Question<select id="noteQ">${qoptions(n.d,n.q)}</select></label><label>What went wrong?<textarea required id="mistake" placeholder="Missing base case" maxlength="6000">${esc(n.text)}</textarea></label><label>Next time (optional)<textarea id="fix" placeholder="What to try next" maxlength="6000">${esc(n.fix)}</textarea></label><button class="primary" type="submit">Save note</button></form>`)
}
function qoptions(day,q){return '<option value="">General lesson note</option>'+all.filter(x=>x.d===day).map(x=>`<option value="${x.id}" ${q===x.id?'selected':''}>${x.name}</option>`).join('')}
function question(id){
 qid=id
 const q=get(id),sample=q.j<3,following=all[all.indexOf(q)+1]
 show(mtitle(q.name)+`<div class="pad problem"><div class="between"><div class="flex"><span class="diff ${q.diff}">${q.diff}</span><small>Day ${q.d} · ${sample?'Solved example':'Practice'} ${q.j+(sample?1:-2)}</small></div>${btn('note:'+id,icon('notebook-pen',16)+'Add mistake','text')}</div>
 <p>${language==="mix"?"":tr("intro")+"<br>"}<strong>${esc(q.task)}</strong></p>${language==="mix"?"":`<details class="original"><summary>${tr("Original explanation")} · Hinglish</summary><p>${esc(original[q.d-1].qs[q.j].task)}</p></details>`}
 <details><summary>${icon('lightbulb')}Hint</summary><p>${esc(q.hint)}</p></details>
 <details open><summary>${icon('flask-conical')}Test cases</summary><div class="cases">${q.tests.map(([a,b],i)=>`<div><code>solve${esc(a.replace(/,\)$/,')'))}</code><small>Expected</small><code>${esc(b)}</code><div id="res${i}"></div></div>`).join('')}</div></details>
 ${sample?solution(q):''}
 <div class="between editorHead"><h3>${icon('code-xml')}Python 3</h3>${btn('reset','Reset code','text')}</div>
 <textarea id="editor" aria-label="Python code" autocorrect="off" autocomplete="off" autocapitalize="off" spellcheck="false">${esc(state.code[id]??(sample?q.code:q.start))}</textarea>
 <div class="runbar">${btn('run',icon('play',16)+'Run tests','primary','id="run"')}<span role="status" id="status">${state.passed[id]?tr('lastOK'):''}</span></div><div id="testoutput"></div>${sample?'':solution(q)}
 <h3>Revision checklist</h3>${checks(q)}${following&&following.d===q.d?`<div class="right">${btn('q:'+following.id,q.j===2?'Start practice':'Next question','secondary')}</div>`:btn('review:'+q.d,'Day checklist','secondary')}</div>`,true)
}
function solution(q){return `<details class="solution"><summary>${icon('eye')}Reveal solution</summary><p>${esc(q.hint)}</p>${language==="mix"?breakdown(q):q.diff==="Hard"?hardGuide(q):""}<div class="between"><b>Python solution</b>${btn('copy',icon('copy',15)+'Copy code','text')}</div><pre>${esc(q.code)}</pre><div class="between"><h3>Dry run · Case 1</h3><small id="stepNo"></small></div><p>Move the slider to inspect each line and its variables.</p><input aria-label="Dry run step" type="range" id="trace" min="0" max="${q.trace.length-1}" value="0"><div id="snapshot">${tracehtml(q,0)}</div></details>`}
function tracehtml(q,i){let [n,vals]=q.trace[i];return `<small>${tr("stage")} ${i+1} / ${q.trace.length}${q.trace.length===100?' (first 100 steps)':''} · ${tr("line")} ${n}</small><pre>${esc(q.code.split('\n')[n-1].trim())}\n${esc(vals)}</pre>`}
function stop(){clearTimeout(runTime);runner?.terminate();runner=null}
function run(){
 if(runner){stop();$('#run').textContent=tr('Run tests');$('#status').textContent=tr('cancelRun');return}
 const q=get(qid),code=$('#editor').value
 let status=$('#status'),b=$('#run')
 function finish(msg){status.textContent=msg;b.textContent=tr('Run tests');stop()}
 delete state.passed[qid];save(true)
 $('#testoutput').innerHTML=''
 q.tests.forEach((_,i)=>$('#res'+i).innerHTML='')
 b.textContent=tr('stop');status.textContent=tr('startPython')+'…'
 try{
 runner=new Worker('worker.js')
 runTime=setTimeout(()=>finish('Python took too long to load. Try again.'),120000)
 runner.onerror=e=>finish(e.message||'Python failed to load. Try again.')
 runner.onmessage=({data})=>{
 if(data.progress){status.textContent=tr('startPython')+' · '+data.progress+' / 9';return}
 if(data.ready){clearTimeout(runTime);status.textContent=tr('runPython');runTime=setTimeout(()=>finish('Time limit reached. Check your loops.'),5000);return}
 if(data.error)return finish(data.error)
 let n=0
 data.cases.forEach((t,i)=>{
 if(t.ok)n++
 $('#res'+i).innerHTML=`<b class="${t.ok?'pass':'fail'}">${tr(t.ok?'Passed':'Failed')}</b>`
 if(!t.ok||t.logs)$('#testoutput').innerHTML+=`<small>Case ${i+1}</small><pre>${esc(t.logs)}${t.ok?'':'Got '+esc(t.actual)+'\nExpected '+esc(q.tests[i][1])}</pre>`
 })
 if(n===3&&code===$('#editor').value){
 state.passed[qid]=1
 if(q.j>=3){(state.marks[qid]??={})[0]=true;$('.problem .check input').checked=true}
 save(true);render()
 }
 finish(n+' / 3 '+tr('testsOK')+(code!==$('#editor').value?' · Code changed, run again':''))
 }
 runner.postMessage({code,tests:q.tests})
 }catch(e){finish(e.message)}
}
function close(){stop();qid='';modal.close()}
function openDay(i,t){close();page=0;state.day=d=i;tab=t??state.last[i]??0;stage=0;save();render();window.scrollTo(0,0)}
function goTab(t){tab=t;state.last[d]=t;save();render();$('#lesson').scrollIntoView({block:'start'})}
modal.addEventListener('cancel',()=>{stop();qid=''})
document.addEventListener('click',async e=>{
 let b=e.target.closest('[data-action]')
 if(!b)return
 let [a,v]=b.dataset.action.split(':'),i=Number(v)
 switch(a){
 case 'page':close();page=i;filter=only=level='All';chapter=0;query='';render();window.scrollTo(0,0);break
 case 'theme':state.dark=!state.dark;save();head();icons();break
 case 'logout':await logout();break
 case 'profile':profile();break
 case 'pick':picker();break
 case 'day':openDay(i);break
 case 'tab':goTab(i);break
 case 'start':save(true);goTab(tab);break
 case 'step':stage=(stage+i+8)%8;$('.diagram').outerHTML=visual();icons();break
 case 'complete':state.done[d]=!state.done[d];save(true);render();toast(tr(state.done[d]?'doneMsg':'reopened'));break
 case 'close':close();break
 case 'q':stop();question(v);break
 case 'note':stop();note(v);break
 case 'edit':note('',v);break
 case 'delete':if(confirm(tr('erase'))){state.notes=state.notes.filter(n=>n.id!==v);save();render()}break
 case 'reset':if(confirm(tr('original'))){delete state.code[qid];delete state.passed[qid];save();stop();question(qid)}break
 case 'copy':try{await navigator.clipboard.writeText(get(qid).code);b.textContent='Copied'}catch{let r=document.createRange();r.selectNodeContents($('.solution pre'));window.getSelection().removeAllRanges();window.getSelection().addRange(r);b.textContent='Selected'}break
 case 'run':run();break
 case 'review':openDay(i,3);goTab(3);break
 case 'export':{const link=document.createElement('a');link.download='DSA-Studio-'+dateKey()+'.json';link.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);break}
 case 'import':$('#backup').click();break
 }
})
document.addEventListener('change',async e=>{
 const el=e.target
 if(el.dataset.check){
 let [k,v]=el.dataset.check.split(':')
 if(k==='concept')state.concept[d]=el.checked
 else if(k==='fixed')state.notes.find(n=>n.id===v).fixed=el.checked
 else (state.marks[k]??={})[v]=el.checked
 save(true);render();return
 }
 switch(el.id){
 case 'language':
 language=el.value;prepareLessonContent()
 all.forEach(q=>Object.assign(q,days[q.d-1].qs[q.j]))
 save();render();return
 case 'chapter':chapter=el.selectedIndex;break
 case 'filter':filter=el.value;break
 case 'level':level=el.value;break
 case 'only':only=el.value;break
 case 'noteDay':$('#noteQ').innerHTML=qoptions(+el.value);return
 case 'backup':
 try{
 if(!el.files[0])return
 const x=JSON.parse(await el.files[0].text())
 if(!Number.isInteger(x.day)||x.day<1||x.day>30||!Array.isArray(x.notes)||!x.notes.every(n=>/^\d+$/.test(n.id)&&Number.isInteger(n.d)&&days[n.d-1]&&(!n.q||get(n.q))&&typeof n.text==='string')||!['done','marks','active','concept','last','code','passed'].every(k=>x[k]&&typeof x[k]==='object'&&!Array.isArray(x[k]))||!Object.values(x.last).every(n=>[0,1,2,3].includes(n))||!Object.values(x.marks).every(m=>m&&typeof m==='object')||!Object.values(x.code).every(s=>typeof s==='string'))throw Error()
 if(confirm('Replace this browser’s progress with the selected backup?')){state=x;save();openDay(x.day);toast('Backup restored')}
 }catch{$('#importmessage').textContent='Choose a valid DSA Studio backup.'}
 return
 default:return
 }
 render()
})
document.addEventListener('input',e=>{
 let el=e.target
 if(el.id==='editor'){state.code[qid]=el.value;delete state.passed[qid];save();if(!runner)$('#status').textContent=tr('changes')}
 if(el.id==='trace')$('#snapshot').innerHTML=tracehtml(get(qid),+el.value)
 if(el.id==='search'){query=el.value;$('#results').innerHTML=results();icons()}
})
document.addEventListener('keydown',e=>{
 const el=e.target
 if(el.id!=='editor')return
 if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();run();return}
 if(e.key==='Tab'&&!e.shiftKey||e.key==='Enter'){
 e.preventDefault()
 let line=el.value.slice(0,el.selectionStart).split('\n').pop()
 el.setRangeText(e.key==='Tab'?'    ':'\n'+line.match(/^ */)[0]+(line.trim().endsWith(':')?'    ':''),el.selectionStart,el.selectionEnd,'end')
 el.dispatchEvent(new Event('input',{bubbles:true}))
 }
})
document.addEventListener('submit',e=>{
 e.preventDefault()
 const id=e.target.dataset.id,existing=state.notes.find(n=>n.id===id)
 if(!$('#mistake').value.trim())return
 let n={id:id||String(Date.now()),q:$('#noteQ').value,d:+$('#noteDay').value,text:$('#mistake').value.trim(),fix:$('#fix').value.trim(),fixed:existing?.fixed||false}
 if(existing)Object.assign(existing,n);else state.notes.unshift(n)
 only='All';save(true);render();toast(tr('notesSaved'))
 if(qid)question(qid);else close()
})
render()


function breakdown(q){
const guide={
 'Trapped rainwater':['[3, 0, 2, 0, 4] mein beech ke 3 bars ko alag dekho.','Left ki wall 3 hai, right ki 4. Paani ki limit 3 hai.','Depths 3, 1 aur 3 hain. Total 7. Do pointers se har bar ek baar process hoti hai.','O(n) time · O(1) extra space'],
 'Sliding maximum':['[2, 4, 1, 6] aur k = 2 lo. Queue mein values ke indices rakho.','4 aate hi 2 hatao. 4 bada bhi hai aur baad tak window mein rahega.','1 ko 4 ke peeche rakho. 6 aane par purana 4 expire hua aur 1 bhi chhota hai. Answers [4, 4, 6].','O(n) time · O(k) extra space'],
 'Minimum capacity':['[1, 2, 3, 4, 5] ko 2 din mein bhejna hai. Capacity 5 se kam nahi ho sakti aur 15 kaafi hai.','Capacity 8 par groups [1,2,3], [4], [5] hain. Teen din lagenge.','9 par [1,2,3] aur [4,5] fit hain. 8 fail aur 9 pass, toh minimum 9 hai.','O(n log(sum + 1)) time · O(1) extra space'],
 'N-Queens count':['Ek row mein ek queen fix karo. Ab permutations of columns try karne hain.','(0, 1) par queen ho toh row 1 mein columns 0, 1, 2 unsafe hain. Sirf 3 bacha.','4 × 4 par columns [1,3,0,2] ek valid answer hai. Mirror arrangement doosra hai. Naya set banane se purana state safe rehta hai.','Search mein at most n! complete column permutations hain. Pruning se invalid branches jaldi rukti hain.'],
 'Largest histogram rectangle':['[3, 1, 4, 4, 2] mein 4 aur 4 ko adjacent rakho.','2 aate hi 4 ki height aage nahi chal sakti. Stack se 4 wali bars ek-ek karke nikalo.','Pehle width 1, phir 2 milegi. Best area 4 × 2 = 8. End ka extra zero bachi bars ko process karwata hai.','O(n) time · O(n) extra space'],
 'Running median':['[5, 1] ke liye lower half [1] aur upper half [5] hai. Median 3 hai.','4 ko insert karke rebalance karo. Lower half [1,4] aur upper half [5] hua.','Ab odd count hai toh lower half ka maximum 4 answer hai. Python mein negative numbers se max-heap banta hai.','O(log n) per insert · O(n) extra space'],
 'Maximum path sum':['[1, 2, 3, 4] values wale first tree mein root 1 ke left se gain 2 aur right se 3 + 4 milta hai.','Root par dono branches jodkar 2 + 1 + 3 + 4 = 10 mila.','Parent ko dono branches nahi bhej sakte kyunki path fork karega. Negative-only input ke liye best ko 0 se start mat karo.','O(n) time · O(height) call stack'],
 'Minimum semesters':['Pehle example mein tasks 0 aur 1 dono ready hain. Ye ek hi semester mein finish honge.','Ab 2 ready hai. Use next semester mein lo. 3 tabhi ready hoga jab 2 khatam hoga.','Total 3 rounds. Agar pending tasks bache aur ready list khaali ho, toh cycle hai.','O(V + E) time · O(V) extra space'],
 'All pairs distances':['0 se 1 ka direct edge 9 hai. Missing edges ko infinity aur self distance ko 0 likho.','Node 2 ko intermediate bana kar 0 se 2 ka 2 aur 2 se 1 ka 3 jodo.','5 direct cost 9 se kam hai. Matrix mein 5 likho. Har k ko outer loop mein rakhkar yehi update karo.','O(V³) time · O(V²) matrix'],
 'Edit distance':['abc se ac banane mein pehla a already match hai. Ab bc aur c bache.','b aur c match nahi karte. Replace, delete aur insert teen choices ki remaining cost dekho.','b delete karne par c aur c equal hain. Cost 1 hai. Cache same suffix pair ko dobara solve hone se bachata hai.','O(mn) states · O(mn) cache plus recursion'],
 'Distinct subsequences':['s = aa aur t = a lo. Empty subsequence ka ek way hai. Start [1,0] se karo.','Pehle a ke baad [1,1]. Doosre a ke baad [1,2]. Dono indices alag choices hain.','Target ko end se update karo taaki ek source letter ek round mein do baar use na ho.','O(mn) time · O(n) extra space for target length n'],
 'Minimum covering window':['ADOBECODEBANC mein ABC cover karna hai. Pehli valid window ADOBEC hai.','Left se A hataoge toh window invalid hogi. Right ko next A tak badhao, phir left se extra letters hatao.','Aakhir mein BANC length 4 milta hai. Repeated target letters ke liye set ki jagah frequency counts rakho.','O(m + n) time · O(distinct letters) extra space']
}[q.name]
return guide?`<h3>Break it down</h3><ol>${guide.slice(0,3).map(v=>`<li>${esc(v)}</li>`).join('')}</ol><p><b>${esc(guide[3])}</b></p>`:''
}

