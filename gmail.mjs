// DSA Studio v2 • local Gmail launcher for Node 24+.
// Keep this file beside package.json and .env. Run with node gmail.mjs.
// Standalone local entry point. It never writes your .env, changes the installed
// server, or sends an OTP until you request one in the browser.
import { existsSync, readFileSync, mkdirSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { parseEnv } from 'node:util'
import { createHash, randomBytes, randomInt, createHmac, timingSafeEqual } from 'node:crypto'

const dir = import.meta.dirname
const port = 3001
const origin = 'http://127.0.0.1:' + port
const langList = ['en','hi','kn','te','mix']
const secret = randomBytes(32)

function stop(tag, message) {
  console.error('[' + tag + '] ' + message)
  process.exit(1)
}
if (!['package.json','auth.html','public/auth.js','dashboard.html','course.js','lessons.json'].every(name => existsSync(join(dir, name)))) {
  stop('FOLDER','File ko DSA-Studio mein package.json ke paas rakho.')
}
if (process.env.NODE_ENV === 'production') {
  stop('LOCAL ONLY','Yeh sirf laptop par test karne ke liye hai. Hosting ke liye project ka production server use karo.')
}
let cfg
try {
  cfg = parseEnv(readFileSync(join(dir,'.env'),'utf8').replace(/^\uFEFF/,''))
} catch {
  stop('ENV','DSA-Studio ke andar .env file save karo. Naam .env.txt ya .env.example nahi hona chahiye.')
}
if ((cfg.LOCAL_OTP || '').trim().toLowerCase() !== 'gmail') {
  stop('MODE','Apni .env file mein LOCAL_OTP=gmail save karo.')
}
let express, helmet, nodemailer, validator, DatabaseSync
try {
  express = (await import('express')).default
  helmet = (await import('helmet')).default
  nodemailer = (await import('nodemailer')).default
  validator = (await import('validator')).default
  DatabaseSync = (await import('node:sqlite')).DatabaseSync
} catch {
  stop('INSTALL','Node.js 24+ use karo. DSA-Studio mein npm.cmd ci chalao aur phir se try karo.')
}
const sender = String(cfg.SMTP_USER || '').trim()
const smtpPassword = String(cfg.SMTP_PASS || '').replace(/\s/g,'')
if (!validator.isEmail(sender,{allow_utf8_local_part:false}) || !sender.toLowerCase().endsWith('@gmail.com')) {
  stop('ADDRESS','SMTP_USER mein sender ka poora @gmail.com address likho.')
}
if (!/^[a-zA-Z0-9]{16}$/.test(smtpPassword)) {
  stop('PASSWORD','SMTP_PASS mein isi Google account ka 16-character App Password save karo.')
}

// Only print predefined status messages. SMTP responses can contain private data.
const networkErrors = new Set(['ECONNECTION','ETIMEDOUT','EDNS','ECONNREFUSED','EHOSTUNREACH','ENETUNREACH','ECONNRESET'])
function mailProblem(error) {
  const smtp = Number(error?.responseCode || 0)
  if (error?.code === 'EAUTH' || [534,535].includes(smtp)) {
    return ['AUTH','Gmail login failed. SMTP_USER aur App Password ek hi Google account ke hone chahiye.']
  }
  if (networkErrors.has(error?.code) || error?.code === 'ESOCKET' || error?.code === 'ETLS') {
    return ['NETWORK','Gmail ka secure connection fail hua. Internet aur laptop ka time check karo. Doosre network se try karo.']
  }
  if (smtp >= 400 && smtp < 500) {
    return ['RETRY','Gmail temporarily unavailable. Thodi der baad try karo.']
  }
  if (error?.code === 'EENVELOPE') {
    return ['RECIPIENT','Gmail ne recipient address accept nahi kiya. Email address check karo.']
  }
  return ['MAIL','Gmail ne request accept nahi ki. Sender ki Gmail notifications check karo.']
}

async function gmailTransport() {
  // Try TLS on 465 first. Port 587 requires STARTTLS. Never downgrade to plaintext.
  for (const smtpPort of [465,587]) {
    const transport = nodemailer.createTransport({
      host:'smtp.gmail.com', port:smtpPort, secure:smtpPort===465, requireTLS:true,
      tls:{minVersion:'TLSv1.2',rejectUnauthorized:true},
      auth:{user:sender,pass:smtpPassword},
      connectionTimeout:10000,greetingTimeout:10000,socketTimeout:20000,
      disableFileAccess:true,disableUrlAccess:true, logger:false,debug:false
    })
    try {
      await transport.verify()
      return transport
    } catch (error) {
      transport.close()
      if (smtpPort===465 && networkErrors.has(error?.code)) continue
      stop(...mailProblem(error))
    }
  }
}
console.log('[CHECK] Gmail se connect kar rahe hain...')
const mail = await gmailTransport()
const directory = resolve(dir, cfg.DATA_DIR || 'data')
let db
try {
  mkdirSync(directory,{recursive:true,mode:0o700})
  db = new DatabaseSync(join(directory,'local.sqlite'))
db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
CREATE TABLE IF NOT EXISTS students (id INTEGER PRIMARY KEY,email TEXT UNIQUE NOT NULL,name TEXT NOT NULL,lang TEXT NOT NULL,progress TEXT,rev INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS codes (email TEXT PRIMARY KEY,hash BLOB NOT NULL,created INTEGER,tries INTEGER,name TEXT,lang TEXT);
CREATE TABLE IF NOT EXISTS sessions (sid TEXT PRIMARY KEY,uid INTEGER REFERENCES students(id),expires INTEGER);
CREATE TABLE IF NOT EXISTS limits (id TEXT PRIMARY KEY,n INTEGER,until INTEGER);`)
 } catch {
  stop('DATA','Project ka local database open nahi hua. Pehle purana server band karo. Data folder delete mat karo.')
}
const run=(s,...p)=>db.prepare(s).run(...p),one=(s,...p)=>db.prepare(s).get(...p)
const hash=t=>createHash('sha256').update(t).digest('hex')
const otpHash=(email,otp)=>createHmac('sha256',secret).update(email+'\0'+otp).digest()
const cookie='studio-gmail',week=7*86400000
const flags={httpOnly:true,sameSite:'lax',secure:false,path:'/'}
const sid=req=>hash((req.headers.cookie||'').split(/;\s*/).find(v=>v.startsWith(cookie+'='))?.slice(cookie.length+1)||'')
function current(req){return one('SELECT students.* FROM sessions JOIN students ON students.id=sessions.uid WHERE sid=? AND expires>?',sid(req),Date.now())}
const app=express()
app.disable('x-powered-by')

app.use(helmet({strictTransportSecurity:false,contentSecurityPolicy:{directives:{defaultSrc:["'self'"],scriptSrc:["'self'","'wasm-unsafe-eval'"],connectSrc:["'self'"],workerSrc:["'self'"],styleSrc:["'self'","'unsafe-inline'"],frameAncestors:["'none'"],upgradeInsecureRequests:null}}}))
app.use((req,res,next)=>{
 res.set('Cache-Control','private, no-store')
 if(!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host))return res.sendStatus(403)
 if(!['GET','HEAD'].includes(req.method)){
 const allowed=[origin,`http://localhost:${port}`]
 if(!allowed.includes(req.headers.origin)||!req.is('application/json')||req.get('x-dsa')!=='1')return res.status(403).json({error:'denied'})
 }
 next()
})
app.use(express.json({limit:'1200kb'}))
const fail=(res,key,status=400)=>res.status(status).json({error:key})
function limit(key,max){
 const id=hash(key),now=Date.now()
 run('DELETE FROM limits WHERE until<=?',now)
 const row=one('INSERT INTO limits VALUES(?,1,?) ON CONFLICT(id) DO UPDATE SET n=n+1 RETURNING n,until',id,now+3600000)
 return row.n>max ? Math.max(1,Math.ceil((row.until-now)/1000)) : 0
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
 const prior=one('SELECT created FROM codes WHERE email=? AND created>?',email,now-60000)
 const wait=limit('send'+req.ip,35)||(prior&&Math.ceil((prior.created+60000-now)/1000))||limit('mail'+email,6)
 if(wait){
   console.log('[WAIT] '+wait+' seconds baad dobara try karo.')
   res.set('Retry-After',String(wait))
   return fail(res,'slow',429)
 }
 const code=String(randomInt(1000000)).padStart(6,'0')
 run('INSERT OR REPLACE INTO codes VALUES(?,?,?,0,?,?)',email,otpHash(email,code),now,mode==='signup'?name.trim():null,lang)
 try{
 const info=await mail.sendMail({from:{name:'DSA Studio',address:sender},to:email,subject:'DSA Studio · '+subjects[lang],text:`${subjects[lang]}: ${code}\n\n${mails[lang]}`})
 if(!info.accepted?.some(address=>String(address).toLowerCase()===email))throw new Error('Recipient not accepted')
 console.log('[EMAIL ACCEPTED] Gmail ne request accept ki. Recipient ke inbox aur Spam mein DSA Studio search karo.')
 res.json({ok:true})
 }catch(error){
  const [tag,message]=mailProblem(error)
  console.error('['+tag+'] '+message)
  run('DELETE FROM codes WHERE email=? AND created=?',email,now)
  fail(res,'mail',503)
 }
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
// Distinguish this local Gmail run and explain the next step, without editing any web files.
const authScript=readFileSync(join(dir,'public','auth.js'),'utf8')
const labels={
  'check':['Check inbox and spam','इनबॉक्स और स्पैम देखें','ಇನ್‌ಬಾಕ್ಸ್ ಮತ್ತು ಸ್ಪ್ಯಾಮ್ ನೋಡಿ','ఇన్‌బాక్స్, స్పామ్ చూడండి','Inbox aur Spam dekho'],
  'private':['Gmail connected · Local test','Gmail जुड़ा है · लोकल टेस्ट','Gmail ಸಂಪರ್ಕಗೊಂಡಿದೆ · ಸ್ಥಳೀಯ ಪರೀಕ್ಷೆ','Gmail కనెక్ట్ అయింది · స్థానిక పరీక్ష','Gmail connected · Local test'],
  'mail':['Email failed. Check the terminal message.','ईमेल नहीं गया। टर्मिनल का संदेश देखें।','ಇಮೇಲ್ ಹೋಗಿಲ್ಲ. ಟರ್ಮಿನಲ್ ನೋಡಿ.','ఈమెయిల్ వెళ్ళలేదు. టెర్మినల్ చూడండి.','Email nahi gaya. Terminal mein message dekho.']
}
app.get('/auth.js',(_,res)=>res.type('js').send('Object.assign(words,'+JSON.stringify(labels)+')\n'+authScript))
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
app.listen(port,'127.0.0.1',error=>{
 if(error){
  if(error.code==='EADDRINUSE')stop('PORT','Port 3001 busy hai. Pehle wala test Ctrl+C se band karo.')
  stop('START','Server start nahi hua.')
 }
 console.log('[GMAIL READY] Naya account  '+origin+'/signup')
 console.log('              Pehle se account hai  '+origin+'/login')
})
