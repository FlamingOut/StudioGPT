import test from 'node:test';
import assert from 'node:assert/strict';
import {createBridge} from '../bridge/src/server.ts';
import {once} from 'node:events';
import {randomBytes,randomUUID} from 'node:crypto';
import {request} from 'node:http';

test('live loopback HTTP rejects unauthenticated, browser and invalid requests',async()=>{
  const code=randomBytes(24).toString('base64url');
  const server=createBridge('.',code);server.listen(0,'127.0.0.1');await once(server,'listening');
  const url='http://127.0.0.1:'+server.address().port+'/state';
  try{
    const send=(auth:string,origin?:string)=>fetch(url,{method:'POST',headers:{authorization:'Bearer '+auth,'content-type':'application/json',...(origin?{origin}:{})},body:'{}'});
    assert.equal((await send('wrong')).status,403);
    assert.equal((await send(code,'https://example.org')).status,403);
    assert.equal((await send(code)).status,400);
    const headers={authorization:'Bearer '+code,'content-type':'application/json; charset=utf-8'};
    const body=JSON.stringify({window:randomUUID()});
    const post=(extra={},data=body)=>fetch(url,{method:'POST',headers:{...headers,...extra},body:data});
    assert.equal((await post({origin:''})).status,403);
    assert.equal((await post({'content-type':'application/jsonp'})).status,405);
    assert.equal((await fetch(url,{headers})).status,405);
    assert.equal((await post({},'x'.repeat(65537))).status,413);
    const malformed=await post({},'private-invalid-body');
    assert.equal(malformed.status,400);
    assert.doesNotMatch(await malformed.text(),/private-invalid-body/);
    const invalid=await post({},JSON.stringify({window:'-'.repeat(36)}));
    assert.match((await invalid.json()).error,/Некорректное окно/);
    const valid=await post();
    assert.equal(valid.status,400);
    assert.equal(valid.headers.get('cache-control'),'no-store');
    assert.match((await valid.json()).error,/Подключить/);
    const status=await new Promise((resolve,reject)=>{
      const req=request(url,{method:'POST',headers:{...headers,host:'example.invalid'}},res=>{
        res.resume();resolve(res.statusCode);
      });
      req.on('error',reject);req.end(body);
    });
    assert.equal(status,403);
  }finally{server.close();}
});
