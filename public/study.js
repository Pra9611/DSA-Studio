
const original=structuredClone(days)
let user, lessons, saveTimer, dirty=false, saving=null, failed='', edit=0

const table=`Dashboard|डैशबोर्ड|ಮುಖಪುಟ|డ్యాష్‌బోర్డ్
Roadmap|पाठ्यक्रम|ಪಠ್ಯಕ್ರಮ|పాఠ్యక్రమం
Practice|अभ्यास|ಅಭ್ಯಾಸ|అభ్యాసం
Revision|दोहराएँ|ಪುನರಾವರ್ತನೆ|పునశ్చరణ
Mistake log|गलतियाँ|ತಪ್ಪುಗಳು|తప్పులు
Day|दिन|ದಿನ|రోజు
Days completed|पूरे दिन|ಮುಗಿದ ದಿನಗಳು|పూర్తైన రోజులు
Your progress|आपकी प्रगति|ನಿಮ್ಮ ಪ್ರಗತಿ|మీ పురోగతి
Complete|पूरा|ಪೂರ್ಣ|పూర్తి
Practice solved|हल किए प्रश्न|ಬಿಡಿಸಿದ ಪ್ರಶ್ನೆಗಳು|సాధించినవి
Questions revised|दोहराए प्रश्न|ಮರು ಅಭ್ಯಾಸ|పునశ్చరణ
day streak|दिन लगातार|ದಿನ ನಿರಂತರ|రోజుల వరుస
View details|विवरण देखें|ವಿವರಗಳು|వివరాలు
Course roadmap|पाठ्यक्रम|ಪಠ್ಯಕ್ರಮ|పాఠ్యక్రమం
View all|सभी देखें|ಎಲ್ಲವನ್ನೂ ನೋಡಿ|అన్నీ చూడండి
Current|आज|ಈಗ|ప్రస్తుతం
Previous day|पिछला दिन|ಹಿಂದಿನ ದಿನ|మునుపటి రోజు
Next day|अगला दिन|ಮುಂದಿನ ದಿನ|తదుపరి రోజు
Start lesson|पाठ शुरू करें|ಪಾಠ ಆರಂಭಿಸಿ|పాఠం మొదలుపెట్టండి
Continue lesson|पाठ जारी रखें|ಮುಂದುವರಿಸಿ|కొనసాగించండి
Review lesson|पाठ दोहराएँ|ಮತ್ತೆ ಓದಿ|మళ్లీ చదవండి
Change day|दिन बदलें|ದಿನ ಬದಲಿಸಿ|రోజు మార్చండి
Choose a day|दिन चुनें|ದಿನ ಆರಿಸಿ|రోజు ఎంచుకోండి
View full roadmap|पूरा पाठ्यक्रम|ಪೂರ್ಣ ಪಠ್ಯಕ್ರಮ|పూర్తి పాఠ్యక్రమం
Concepts|समझें|ಪರಿಕಲ್ಪನೆ|భావనలు
Solved|हल सहित|ಉದಾಹರಣೆ|ఉదాహరణలు
Dry run|उदाहरण|ಉದಾಹರಣೆ|ఉదాహరణ
Quick trick|आसान तरीका|ಸರಳ ಉಪಾಯ|చిన్న చిట్కా
Concept understood|समझ आ गया|ಅರ್ಥವಾಯಿತು|అర్థమైంది
See solved examples|हल किए उदाहरण देखें|ಉದಾಹರಣೆಗಳನ್ನು ನೋಡಿ|ఉదాహరణలు చూడండి
Solved examples|हल किए उदाहरण|ಬಿಡಿಸಿದ ಉದಾಹರಣೆಗಳು|వివరించిన ఉదాహరణలు
Solved example|हल सहित|ಉದಾಹರಣೆ|ఉదాహరణ
Practice questions|अभ्यास के प्रश्न|ಅಭ್ಯಾಸ ಪ್ರಶ್ನೆಗಳು|అభ్యాస ప్రశ్నలు
Start practice|अभ्यास शुरू करें|ಅಭ್ಯಾಸ ಆರಂಭಿಸಿ|అభ్యాసం మొదలుపెట్టండి
Review checklist|सूची देखें|ಪಟ್ಟಿ ನೋಡಿ|జాబితా చూడండి
Approach understood|तरीका समझ लिया|ವಿಧಾನ ತಿಳಿಯಿತು|పద్ధతి అర్థమైంది
Solved independently|खुद हल किया|ಸ್ವತಃ ಬಿಡಿಸಿದೆ|సొంతంగా సాధించాను
Traced edge cases|खास स्थितियाँ जाँचीं|ವಿಶೇಷ ಸಂದರ್ಭಗಳನ್ನು ಪರೀಕ್ಷಿಸಿದೆ|ప్రత్యేక సందర్భాలు పరిశీలించాను
Retried without hints|बिना संकेत दोहराया|ಸುಳಿವಿಲ್ಲದೆ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿದೆ|సూచన లేకుండా మళ్లీ చేశాను
Reopen day|फिर से खोलें|ಮತ್ತೆ ತೆರೆಯಿರಿ|మళ్లీ తెరవండి
Complete day|दिन पूरा करें|ದಿನ ಪೂರ್ಣಗೊಳಿಸಿ|రోజు పూర్తి చేయండి
30-day roadmap|30 दिन का पाठ्यक्रम|30 ದಿನಗಳ ಪಠ್ಯಕ್ರಮ|30 రోజుల పాఠ్యక్రమం
Practice library|अभ्यास प्रश्न|ಅಭ್ಯಾಸ ಪ್ರಶ್ನೆಗಳು|అభ్యాస ప్రశ్నలు
Search questions or topics|प्रश्न या विषय खोजें|ಪ್ರಶ್ನೆ ಅಥವಾ ವಿಷಯ ಹುಡುಕಿ|ప్రశ్నలు లేదా అంశాలను వెతకండి
All chapters|सभी अध्याय|ಎಲ್ಲ ಅಧ್ಯಾಯಗಳು|అన్ని అధ్యాయాలు
All|सभी|ಎಲ್ಲ|అన్నీ
Easy|आसान|ಸುಲಭ|సులభం
Medium|मध्यम|ಮಧ್ಯಮ|మధ్యస్థం
Hard|कठिन|ಕಠಿಣ|కష్టం
Unsolved|बाकी|ಬಾಕಿ|మిగిలినవి
To revise|दोहराना है|ಮತ್ತೆ ಓದಬೇಕು|మళ్లీ చదవాలి
Revised|दोहराया|ಮತ್ತೆ ಓದಿದೆ|పునశ్చరణ పూర్తి
Open|बाकी|ಬಾಕಿ|పెండింగ్
Resolved|सुधारा|ಸರಿಪಡಿಸಿದೆ|సరిచేశాను
Add mistake|गलती लिखें|ತಪ್ಪು ದಾಖಲಿಸಿ|తప్పు నమోదు
Add a mistake|गलती दर्ज करें|ತಪ್ಪು ದಾಖಲಿಸಿ|తప్పు నమోదు చేయండి
Edit mistake|गलती संपादित करें|ತಪ್ಪನ್ನು ತಿದ್ದಿ|తప్పు సవరించండి
Add note|नोट लिखें|ಟಿಪ್ಪಣಿ ಸೇರಿಸಿ|నోట్ రాయండి
Save your first mistake|अपनी पहली गलती दर्ज करें|ಮೊದಲ ತಪ್ಪು ದಾಖಲಿಸಿ|మొదటి తప్పును నమోదు చేయండి
Lesson|पाठ|ಪಾಠ|పాఠం
Question|प्रश्न|ಪ್ರಶ್ನೆ|ప్రశ్న
General lesson note|पाठ का नोट|ಪಾಠದ ಟಿಪ್ಪಣಿ|పాఠం నోట్
What went wrong?|गलती कहाँ हुई?|ಎಲ್ಲಿ ತಪ್ಪಾಯಿತು?|ఎక్కడ పొరపాటు జరిగింది?
Next time (optional)|अगली बार (वैकल्पिक)|ಮುಂದಿನ ಬಾರಿ (ಐಚ್ಛಿಕ)|తదుపరి సారి (ఐచ్ఛికం)
Next time|अगली बार|ಮುಂದಿನ ಬಾರಿ|తదుపరి సారి
Save note|नोट सहेजें|ಉಳಿಸಿ|సేవ్ చేయండి
Retry question|फिर हल करें|ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ|మళ్లీ ప్రయత్నించండి
Open lesson|पाठ खोलें|ಪಾಠ ತೆರೆಯಿರಿ|పాఠం తెరవండి
Hint|संकेत|ಸುಳಿವು|సూచన
Test cases|टेस्ट केस|ಪರೀಕ್ಷಾ ಉದಾಹರಣೆಗಳು|టెస్ట్ కేసులు
Expected|अपेक्षित परिणाम|ನಿರೀಕ್ಷಿತ ಫಲಿತಾಂಶ|ఆశించిన ఫలితం
Reset code|कोड रीसेट करें|ಕೋಡ್ ಮರುಹೊಂದಿಸಿ|కోడ్ రీసెట్ చేయండి
Run tests|टेस्ट चलाएँ|ಪರೀಕ್ಷಿಸಿ|పరీక్షించండి
Reveal solution|हल देखें|ಪರಿಹಾರ ನೋಡಿ|పరిష్కారం చూడండి
Python solution|Python हल|Python ಪರಿಹಾರ|Python పరిష్కారం
Copy code|कोड कॉपी करें|ಕೋಡ್ ನಕಲಿಸಿ|కోడ్ కాపీ చేయండి
Next question|अगला प्रश्न|ಮುಂದಿನ ಪ್ರಶ್ನೆ|తదుపరి ప్రశ్న
Revision checklist|दोहराने की सूची|ಪುನರಾವರ್ತನೆ ಪಟ್ಟಿ|పునశ్చరణ జాబితా
Day checklist|दिन की सूची|ದಿನದ ಪಟ್ಟಿ|రోజు జాబితా
Back|पीछे|ಹಿಂದೆ|వెనక్కి
Next step|अगला कदम|ಮುಂದೆ|తదుపరి దశ
Replay|फिर देखें|ಮತ್ತೆ ನೋಡಿ|మళ్లీ చూడండి
Passed|सही|ಸರಿ|సరి
Failed|गलत|ತಪ್ಪು|తప్పు
Export|निर्यात|ರಫ್ತು|ఎగుమతి
Import|आयात|ಆಮದು|దిగుమతి
Signed in|लॉग इन किया|ಲಾಗಿನ್ ಆಗಿದೆ|లాగిన్ అయ్యారు
Progress is saved to your account.|प्रगति आपके खाते में सहेजी जाती है।|ಪ್ರಗತಿ ಖಾತೆಯಲ್ಲಿ ಉಳಿಯುತ್ತದೆ.|పురోగతి మీ ఖాతాలో సేవ్ అవుతుంది.
Try it first. Open the hint if you get stuck.|पहले खुद कोशिश करें। अटकें तो संकेत देखें।|ಮೊದಲು ಪ್ರಯತ್ನಿಸಿ. ಕಷ್ಟವಾದರೆ ಸುಳಿವು ನೋಡಿ.|ముందుగా ప్రయత్నించండి. అవసరమైతే సూచన చూడండి.
Open a solution to follow the variables step by step.|हल खोलकर हर कदम पर मान देखें।|ಪರಿಹಾರ ತೆರೆದು ಪ್ರತಿ ಹಂತದ ಮೌಲ್ಯ ನೋಡಿ.|పరిష్కారం తెరిచి ప్రతి దశలో విలువలు చూడండి.
Move the slider to inspect each line and its variables.|स्लाइडर से हर लाइन के मान देखें।|ಸ್ಲೈಡರ್ ಮೂಲಕ ಪ್ರತಿ ಸಾಲಿನ ಮೌಲ್ಯ ನೋಡಿ.|స్లైడర్‌తో ప్రతి లైన్‌లో విలువలు చూడండి.
Check each completed step. Review the rest later.|पूरे हुए कदम चुनें। बाकी बाद में दोहराएँ।|ಮುಗಿದ ಹಂತಗಳನ್ನು ಗುರುತಿಸಿ. ಉಳಿದವುಗಳನ್ನು ಮತ್ತೆ ನೋಡಿ.|పూర్తైన దశలు గుర్తించండి. మిగిలినవి మళ్లీ చూడండి.
Save what went wrong and how to fix it.|गलती और सुधार लिखें।|ತಪ್ಪು ಮತ್ತು ಪರಿಹಾರ ಬರೆಯಿರಿ.|తప్పు, పరిష్కారం రాయండి.
What to try next|अगली बार क्या करेंगे|ಮುಂದೆ ಏನು ಮಾಡಬೇಕು|తర్వాత ఏమి చేయాలి
Missing base case|बेस केस भूल गए|ಬೇಸ್ ಕೇಸ್ ಮರೆತಿದ್ದೇನೆ|బేస్ కేస్ మరిచాను
Example|उदाहरण|ಉದಾಹರಣೆ|ఉదాహరణ
Remember|याद रखें|ನೆನಪಿಡಿ|గుర్తుంచుకోండి
Questions|प्रश्न|ಪ್ರಶ್ನೆಗಳು|ప్రశ్నలు
Write your code here|अपना कोड यहाँ लिखें|ಕೋಡ್ ಇಲ್ಲಿ ಬರೆಯಿರಿ|కోడ్ ఇక్కడ రాయండి
Original explanation|मूल विवरण|ಮೂಲ ವಿವರಣೆ|అసలు వివరణ`
addWords(table.split('\n').map(row=>row.split('|')[0]+'|'+row).join('\n'))
function translate(container){
 if(!container||language==='mix')return
 const walker=document.createTreeWalker(container,NodeFilter.SHOW_TEXT)
 let n
 while(n=walker.nextNode()){
 const p=n.parentElement
 if(!p||p.closest('textarea,pre,code,svg,.entry p,.noteLink,.identity,.language,.original,[data-verbatim]'))continue
 const k=n.data.trim()
 if(!k)continue
 if(p.tagName==='OPTION'&&!p.hasAttribute('value'))p.value=k
 let v=tr(k)
 if(v===k){
 v=k.replace(/^Day (\d+)/,tr('Day')+' $1').replace(/^DAY (\d+) OF 30$/,tr('Day')+' $1 / 30').replace(/day streak$/,tr('day streak')).replace(/(\d+) questions$/,'$1 '+tr('Questions')).replace(/ checklist$/,' · '+tr('Day checklist')).replace(/^(Day|दिन|ದಿನ|రోజు) (\d+) · (Solved example|Practice) (\d+)$/,(_,s,i,q,j)=>`${s} ${i} · ${tr(q)} ${j}`)
 }
 if(k!==v)n.data=n.data.replace(k,v)
 }
 container.querySelectorAll('[placeholder]').forEach(el=>{el.placeholder=tr(el.placeholder)})
}
function queueSave(){
 dirty=true;edit++;clearTimeout(saveTimer);saveTimer=setTimeout(sync,320)
}
async function sync(){
 clearTimeout(saveTimer)
 if(saving)return saving; if(!dirty)return
 saving=(async()=>{
 try{
 while(dirty){
 const n=edit
 const saved=await api('progress',{owner:user.email,progress:state,lang:language,rev:user.rev},'PUT')
 user.rev=saved.rev;dirty=n!==edit;failed=''
 document.querySelector('#sync').replaceChildren()
 }
 }catch(e){
 failed=e.message
 const bar=document.querySelector('#sync')
 bar.textContent=failed==='conflict'?'Progress changed in another tab. Export a backup before reloading.':failed==='signin'?'Session ended. Export a backup and log in again.':'Changes not saved. Check your connection or export your work.'
 const btn=document.createElement('button')
 btn.textContent='Export'
 btn.onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));a.download='DSA-Studio-backup.json';a.click()}
 bar.append(btn)
 if(!['conflict','signin'].includes(failed)){let retry=document.createElement('button');retry.textContent='Retry';retry.onclick=sync;bar.append(retry)}
 }finally{saving=null}
 })()
 return saving
}
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)sync()})
async function logout(){
 await sync()
 if(dirty&&!confirm('You have unsaved changes. Log out anyway?'))return
 try{await api('logout',{});dirty=false;location.replace('/login')}catch{alert(tr('retry'))}
}


