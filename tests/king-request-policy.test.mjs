import test from 'node:test';
import assert from 'node:assert/strict';
import {kingRequestPolicy} from '../lib/king-request-policy.ts';
const request=(host,origin,site)=>new Request(`http://${host}/api/king/admin`,{headers:{host,...(origin?{origin}:{}),...(site?{'sec-fetch-site':site}:{})}});
test('development admin accepts localhost without login',()=>{assert.equal(kingRequestPolicy(request('127.0.0.1:5190'),{}).local,true);});
test('request policy rejects foreign origins and cross-site requests',()=>{assert.equal(kingRequestPolicy(request('127.0.0.1:5190','https://evil.example'),{}).allowed,false);assert.equal(kingRequestPolicy(request('127.0.0.1:5190',null,'cross-site'),{}).allowed,false);assert.equal(kingRequestPolicy(request('evil.example'),{}).allowed,false);});
