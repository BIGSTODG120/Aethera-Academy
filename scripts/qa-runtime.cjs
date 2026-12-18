// Reuse an installed Playwright runtime; no network install or account is performed.
const fs=require('node:fs'),path=require('node:path');
function playwright(){
 if(process.env.PLAYWRIGHT_MODULE)return require(path.resolve(process.env.PLAYWRIGHT_MODULE));
 try{return require('playwright')}catch{}
 if(process.platform==='win32'){
  const apps=path.join(process.env.ProgramFiles||'C:/Program Files','WindowsApps');
  try{for(const name of fs.readdirSync(apps).filter(n=>n.startsWith('OpenAI.CodexPrimaryRuntime.')).sort().reverse()){const candidate=path.join(apps,name,'dependencies/node/node_modules/playwright');if(fs.existsSync(candidate))return require(candidate)}}catch{}
 }
 throw new Error('Playwright was not found. Set PLAYWRIGHT_MODULE to an installed module directory, or install Playwright in your development environment and its Chromium browser.');
}
function launchOptions(){
 if(process.env.CHROME_PATH)return {headless:true,executablePath:process.env.CHROME_PATH};
 if(process.platform==='win32')for(const file of ['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'])if(fs.existsSync(file))return {headless:true,executablePath:file,args:['--no-proxy-server']};
 return {headless:true};
}
module.exports={playwright,launchOptions};