function prepareLessonContent(){
 document.documentElement.lang=language==='mix'?'hi-Latn':language
 localStorage.setItem('studio-lang',language)
 const i=['en','hi','kn','te'].indexOf(language)
 days.forEach((day,k)=>{
 const base=original[k]
 if(i<0){Object.assign(day,structuredClone(base));return}
 const [intro,ex,tip]=lessons.days[k][i]
 day.what=day.title+' · '+tr('Concepts')
 day.desc=intro.split(/[.।] /)[0]+(language==='hi'?'।':'.')
 day.lesson=intro;day.ex=ex;day.tip=tip
 day.qs.forEach((q,j)=>{
 const row=lessons.qs[8*k+j]
 q.start=base.qs[j].start.replace('Apna code yahan likho',tr('Write your code here'))
 q.task=row[i][0];q.hint=row[i][1]
 })
 })
}
async function boot(){
 try{
 const [u,l]=await Promise.all([api('me',undefined,'GET'),fetch('/lessons.json').then(x=>x.json())])
 user=u;lessons=l;language=u.lang;prepareLessonContent()
 let script=document.createElement('script')
 script.src='/app.js';document.body.append(script)
 }catch(e){
 if(e.message==='signin')return location.replace('/login')
 document.querySelector('main').textContent=tr('retry')
 }
}
boot()


