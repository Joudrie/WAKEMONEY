// Makes the one-page helper agreement. node work/after/tools/helper.js /some/folder/Helper-agreement.pdf
const { chromium } = require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.goto('file://'+path.join(__dirname,'helper.html'));await p.pdf({path:process.argv[2],preferCSSPageSize:true});await b.close()})();
