import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {tmpdir} from 'node:os'
import {mkdtempSync,rmSync} from 'node:fs'
import {once} from 'node:events'
import {join} from 'node:path'
test('Two verified users, sessions, saved progress and replay protection',{timeout:20000},async t=>{
 const dir=mkdtempSync(join(tmpdir(),'dsa-'))
 const port=26000+Math.floor(Math.random()*8000),origin='http://127.0.0.1:'+port
 const child=spawn(process.execPath,['server.mjs','--local'],{env:{...process.env,PORT:port,NODE_ENV:'test',DATA_DIR:dir}})
 t.after(async()=>{child.kill();await once(child,'exit');rmSync(dir,{recursive:true,force:true})})
 await once(child.stdout,'data')
 let cookie=''
 const call=(url,body,method=body?'POST':'GET')=>fetch(origin+url,{method,body:JSON.stringify(body),headers:{'Content-Type':'application/json','X-DSA':'1',origin,cookie},redirect:'manual'})
 assert.equal((await call('/learn')).status,302)
 assert.equal((await call('/course.js')).status,401)
 assert.equal((await call('/api/me')).status,401)
 assert.equal((await call('/api/code',{email:'bad',mode:'signup',lang:'en',name:'A'})).status,400)
 async function login(email,mode){
 const output=once(child.stdout,'data')
 let req={email,mode,name:'Student',lang:'kn'}
 assert.equal((await call('/api/code',req)).status,200)
 const code=String((await output)[0]).match(/\d{6}/)[0]
 assert.equal((await call('/api/code',req)).status,429)
 assert.equal((await call('/api/verify',{email,code:'wrong'})).status,400)
 const ok=await call('/api/verify',{email,code})
 assert.equal(ok.status,200)
 assert.match(ok.headers.get('set-cookie'),/HttpOnly/)
 cookie=ok.headers.get('set-cookie').split(';')[0]
 assert.equal((await call('/api/verify',{email,code})).status,400)
 assert.equal((await call('/learn')).status,200)
 assert.equal((await call('/course.js')).status,200)
 }
 await login('test@example.org','signup')
 const progress={day:12,done:{1:true},notes:[],marks:{},code:{},active:{},concept:{},last:{},passed:{}}
 const data={owner:'test@example.org',rev:0,lang:'te',progress}
 assert.equal((await call("/api/progress",{...data,owner:"someone@example.org"},"PUT")).status,401)
 assert.equal((await call('/api/progress',data,'PUT')).status,200)
 assert.equal((await call('/api/progress',data,'PUT')).status,409)
 assert.deepEqual((await (await call('/api/me')).json()).progress,progress)
 const first=cookie
 await login('second@example.org','signup')
 assert.equal((await (await call('/api/me')).json()).progress,null)
 await call('/api/logout',{})
 assert.equal((await call('/api/me')).status,401)
 cookie=first
 assert.equal((await call('/api/me')).status,401)
 await login('test@example.org','login')
 assert.equal((await (await call('/api/me')).json()).lang,'te')
})

import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
test('Language choices preserve all 30 lessons, 240 solutions and 720 test cases',()=>{
 const src=name=>readFileSync(name,'utf8')
 const original=JSON.parse(src('course.js').slice(11))
 const texts=JSON.parse(src('lessons.json'))
 assert.equal(original.length,30)
 assert.equal(texts.days.length,30)
 assert.equal(texts.qs.length,240)
 const code=src('public/languages.js')+'\n'+src('public/study.js').replace('\nboot()\n','\n')+'\nlessons=translations;language=choice;prepareLessonContent();'
 for(const lang of ['en','hi','kn','te','mix']){
 const days=structuredClone(original)
 const context={days,choice:lang,translations:texts,structuredClone,localStorage:{setItem(){},getItem(){}},document:{documentElement:{},addEventListener(){}},window:{addEventListener(){}}}
 runInNewContext(code,context)
 days.forEach((d,i)=>{
 assert.equal(d.qs.length,8)
 assert.ok(d.lesson && d.tip && d.desc && !d.lesson.includes('undefined'))
 d.qs.forEach((q,j)=>{
 assert.ok(q.task && q.hint && !q.task.includes('undefined'))
 assert.equal(q.code,original[i].qs[j].code)
 assert.equal(q.tests.length,3)
 assert.deepEqual(q.tests,original[i].qs[j].tests)
 })
 })
 }
})
