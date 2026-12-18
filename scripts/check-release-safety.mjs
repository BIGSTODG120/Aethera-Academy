// A narrow release guard, not a credential-vulnerability or penetration-test certification.
import { existsSync,readdirSync,readFileSync,statSync,lstatSync,mkdirSync,writeFileSync } from 'node:fs'
import { dirname,join,relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
const root=fileURLToPath(new URL('../',import.meta.url)),built=process.argv.includes('--built')
const failures=[],secretRules=[
 ['private-key',/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g],
 ['aws-access-key',/\bAKIA[0-9A-Z]{16}\b/g],
 ['github-token',/\bgh[pousr]_[A-Za-z0-9]{30,}\b/g],
 ['github-fine-grained-token',/\bgithub_pat_[A-Za-z0-9_]{35,}\b/g],
 ['api-secret-key',/\bsk-(?:proj-)?[A-Za-z0-9_-]{28,}\b/g],
 ['google-api-key',/\bAIza[0-9A-Za-z_-]{30,}\b/g],
]
const forbidden=name=>/^\.env(?:\.|$)|^\.dev\.vars(?:\.|$)|^\.git$|\.(?:pem|p12|pfx|key)$/i.test(name)
let files=0,clientEnvReferences=0,trackedCheck='no local Git checkout'
function walk(dir,publicTree=false){if(!existsSync(dir))return;for(const name of readdirSync(dir)){const file=join(dir,name),rel=relative(root,file).replaceAll('\\','/');if(lstatSync(file).isSymbolicLink()){if(publicTree)failures.push({file:rel,rule:'symlink-in-public-assets'});continue}if(forbidden(name)){if(publicTree)failures.push({file:rel,rule:'private-file-in-public-output'});continue}if(statSync(file).isDirectory()){walk(file,publicTree);continue}if(!/\.(?:[cm]?js|tsx?|jsx|json|css|svg|html|ya?ml|md)$/.test(name))continue;files++;const text=readFileSync(file,'utf8');for(const [rule,pattern] of secretRules){pattern.lastIndex=0;const match=pattern.exec(text);if(match)failures.push({file:rel,rule,line:text.slice(0,match.index).split('\n').length})}if(rel.startsWith('src/')&&!rel.startsWith('src/worker/')){for(const match of text.matchAll(/(?:import\.meta|process)\.env\.([A-Z][A-Z0-9_]*)/g)){clientEnvReferences++;if(!['BASE_URL','DEV','PROD','MODE','SSR','NODE_ENV'].includes(match[1]))failures.push({file:rel,rule:'unreviewed-client-environment-reference',name:match[1]})}}}}
const catalogPath=join(root,'src/app/creative/content.json')
if(existsSync(catalogPath)){
 const catalog=JSON.parse(readFileSync(catalogPath,'utf8'))
 if(catalog.contentVersion>='2026-12-17.1'){
  const plan=JSON.parse(readFileSync(join(root,'scripts/color-learn/storyboards.json'),'utf8'))
  if(catalog.pages.length!==plan.pages.length||catalog.books.length!==plan.books.length)failures.push({rule:'incomplete-illustrated-catalog'})
  const publicationPath=join(root,'public/color-learn/publication.json'),digest=b=>createHash('sha256').update(b).digest('hex')
  if(!existsSync(publicationPath))failures.push({rule:'missing-verified-print-publication'})
  else {const publication=JSON.parse(readFileSync(publicationPath,'utf8'));const studioPath=join(root,'src/app/creative/studio-content.json');if(!existsSync(studioPath)||JSON.parse(readFileSync(studioPath,'utf8')).pages.length!==10)failures.push({rule:'incomplete-art-studio'});else if(publication.studioCatalogSha256!==digest(readFileSync(studioPath)))failures.push({rule:'studio-catalog-out-of-sync'});for(const paper of ['letter','a4']){const record=publication.studioPapers?.[paper];for(const prefix of built?['public','dist/client']:['public']){const file=join(root,prefix,'color-learn/art-studio-'+paper+'.pdf');if(!record||record.pages!==10||!existsSync(file)||digest(readFileSync(file))!==record.sha256)failures.push({rule:'studio-print-out-of-sync',paper,prefix})}}if(publication.catalogSha256!==digest(readFileSync(catalogPath)))failures.push({rule:'print-catalog-out-of-sync'});for(const [paper,record] of Object.entries(publication.papers)){for(const prefix of built?['public','dist/client']:['public']){const file=join(root,prefix,'color-learn/activity-books-'+paper+'.pdf');if(!existsSync(file)||digest(readFileSync(file))!==record.sha256)failures.push({file:prefix+'/'+paper,rule:'print-pdf-out-of-sync'})}}for(const [asset,expected] of Object.entries(publication.assets)){if(!/^color-learn\/(?:(art|covers)\/[a-z0-9-]+\.svg|previews\/[a-z0-9-]+\.webp)$/.test(asset)){failures.push({rule:'invalid-publication-asset'});continue}for(const prefix of built?['public','dist/client']:['public']){const file=join(root,prefix,asset);if(!existsSync(file)||digest(readFileSync(file))!==expected)failures.push({file:asset,rule:'illustration-out-of-sync'})}}}
  for(const book of catalog.books){const subjects=new Set(catalog.pages.filter(p=>p.bookId===book.id).flatMap(p=>p.subjects));if(subjects.size!==catalog.subjects.length)failures.push({file:book.id,rule:'missing-subject-in-grade-band'})}
  for(const page of catalog.pages)if(!page.assetPath||!/^color-learn\/art\/[a-z0-9-]+\.svg$/.test(page.assetPath)||!existsSync(join(root,'public',page.assetPath)))failures.push({file:page.id,rule:'missing-or-invalid-illustration'})
 }
}
walk(join(root,'src'));walk(join(root,'public'),true);if(built)walk(join(root,'dist/client'),true)
if(existsSync(join(root,'.git'))){try{trackedCheck='checked';const tracked=execFileSync('git',['-C',root,'ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean);for(const file of tracked)if(file.split('/').some(forbidden))failures.push({file,rule:'private-file-tracked-in-git'})}catch{trackedCheck='unavailable';failures.push({rule:'git-tracked-files-could-not-be-checked'})}}
const report={status:failures.length?'FAIL':'PASS',scope:built?'source, public assets and built client':'source and public assets',files,clientEnvReferences,trackedCheck,failures,limits:'Pattern scan only. Runtime server/environment configuration and every possible credential format are outside this check.'}
const target=join(root,'artifacts/color-learn/release-safety.json');mkdirSync(dirname(target),{recursive:true});writeFileSync(target,JSON.stringify(report,null,2));console.log(`release safety: ${report.status}; ${files} text assets; ${failures.length} findings; environment files excluded`);if(failures.length){for(const finding of failures)console.error(JSON.stringify(finding));process.exitCode=1}