function hardGuide(q){
 const rows={
 5:'[3,0,2,0,4] • min(3,4) = 3 • 3 + 1 + 3 = 7',
 6:'k=2 • [2,4] → 4 • [4,1] → 4 • [1,6] → 6',
 8:'8 → [1,2,3] [4] [5] ✗ • 9 → [1,2,3] [4,5] ✓',
 11:'n=4 • [1,3,0,2] ✓ • [2,0,3,1] ✓ • 2',
 15:'[3,1,4,4,2] • [4,4] • 4 × 2 = 8',
 16:'[5,1] → (1+5)/2 = 3 • [5,1,4] → 4',
 19:'2 → 1 → 3 → 4 • 2+1+3+4 = 10',
 22:'[0,1] → [2] → [3] • 3',
 23:'0 → 1 = 9 • 0 → 2 → 1 = 2 + 3 = 5 • min(9,5) = 5',
 28:q.j===2?'abc → ac • −b • 1':'aa → a • [1,0] → [1,1] → [1,2]',
 30:'ADOBECODEBANC • ABC • ADOBEC → BANC • 6 → 4'
 }
 const how={
 5:'The lower boundary limits the water level.|नीची दीवार पानी का स्तर तय करती है।|ಕಡಿಮೆ ಎತ್ತರದ ಗೋಡೆ ನೀರಿನ ಮಟ್ಟ ನಿರ್ಧರಿಸುತ್ತದೆ.|తక్కువ గోడ నీటి స్థాయిని నిర్ణయిస్తుంది.',
 6:'Remove expired indices and smaller tails. The front holds the maximum.|पुराने इंडेक्स और पीछे के छोटे मान हटाएँ। आगे अधिकतम है।|ಹಳೆಯ ಸೂಚ್ಯಂಕ ಮತ್ತು ಹಿಂದಿನ ಚಿಕ್ಕ ಮೌಲ್ಯ ತೆಗೆಯಿರಿ. ಮುಂದೆ ಗರಿಷ್ಠ.|పాత సూచికలు, వెనుక చిన్న విలువలు తీసేయండి. ముందు గరిష్ఠం.',
 8:'If a trial capacity takes too many days, increase it. Otherwise try less.|दिन ज़्यादा लगें तो क्षमता बढ़ाएँ, वरना घटाएँ।|ದಿನ ಹೆಚ್ಚಾದರೆ ಸಾಮರ್ಥ್ಯ ಹೆಚ್ಚಿಸಿ, ಇಲ್ಲದಿದ್ದರೆ ಕಡಿಮೆ ಮಾಡಿ.|రోజులు మించితే సామర్థ్యం పెంచండి, లేకపోతే తగ్గించండి.',
 11:'Place one queen per row. Skip used columns and both diagonals.|हर पंक्ति में एक रानी रखें। भरे कॉलम और दोनों विकर्ण छोड़ें।|ಸಾಲಿಗೆ ಒಂದು ರಾಣಿ ಇಡಿ. ಬಳಸಿದ ಕಂಬಸಾಲು ಮತ್ತು ಕರ್ಣಗಳನ್ನು ಬಿಡಿ.|వరుసకు ఒక రాణి ఉంచి వాడిన కాలమ్‌లు, కర్ణాలు వదలండి.',
 15:'When a shorter bar appears, pop heights and measure available widths.|छोटा खंभा मिलने पर ऊँचाई निकालकर चौड़ाई गिनें।|ಚಿಕ್ಕ ಕಂಬ ಬಂದಾಗ ಎತ್ತರ ತೆಗೆದು ಅಗಲ ಅಳೆಯಿರಿ.|చిన్న కడ్డీ వస్తే ఎత్తు తీసి వెడల్పు లెక్కించండి.',
 16:'Balance two heaps so their sizes differ by at most one.|दो हीप के आकार का अंतर अधिकतम एक रखें।|ಎರಡು ಹೀಪಿನ ಗಾತ್ರ ವ್ಯತ್ಯಾಸ ಒಂದರೊಳಗೆ ಇರಲಿ.|రెండు హీప్‌ల పరిమాణం తేడా ఒకటి మించకూడదు.',
 19:'Test the path through both children. Send only the better branch up.|दोनों शाखाओं से पथ जाँचें। ऊपर बेहतर शाखा ही भेजें।|ಎರಡೂ ಕೊಂಬೆ ಪರಿಶೀಲಿಸಿ. ಉತ್ತಮ ಕೊಂಬೆ ಮಾತ್ರ ಮೇಲಕ್ಕೆ ಕಳಿಸಿ.|రెండు కొమ్మలు చూసి మంచి కొమ్మ ఒక్కటే పైకి పంపండి.',
 22:'Process one ready batch per round. No ready task with work remaining means a cycle.|हर दौर में एक तैयार समूह लें। काम बचे पर समूह खाली हो तो चक्र है।|ಪ್ರತಿ ಸುತ್ತು ಒಂದು ಸಿದ್ಧ ಗುಂಪು. ಕೆಲಸ ಉಳಿದು ಗುಂಪು ಖಾಲಿಯಾದರೆ ಚಕ್ರ.|ఒక్కో రౌండ్‌లో సిద్ధమైన సమూహం తీసుకోండి. పని ఉండి సమూహం ఖాళీ అయితే చక్రం.',
 23:'Try each intermediate node as the outer loop and keep cheaper routes.|बाहरी लूप में हर मध्य नोड लें और सस्ते रास्ते रखें।|ಹೊರ ಲೂಪಿನಲ್ಲಿ ಪ್ರತಿ ಮಧ್ಯ ನೋಡ್ ಆರಿಸಿ ಅಗ್ಗದ ದಾರಿ ಉಳಿಸಿ.|బయటి లూప్‌లో ప్రతి మధ్య నోడ్ తీసుకుని తక్కువ ఖర్చు దారి ఉంచండి.',
 28:q.j===2?'Matching letters cost zero. Otherwise try three edits and keep the minimum.|समान अक्षर मुफ्त हैं। अलग हों तो तीन बदलावों की न्यूनतम लागत लें।|ಹೊಂದಿದರೆ ವೆಚ್ಚ ಸೊನ್ನೆ. ಇಲ್ಲದಿದ್ದರೆ ಮೂರು ಬದಲಾವಣೆಯ ಕನಿಷ್ಠ ವೆಚ್ಚ ಆರಿಸಿ.|సరిపోతే ఖర్చు సున్నా. లేకపోతే మూడు మార్పుల కనిష్ఠ ఖర్చు తీసుకోండి.':'Count both skipping and taking a matching character. Update backward.|मिलते अक्षर को लेने और छोड़ने दोनों की गिनती जोड़ें। पीछे से चलें।|ಹೊಂದಿದ ಅಕ್ಷರ ಆರಿಸುವ ಮತ್ತು ಬಿಡುವ ಎಣಿಕೆ ಸೇರಿಸಿ. ಹಿಂದಿನಿಂದ ನವೀಕರಿಸಿ.|సరిపోయే అక్షరం తీసుకోవడం, వదలడం రెండూ లెక్కించి వెనుక నుంచి మార్చండి.',
 30:'Expand until all counts match. Shrink from the left while valid.|सभी गिनतियाँ पूरी होने तक बढ़ाएँ। फिर बाएँ से घटाएँ।|ಎಲ್ಲ ಎಣಿಕೆ ತಲುಪುವವರೆಗೆ ವಿಸ್ತರಿಸಿ. ನಂತರ ಎಡದಿಂದ ಕುಗ್ಗಿಸಿ.|అన్ని లెక్కలు సరిపోయేదాకా పెంచి తర్వాత ఎడమ నుంచి కుదించండి.'
 }
 const hint=how[q.d]?.split('|')[['en','hi','kn','te'].indexOf(language)]
 return `<h3>${tr('Example')}</h3><p>${esc(hint||q.hint)}</p><pre>${esc(rows[q.d]||'')}</pre><p>${esc(breakdown(q).match(/<b>(.*?)<\/b>/)?.[1]||'')}</p><details><summary>${tr('Original explanation')} · Hinglish</summary>${breakdown(q)}</details>`
}

