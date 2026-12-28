import express from 'express'
import helmet from 'helmet'
import nodemailer from 'nodemailer'
import validator from 'validator'
import {DatabaseSync} from 'node:sqlite'
import {createHash,randomBytes,randomInt,createHmac,timingSafeEqual} from 'node:crypto'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'

const cfg=process.env, dir=import.meta.dirname
const local=process.argv.includes('--local')&&cfg.NODE_ENV!=='production'
const port=Number(cfg.PORT||process.argv[process.argv.indexOf('--port')+1])||3000
const origin=local?`http://127.0.0.1:${port}`:cfg.APP_ORIGIN
const langList=['en','hi','kn','te','mix']
if(!local && (!origin||!origin.startsWith('https://')||new URL(origin).origin!==origin||!cfg.SMTP_HOST||!cfg.SMTP_USER||!cfg.SMTP_PASS||!validator.isEmail(cfg.SMTP_FROM||'')||Buffer.byteLength(cfg.AUTH_SECRET||'')<32))throw Error('Set HTTPS APP_ORIGIN, SMTP settings and a random AUTH_SECRET in .env. See README.md.')
const secret=local?randomBytes(32):cfg.AUTH_SECRET
const mail=local?null:nodemailer.createTransport({host:cfg.SMTP_HOST,port:+cfg.SMTP_PORT||587,secure:+cfg.SMTP_PORT===465,requireTLS:true,auth:{user:cfg.SMTP_USER,pass:cfg.SMTP_PASS},connectionTimeout:10000,socketTimeout:20000,disableFileAccess:true,disableUrlAccess:true})
const directory=resolve(cfg.DATA_DIR||dir+'/data')
mkdirSync(directory,{recursive:true,mode:0o700})
const db=new DatabaseSync(resolve(directory,local?'local.sqlite':'studio.sqlite'))
db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
CREATE TABLE IF NOT EXISTS students (id INTEGER PRIMARY KEY,email TEXT UNIQUE NOT NULL,name TEXT NOT NULL,lang TEXT NOT NULL,progress TEXT,rev INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS codes (email TEXT PRIMARY KEY,hash BLOB NOT NULL,created INTEGER,tries INTEGER,name TEXT,lang TEXT);
CREATE TABLE IF NOT EXISTS sessions (sid TEXT PRIMARY KEY,uid INTEGER REFERENCES students(id),expires INTEGER);
CREATE TABLE IF NOT EXISTS limits (id TEXT PRIMARY KEY,n INTEGER,until INTEGER);`)
const run=(s,...p)=>db.prepare(s).run(...p),one=(s,...p)=>db.prepare(s).get(...p)
const hash=t=>createHash('sha256').update(t).digest('hex')
const otpHash=(email,otp)=>createHmac('sha256',secret).update(email+'\0'+otp).digest()
const cookie=local?'studio':'__Host-studio',week=7*86400000
const flags={httpOnly:true,sameSite:'lax',secure:!local,path:'/'}
const sid=req=>hash((req.headers.cookie||'').split(/;\s*/).find(v=>v.startsWith(cookie+'='))?.slice(cookie.length+1)||'')
function current(req){return one('SELECT students.* FROM sessions JOIN students ON students.id=sessions.uid WHERE sid=? AND expires>?',sid(req),Date.now())}
const app=express()
app.disable('x-powered-by')
if(Number(cfg.PROXY_HOPS)>0)app.set('trust proxy',Number(cfg.PROXY_HOPS))
app.use(helmet({strictTransportSecurity:!local,contentSecurityPolicy:{directives:{defaultSrc:["'self'"],scriptSrc:["'self'","'wasm-unsafe-eval'"],connectSrc:["'self'"],workerSrc:["'self'"],styleSrc:["'self'","'unsafe-inline'"],frameAncestors:["'none'"],upgradeInsecureRequests:local?null:[]}}}))
app.use((req,res,next)=>{
 res.set('Cache-Control','private, no-store')
 if(!['GET','HEAD'].includes(req.method)){
 const allowed=local?[origin,`http://localhost:${port}`]:[origin]
 if(!allowed.includes(req.headers.origin)||!req.is('application/json')||req.get('x-dsa')!=='1')return res.status(403).json({error:'denied'})
 }
 next()
})
app.use(express.json({limit:'1200kb'}))
const fail=(res,key,status=400)=>res.status(status).json({error:key})
function limit(key,max){
 const id=hash(key),now=Date.now()
 run('DELETE FROM limits WHERE until<=?',now)
 return one('INSERT INTO limits VALUES(?,1,?) ON CONFLICT(id) DO UPDATE SET n=n+1 RETURNING n',id,now+3600000).n>max
}
const subjects={en:'Your sign-in code',hi:'आपका लॉगिन कोड',kn:'ನಿಮ್ಮ ಲಾಗಿನ್ ಕೋಡ್',te:'మీ లాగిన్ కోడ్',mix:'Aapka login code'}
const mails={en:'Valid for 10 minutes. Never share this code. Ignore this message if you did not request it.',hi:'यह कोड 10 मिनट तक मान्य है। इसे किसी से साझा न करें। अगर आपने अनुरोध नहीं किया तो इस ईमेल को अनदेखा करें।',te:'ఈ కోడ్ 10 నిమిషాలు మాత్రమే చెల్లుతుంది. ఎవరితోనూ పంచుకోవద్దు. మీరు అడగకపోతే ఈ సందేశాన్ని విస్మరించండి.',kn:'ಈ ಕೋಡ್ 10 ನಿಮಿಷಗಳವರೆಗೆ ಮಾನ್ಯ. ಯಾರೊಂದಿಗೂ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ. ನೀವು ಕೇಳದಿದ್ದರೆ ಈ ಸಂದೇಶವನ್ನು ಕಡೆಗಣಿಸಿ.',mix:'Code 10 minute tak valid hai. Kisi ko mat batana. Agar aapne request nahi kiya toh ignore karein.'}
app.post('/api/code',async(req,res)=>{
 const {mode,name,lang}=req.body||{}
 const email=String(req.body?.email||'').trim().toLowerCase()
 if(!validator.isEmail(email,{allow_utf8_local_part:false})||email.length>254||!langList.includes(lang)||!['signup','login'].includes(mode))return fail(res,'invalid')
 if(mode==='signup'&&(typeof name!=='string'||!name.trim()||name.length>60||/[\u0000-\u001f]/.test(name)))return fail(res,'badname')
 const now=Date.now()
 run('DELETE FROM codes WHERE created<=?',now-600000)
 run('DELETE FROM sessions WHERE expires<=?',now)
 if(limit('send'+req.ip,35)||one('SELECT 1 FROM codes WHERE email=? AND created>?',email,now-60000)||limit('mail'+email,6))return fail(res,'slow',429)
 const code=String(randomInt(1000000)).padStart(6,'0')
 run('INSERT OR REPLACE INTO codes VALUES(?,?,?,0,?,?)',email,otpHash(email,code),now,mode==='signup'?name.trim():null,lang)
 try{
 if(local)console.log('Local OTP:',code)
 else await mail.sendMail({from:{name:'DSA Studio',address:cfg.SMTP_FROM},to:email,subject:'DSA Studio · '+subjects[lang],text:`${subjects[lang]}: ${code}\n\n${mails[lang]}`})
 res.json({ok:true})
 }catch{run('DELETE FROM codes WHERE email=? AND created=?',email,now);fail(res,'mail',503)}
})
app.post('/api/verify',(req,res)=>{
 const email=String(req.body?.email||'').trim().toLowerCase(), code=String(req.body?.code||'')
 if(limit('try'+req.ip,100))return fail(res,'slow',429)
 const row=one('SELECT * FROM codes WHERE email=?',email)
 if(!row||row.tries>=5||row.created+600000<=Date.now())return fail(res,'expired')
 if(!/^\d{6}$/.test(code)||!timingSafeEqual(otpHash(email,code),row.hash)){
 run('UPDATE codes SET tries=tries+1 WHERE email=?',email)
 return fail(res,'wrong')
 }
 if(!run('DELETE FROM codes WHERE email=? AND created=? AND tries<5',email,row.created).changes)return fail(res,'expired')
 const existing=one('SELECT id FROM students WHERE email=?',email)
 if(!existing&&!row.name)return fail(res,'noaccount',404)
 if(!existing)run('INSERT INTO students(email,name,lang) VALUES(?,?,?)',email,row.name,row.lang)
 const uid=existing?.id||one('SELECT id FROM students WHERE email=?',email).id
 const token=randomBytes(32).toString('hex')
 run('DELETE FROM sessions WHERE sid=?',sid(req))
 run('INSERT INTO sessions VALUES(?,?,?)',hash(token),uid,Date.now()+week)
 res.cookie(cookie,token,{...flags,maxAge:week}).json({ok:true})
})
app.post('/api/logout',(req,res)=>{run('DELETE FROM sessions WHERE sid=?',sid(req));res.clearCookie(cookie,flags).json({ok:true})})
app.get(['/', '/login','/signup'],(req,res)=>current(req)?res.redirect('/learn'):res.sendFile(dir+'/auth.html'))
app.get('/health',(_,res)=>res.json({ok:true}))
app.use(express.static(dir+'/public',{index:false,cacheControl:false}))
app.use((req,res,next)=>{
 const user=current(req)
 if(!user)return req.path==='/learn'?res.redirect('/login'):fail(res,'signin',401)
 res.locals.user=user;next()
})
app.get('/learn',(_,res)=>res.sendFile(dir+'/dashboard.html'))
app.get('/course.js',(_,res)=>res.sendFile(dir+'/course.js'))
app.get('/lessons.json',(_,res)=>res.sendFile(dir+'/lessons.json'))
app.get('/api/me',(_,res)=>{
 const {name,email,lang,progress,rev}=res.locals.user
 res.json({name,email,lang,progress:JSON.parse(progress||'null'),rev})
})
app.put('/api/progress',(req,res)=>{
 const {progress,lang,rev}=req.body||{}
 if(req.body.owner!==res.locals.user.email)return fail(res,"signin",401)
 if(!Number.isSafeInteger(rev)||!langList.includes(lang)||!progress||!Number.isInteger(progress.day)||progress.day<1||progress.day>30||!Array.isArray(progress.notes)||!['done','marks','active','concept','last','passed','code'].every(k=>progress[k]&&typeof progress[k]==='object'&&!Array.isArray(progress[k])))return fail(res,'invalid')
 const saved=run('UPDATE students SET progress=?,lang=?,rev=rev+1 WHERE id=? AND rev=?',JSON.stringify(progress),lang,res.locals.user.id,rev)
 if(!saved.changes)return fail(res,'conflict',409)
 res.json({rev:rev+1})
})
app.use((err,req,res,next)=>fail(res,'invalid',err.status||500))
app.listen(port,local?'127.0.0.1':'0.0.0.0',()=>console.log('DSA Studio:',origin,local?'(local only)':''))

