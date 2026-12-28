const networkFetch=self.fetch.bind(self)
let loaded=0
async function runtime(name,n,wasm){
 const parts=await Promise.all(Array.from({length:n},async(_,i)=>{
  const res=await networkFetch('python/'+name+i+'.bin',{cache:'force-cache'})
  if(!res.ok)throw Error('Could not load Python ('+res.status+')')
  const bytes=await res.arrayBuffer()
  postMessage({progress:++loaded})
  return bytes
 }))
 const blob=new Blob(parts)
 return wasm?new Response(blob.stream().pipeThrough(new DecompressionStream('gzip')),{headers:{'Content-Type':'application/wasm'}}):new Response(blob)
}
self.fetch=async(url,...args)=>{
 if(String(url).endsWith('pyodide.asm.wasm'))return runtime('pyodide',5,true)
 if(String(url).endsWith('python_stdlib.zip'))return runtime('python_stdlib',4,false)
 return networkFetch(url,...args)
}
importScripts('python/pyodide.js','python/pyodide.asm.js')
let ready=loadPyodide({indexURL:new URL('./python/',self.location.href).href})
onmessage=async ({data:{code,tests}})=>{
 try{
 const py=await ready
 postMessage({ready:true})
 py.globals.set('source',code)
 py.globals.set('samples',JSON.stringify(tests))
 let result=py.runPython(`
import json, ast, io, contextlib, traceback
def check():
    cases=[]
    for args, expected in json.loads(samples):
        ns={}
        output=io.StringIO()
        try:
            with contextlib.redirect_stdout(output):
                exec(compile(source,'solution.py','exec'),ns)
                result=ns['solve'](*ast.literal_eval(args))
                want=ast.literal_eval(expected)
                ok=(result==want and type(result)==type(want))
                cases.append(dict(ok=bool(ok),actual=repr(result)[:800],logs=output.getvalue()[:600]))
        except BaseException as exc:
            cases.append(dict(ok=False,actual=''.join(traceback.format_exception(type(exc),exc,exc.__traceback__)[2:])[-900:] or str(exc),logs=output.getvalue()[:600]))
    return json.dumps(cases)
check()
`)
 postMessage({cases:JSON.parse(result)})
 }catch(e){postMessage({error:String(e)})}
}
