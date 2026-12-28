
const $=s=>document.querySelector(s)
const signup=location.pathname==='/signup', mode=signup?'signup':'login'
let cooldown=0,busy=false
function ticks(){
 let n=Math.ceil((cooldown-Date.now())/1000)
 $('#again').disabled=busy||n>0;$('#again').textContent=tr('again')+(n>0?` (${n}s)`:'')
}
function draw(){
 document.documentElement.lang=language==='mix'?'hi-Latn':language
 $('#lang').innerHTML=langPicker()
 $('#language').onchange=e=>{language=e.target.value;localStorage.setItem('studio-lang',language);draw()}
 $('#send h2').textContent=tr(signup?'create':'welcome')
 $(`a[href="/${mode}"]`).classList.add('on')
 $('#nameLabel').hidden=!signup;$('#name').required=signup
 document.querySelectorAll('[data-t]').forEach(el=>el.textContent=tr(el.dataset.t))
 ticks();lucide.createIcons()
}
function showCode(value){
 $('#send').hidden=value;$('#verify').hidden=!value
 $('#code').value='';$('#dest').textContent=$('#email').value
 $('#message').textContent=''
 $(value?'#code':'#email').focus()
}
async function requestCode(verify){
 if(busy)return
 busy=true
 const b=$(verify?'#verify button.primary':'#send button.primary')
 b.disabled=true;b.textContent=tr('wait');$('#message').textContent=''
 try{
 const email=$('#email').value.trim()
 if(verify){
 await api('verify',{email,code:$('#code').value})
 location.replace('/learn')
 }else{
 await api('code',{email,mode,name:$('#name').value,lang:language})
 cooldown=Date.now()+60000;showCode(true)
 }
 }catch(e){$('#message').textContent=tr(words[e.message]?e.message:'retry')}
 finally{busy=false;b.disabled=false;b.textContent=tr(b.dataset.t);ticks()}
}
$('#send').onsubmit=e=>{e.preventDefault();requestCode(false)}
$('#verify').onsubmit=e=>{e.preventDefault();requestCode(true)}
$('#change').onclick=()=>showCode(false)
$('#again').onclick=()=>requestCode(false)
draw()
setInterval(ticks,1000)

