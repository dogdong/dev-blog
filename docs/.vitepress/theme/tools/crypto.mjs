const encoder=new TextEncoder()
const decoder=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true})
export const legacy=['AES','DES','RC4','Rabbit','TripleDES']
export const hashes=['SHA-256','SHA-384','SHA-512','SHA-1','MD5']

function pack(bytes){
  let raw=''
  for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192))
  return btoa(raw)
}
function unpack(text){
  return Uint8Array.from(atob(text),c=>c.charCodeAt(0))
}

// OTTO1: 16-byte salt | 12-byte IV | AES-256-GCM ciphertext with 128-bit tag.
// The version fixes the PBKDF2 parameters so old output stays readable.
export async function transform(text,password,algorithm,decrypt=false){
  if(!password||!text)throw new Error()
  if(algorithm!=='AES-GCM'){
    if(!legacy.includes(algorithm))throw new Error()
    const {default:C}=await import('crypto-js')
    if(!decrypt)return C[algorithm].encrypt(text,password).toString()
    const raw=text.replace(/\s/g,'')
    const bytes=unpack(raw)
    if(bytes.length<=16||decoder.decode(bytes.slice(0,8))!=='Salted__')throw new Error()
    const result=C[algorithm].decrypt(raw,password)
    if(result.sigBytes<=0)throw new Error()
    return decoder.decode(Uint8Array.from({length:result.sigBytes},(_,i)=>result.words[i>>>2]>>>(24-8*(i%4))))
  }
  const prefix='OTTO1.'
  let salt,iv,payload
  if(decrypt){
    const raw=text.trim()
    if(!raw.startsWith(prefix))throw new Error()
    const bytes=unpack(raw.slice(prefix.length))
    if(bytes.length<44)throw new Error()
    salt=bytes.slice(0,16);iv=bytes.slice(16,28);payload=bytes.slice(28)
  }else{
    salt=crypto.getRandomValues(new Uint8Array(16))
    iv=crypto.getRandomValues(new Uint8Array(12))
  }
  const material=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveKey'])
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt},material,
    {name:'AES-GCM',length:256},false,['encrypt','decrypt'])
  const params={name:'AES-GCM',iv,tagLength:128}
  if(decrypt)return decoder.decode(await crypto.subtle.decrypt(params,key,payload))
  const data=new Uint8Array(await crypto.subtle.encrypt(params,key,encoder.encode(text)))
  const bytes=new Uint8Array(28+data.length)
  bytes.set(salt);bytes.set(iv,16);bytes.set(data,28)
  return prefix+pack(bytes)
}

export async function digest(input,algorithm){
  if(!hashes.includes(algorithm))throw new Error()
  if(algorithm==='MD5'){
    const {default:C}=await import('crypto-js')
    const md5=C.algo.MD5.create()
    if(typeof input==='string')md5.update(input)
    else for(let i=0;i<input.size;i+=524288){
      const block=await input.slice(i,i+524288).arrayBuffer()
      md5.update(C.lib.WordArray.create(new Uint8Array(block)))
    }
    return md5.finalize().toString()
  }
  const buffer=typeof input==='string'?encoder.encode(input):await input.arrayBuffer()
  const bytes=new Uint8Array(await crypto.subtle.digest(algorithm,buffer))
  return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')
}

export function imageData(bytes){
  // Accept raster formats only; never navigate to pasted URLs or render HTML/SVG.
  const has=(s,i=0)=>[...s].every((c,n)=>bytes[i+n]===c.charCodeAt(0))
  const ext=has('\x89PNG\r\n\x1a\n')?'png':has('\xff\xd8\xff')?'jpeg':
    has('GIF87a')||has('GIF89a')?'gif':has('RIFF')&&has('WEBP',8)?'webp':null
  if(!ext)throw new Error()
  return {ext,blob:new Blob([bytes],{type:'image/'+ext}),raw:pack(bytes)}
}
export function parseImage(value){
  return imageData(unpack(value.trim().replace(/^data:image\/(png|jpe?g|gif|webp);base64,/i,'')))
}
