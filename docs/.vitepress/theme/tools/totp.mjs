import {Secret,TOTP} from 'otpauth'

export function generator(input,options){
  const key=input.replace(/[\s-]/g,'').toUpperCase()
  if(!/^[A-Z2-7]{16,512}={0,6}$/.test(key))throw Error('key')
  const secret=Secret.fromBase32(key)
  if(secret.base32.replace(/=+$/,'')!==key.replace(/=+$/,''))throw Error('key')
  return new TOTP({...options,secret})
}

export function fromQr(text){
  if(!/^otpauth:\/\/totp\//i.test(text))throw Error('type')
  const params=new URL(text).searchParams
  const get=(name,fallback)=>{
    const values=params.getAll(name)
    if(values.length>1)throw Error('duplicate')
    return values[0]??fallback
  }
  const algorithm=get('algorithm','SHA1').toUpperCase().replace('-','')
  const digits=Number(get('digits','6')),period=Number(get('period','30'))
  if(!['SHA1','SHA256','SHA512'].includes(algorithm)||![6,8].includes(digits)||
    !Number.isInteger(period)||period<1||period>300)throw Error('settings')
  return generator(get('secret',''),{algorithm,digits,period})
}

export function createSetup(length,account,issuer){
  if(![16,32,64].includes(length))throw Error('length')
  const bytes=crypto.getRandomValues(new Uint8Array(length*5/8))
  return new TOTP({secret:new Secret({buffer:bytes.buffer}),label:account.trim()||'OTTO',issuer:issuer.trim(),digits:6,period:30,algorithm:'SHA1'})
}

export function timeOffset(response,start,end,previous){
  const date=Date.parse(response.headers.get('date'))
  const age=Number(response.headers.get('age')||0)
  if(!response.ok||!Number.isFinite(date)||end-start>3000||end<start)throw Error('clock')
  // Some CDNs stamp a fresh Date even when the underlying page is cached.
  // Only trust cached samples when Date advances with the measured interval.
  if(age!==0){
    if(!previous||!Number.isFinite(previous.date)||date<=previous.date||
      Math.abs(date-previous.date-((start+end)/2-previous.midpoint))>1000)throw Error('clock')
  }
  // HTTP Date has whole-second precision. Estimate the middle of that second.
  return Math.round(date+500-(start+end)/2)
}
