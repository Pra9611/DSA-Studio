
const languages={en:'English',hi:'हिन्दी',kn:'ಕನ್ನಡ',te:'తెలుగు',mix:'Hinglish'}
let language=localStorage.getItem('studio-lang')||'en'
if(!Object.hasOwn(languages,language))language='en'
const words=Object.create(null)
function addWords(table){for(let line of table.trim().split('\n')){let [key,...parts]=line.split('|');words[key]=parts}}
function tr(k){return words[k]?.[Object.keys(languages).indexOf(language)]||words[k]?.[0]||k}
function langPicker(){return `<label class="language"><i data-lucide="languages"></i><select aria-label="Language" id="language">${Object.entries(languages).map(([k,s])=>`<option value="${k}" ${language===k?'selected':''}>${s}</option>`).join('')}</select></label>`}
async function api(url,body,method='POST'){
 const r=await fetch('/api/'+url,{method,headers:{'content-type':'application/json','x-dsa':'1'},body:JSON.stringify(body),cache:'no-store'})
 const value=await r.json()
 if(!r.ok)throw Error(value.error)
 return value
}
addWords(`badge|30-DAY COURSE|30 दिन का कोर्स|30 ದಿನಗಳ ಕೋರ್ಸ್|30 రోజుల కోర్సు|30 DIN KA COURSE
pitch|Build your skills one day at a time with 90 solved examples and 150 practice questions.|90 हल किए गए उदाहरण और 150 अभ्यास प्रश्नों के साथ रोज़ सीखें।|90 ಬಿಡಿಸಿದ ಉದಾಹರಣೆಗಳು ಹಾಗೂ 150 ಅಭ್ಯಾಸ ಪ್ರಶ್ನೆಗಳೊಂದಿಗೆ ಪ್ರತಿದಿನ ಕಲಿಯಿರಿ.|90 పరిష్కరించిన ఉదాహరణలు, 150 అభ్యాస ప్రశ్నలతో రోజూ నేర్చుకోండి.|90 solved examples aur 150 practice questions ke saath roz seekho.
login|Log in|लॉग इन|ಲಾಗಿನ್|లాగిన్
signup|Sign up|साइन अप|ನೋಂದಣಿ|నమోదు
welcome|Welcome back|फिर से स्वागत है|ಮತ್ತೆ ಸ್ವಾಗತ|మళ్లీ స్వాగతం|Wapas swagat hai
create|Create your account|अपना खाता बनाएँ|ಖಾತೆ ತೆರೆಯಿರಿ|ఖాతా సృష్టించండి|Apna account banao
explain|We’ll send a 6-digit code to your email. No password needed.|हम आपके ईमेल पर 6 अंकों का कोड भेजेंगे। पासवर्ड की ज़रूरत नहीं है।|ನಿಮ್ಮ ಇಮೇಲ್‌ಗೆ 6 ಅಂಕಿಯ ಕೋಡ್ ಕಳುಹಿಸುತ್ತೇವೆ. ಪಾಸ್‌ವರ್ಡ್ ಬೇಕಿಲ್ಲ.|మీ ఇమెయిల్‌కు 6 అంకెల కోడ్ పంపుతాం. పాస్‌వర్డ్ అవసరం లేదు.|Email par 6-digit code aayega. Password ki zarurat nahi hai.
name|Full name|पूरा नाम|ಪೂರ್ಣ ಹೆಸರು|పూర్తి పేరు|Poora naam
email|Email address|ईमेल पता|ಇಮೇಲ್ ವಿಳಾಸ|ఇమెయిల్ చిరునామా
send|Send verification code|कोड भेजें|ಕೋಡ್ ಕಳುಹಿಸಿ|కోడ్ పంపండి|Code bhejo
private|Your progress is saved to your account.|आपकी प्रगति आपके खाते में सहेजी जाती है।|ನಿಮ್ಮ ಪ್ರಗತಿ ಖಾತೆಯಲ್ಲಿ ಉಳಿಯುತ್ತದೆ.|మీ పురోగతి ఖాతాలో సేవ్ అవుతుంది.|Progress account mein save hogi.
check|Check your inbox|अपना ईमेल देखें|ಇಮೇಲ್ ಪರಿಶೀಲಿಸಿ|ఇమెయిల్ చూడండి|Apna email check karo
sent|Enter the code within 10 minutes. Sent to|10 मिनट में कोड डालें। ईमेल|10 ನಿಮಿಷಗಳಲ್ಲಿ ಕೋಡ್ ನಮೂದಿಸಿ. ಇಮೇಲ್|10 నిమిషాల్లో కోడ్ నమోదు చేయండి. ఇమెయిల్|10 minute mein code daalo. Email
code|Verification code|सत्यापन कोड|ಪರಿಶೀಲನಾ ಕೋಡ್|ధృవీకరణ కోడ్
confirm|Verify and continue|पुष्टि करें और आगे बढ़ें|ದೃಢೀಕರಿಸಿ ಮುಂದುವರಿಯಿರಿ|నిర్ధారించి కొనసాగండి|Verify karo
again|Resend code|दोबारा भेजें|ಮತ್ತೆ ಕಳುಹಿಸಿ|మళ్లీ పంపండి|Dobara bhejo
change|Edit email|ईमेल बदलें|ಇಮೇಲ್ ಬದಲಿಸಿ|ఇమెయిల్ మార్చండి
slow|Too many requests. Please try again later.|कुछ देर बाद कोशिश करें।|ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಪ್ರಯತ್ನಿಸಿ.|కొంతసేపటి తర్వాత ప్రయత్నించండి.
expired|Request a new code. The previous one is no longer valid.|पुराना कोड मान्य नहीं है। नया कोड लें।|ಹೊಸ ಕೋಡ್ ಪಡೆಯಿರಿ. ಹಳೆಯ ಕೋಡ್ ಮಾನ್ಯವಾಗಿಲ್ಲ.|పాత కోడ్ చెల్లదు. కొత్త కోడ్ పొందండి.
wrong|Incorrect code. Check your email and try again.|कोड गलत है। ईमेल देखें और फिर डालें।|ಕೋಡ್ ತಪ್ಪಾಗಿದೆ. ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ.|కోడ్ తప్పు. మళ్లీ ప్రయత్నించండి.
invalid|Enter a valid email address.|सही ईमेल पता डालें।|ಸರಿಯಾದ ಇಮೇಲ್ ನೀಡಿ.|సరైన ఇమెయిల్ ఇవ్వండి.
mail|Could not send the email. Try again later.|ईमेल नहीं भेजा जा सका।|ಇಮೇಲ್ ಕಳುಹಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.|ఇమెయిల్ పంపలేకపోయాం.
badname|Enter your full name.|पूरा नाम डालें।|ಪೂರ್ಣ ಹೆಸರು ನೀಡಿ.|పూర్తి పేరు ఇవ్వండి.
noaccount|No account yet. Choose Sign up to register.|पहले साइन अप करें।|ಮೊದಲು ನೋಂದಾಯಿಸಿ.|ముందుగా నమోదు చేసుకోండి.
retry|Something went wrong. Please try again.|दोबारा कोशिश करें।|ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ.|మళ్లీ ప్రయత్నించండి.
logout|Log out|लॉग आउट|ಲಾಗ್ ಔಟ್|లాగ్ అవుట్
wait|Please wait…|कृपया रुकें…|ದಯವಿಟ್ಟು ಕಾಯಿರಿ…|దయచేసి వేచి ఉండండి…`)