addWords(`startPython|Loading Python|Python लोड हो रहा है|Python ಲೋಡ್ ಆಗುತ್ತಿದೆ|Python లోడ్ అవుతోంది
runPython|Running…|चल रहा है…|ನಡೆಯುತ್ತಿದೆ…|నడుస్తోంది…
stop|Stop|रोकें|ನಿಲ್ಲಿಸಿ|ఆపండి
testsOK|tests passed|टेस्ट पास|ಪರೀಕ್ಷೆಗಳು ಯಶಸ್ವಿ|పరీక్షలు పాస్
lastOK|Last run passed all cases|पिछले सभी टेस्ट पास हुए|ಹಿಂದಿನ ಎಲ್ಲ ಪರೀಕ್ಷೆ ಯಶಸ್ವಿ|చివరి పరీక్షలన్నీ పాస్ అయ్యాయి
notesSaved|Mistake saved|गलती सहेजी गई|ತಪ್ಪು ಉಳಿಸಲಾಗಿದೆ|తప్పు సేవ్ అయింది
cancelRun|Stopped|रुक गया|ನಿಂತಿದೆ|ఆగింది
changes|Code changed. Run again.|कोड बदला है। फिर चलाएँ।|ಕೋಡ್ ಬದಲಾಗಿದೆ. ಮತ್ತೆ ಪರೀಕ್ಷಿಸಿ.|కోడ్ మారింది. మళ్లీ పరీక్షించండి.
erase|Delete this note?|नोट हटाएँ?|ಟಿಪ್ಪಣಿ ಅಳಿಸಬೇಕೇ?|నోట్ తొలగించాలా?
original|Replace your current code with the original?|मूल कोड वापस लाएँ?|ಮೂಲ ಕೋಡ್ ಮರುಸ್ಥಾಪಿಸಬೇಕೇ?|అసలు కోడ్ తిరిగి పెట్టాలా?
doneMsg|Day complete|दिन पूरा हुआ|ದಿನ ಪೂರ್ಣವಾಗಿದೆ|రోజు పూర్తయింది
reopened|Day reopened|दिन फिर खोला गया|ದಿನ ಮತ್ತೆ ತೆರೆಯಲಾಗಿದೆ|రోజు మళ్లీ తెరిచారు
review|Active days|सक्रिय दिन|ಸಕ್ರಿಯ ದಿನಗಳು|క్రియాశీల రోజులు
testPassed|All tests passed|सभी टेस्ट पास|ಎಲ್ಲ ಪರೀಕ್ಷೆಗಳು ಯಶಸ್ವಿ|అన్ని పరీక్షలు పాస్
stage|Step|चरण|ಹಂತ|దశ
line|Line|लाइन|ಸಾಲು|లైన్
intro|Write a Python function that returns the requested result.|माँगा गया परिणाम लौटाने वाला Python फ़ंक्शन लिखें।|ಕೇಳಿದ ಫಲಿತಾಂಶ ಹಿಂದಿರುಗಿಸುವ Python ಫಂಕ್ಷನ್ ಬರೆಯಿರಿ.|అడిగిన ఫలితం ఇచ్చే Python ఫంక్షన్ రాయండి.`)
