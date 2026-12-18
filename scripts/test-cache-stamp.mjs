import { readFileSync,writeFileSync,realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join,sep } from 'node:path'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
const root=fileURLToPath(new URL('../',import.meta.url)),client=realpathSync(join(root,'dist/client')),asset=realpathSync(join(client,'color-learn/activity-books-letter.pdf'))
assert.ok(asset.startsWith(client+sep),'Cache regression fixture must stay inside this build.')
const original=readFileSync(asset),stamp=()=>/^self\.__AETHERA__=(.*);/.exec(readFileSync(join(client,'sw.js'),'utf8'))?.[1]
const build=()=>execFileSync(process.execPath,[join(root,'scripts/postbuild.mjs')],{cwd:root,stdio:'pipe'})
build();const before=stamp();
try {writeFileSync(asset,Buffer.concat([original,Buffer.from('\n% controlled cache regression fixture\n')]));build();assert.notEqual(stamp(),before,'Changed PDF bytes must invalidate the offline cache.')} finally {writeFileSync(asset,original);build()}
assert.equal(stamp(),before,'Restoring identical bytes must restore the same cache fingerprint.')
const workerPath=join(client,'sw.js'),workerOriginal=readFileSync(workerPath)
try {writeFileSync(workerPath,Buffer.concat([workerOriginal,Buffer.from('\n// controlled worker-source regression fixture\n')]));build();assert.notEqual(stamp(),before,'Worker-only changes must invalidate the offline cache.')} finally {writeFileSync(workerPath,workerOriginal);build()}
assert.equal(stamp(),before,'Restoring identical worker source must restore its cache fingerprint.')
assert.equal((readFileSync(join(client,'sw.js'),'utf8').match(/self\.__AETHERA__=/g)||[]).length,1,'Postbuild must not stack cache stamps.')
console.log('PASS: PDF and worker-only changes invalidate offline cache; restored bytes and repeated postbuild are deterministic.')
