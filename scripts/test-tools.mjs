import assert from 'node:assert/strict'
import {jsonText,base64,urlText,fromUnix,fromWall,wallTime} from '../docs/.vitepress/theme/tools/convert.mjs'

const raw='{"id":9007199254740993,"a":[{},1e+30,"a, b: []"],"a":null}'
for(const indent of [2,4]) assert.equal(jsonText(jsonText(raw,indent),0),raw)
assert.throws(()=>jsonText('[,]',2))
for(const value of ['你好👋','\uFEFFtest','abc'.repeat(30000)]){
  for(const safe of [true,false])assert.equal(base64(base64(value,false,safe),true,safe),value)
}
assert.throws(()=>base64('##',true,false))
assert.throws(()=>base64('/w==',true,false))
assert.equal(urlText('a+b &中',false,false),'a%2Bb%20%26%E4%B8%AD')
assert.equal(urlText('https://example.org/?a=b c',false,true),'https://example.org/?a=b%20c')
assert.throws(()=>urlText('%zz',true,false))
assert.equal(fromUnix('0','s').toISOString(),'1970-01-01T00:00:00.000Z')
assert.equal(fromUnix('-1','ms').getTime(),-1)
assert.throws(()=>fromUnix('','ms'))
assert.throws(()=>fromWall('2025-02-29T12:00',true))
for(const utc of [true,false]){
  const d=fromUnix('1700000000123','ms')
  assert.equal(fromWall(wallTime(d,utc),utc).getTime(),d.getTime())
}
console.log('Tool tests passed')

import {transform,legacy,hashes,digest,parseImage} from '../docs/.vitepress/theme/tools/crypto.mjs'
import {createHash} from 'node:crypto'
const sample='你好，OTTO 🔐\n#42'
for(const algorithm of ['AES-GCM',...legacy]){
  const encrypted=await transform(sample,'示例密码',algorithm)
  assert.equal(await transform(encrypted,'示例密码',algorithm,true),sample)
  if(algorithm==='AES-GCM'){
    assert.notEqual(await transform(sample,'示例密码',algorithm),encrypted)
    await assert.rejects(transform(encrypted,'wrong',algorithm,true))
    await assert.rejects(transform(encrypted.slice(0,40)+'!'+encrypted.slice(41),'示例密码',algorithm,true))
  }
}
for(const algorithm of hashes){
  for(const value of [sample,'']){
    const expected=createHash(algorithm.replace('-','')).update(value).digest('hex')
    assert.equal(await digest(value,algorithm),expected)
    assert.equal(await digest(new Blob([value]),algorithm),expected)
  }
}
assert.throws(()=>parseImage('data:text/html;base64,YQ=='))
console.log('Crypto checks passed')

// RFC 6238 Appendix B, public SHA-1 test key.
import {generator,fromQr,createSetup,timeOffset} from '../docs/.vitepress/theme/tools/totp.mjs'
const testKey='GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ'
const uri='otpauth://totp/Test?secret='+testKey
assert.equal(generator(testKey,{digits:8}).generate({timestamp:59000}),'94287082')
assert.equal(fromQr(uri).generate({timestamp:59000}),'287082')
assert.equal(fromQr(uri+'&digits=8').generate({timestamp:1111111109000}),'07081804')
for(const invalid of ['https://example.org',uri.replace('/totp/','/hotp/'),uri+'&period=0',uri+'&secret=abc',uri+'&digits=9']){
  assert.throws(()=>fromQr(invalid))
}
for(const length of [16,32,64]){
  const setup=createSetup(length,'otto@example.com','OTTO')
  assert.equal(setup.secret.base32.length,length)
  assert.equal(fromQr(setup.toString()).generate({timestamp:59000}),setup.generate({timestamp:59000}))
}
const clockResponse=new Response(null,{headers:{date:new Date(60000).toUTCString()}})
assert.equal(timeOffset(clockResponse,59000,60000),1000)
assert.throws(()=>timeOffset(clockResponse,50000,60000))
clockResponse.headers.set('age','25')
assert.throws(()=>timeOffset(clockResponse,59000,60000))
assert.throws(()=>timeOffset(clockResponse,59000,60000,{date:60000,midpoint:58300}))
assert.equal(timeOffset(clockResponse,59000,60000,{date:59000,midpoint:58300}),1000)
console.log('TOTP checks passed')
