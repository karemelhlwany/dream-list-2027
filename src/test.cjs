const {chromium}=require('playwright'),fs=require('fs');const part=process.argv[2],shots=process.argv[3];
const URL_='file://'+require('path').resolve(__dirname,'../dream-list-2027.html');
let pass=0,fail=0;const ok=(n,c,x='')=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+n+(c?'':' → '+JSON.stringify(x)))};
(async()=>{
const b=await chromium.launch();const errs=[];
const mk=async(time,o={})=>{const c=await b.newContext({viewport:{width:1280,height:900},reducedMotion:'reduce',acceptDownloads:true,timezoneId:'Africa/Cairo',...o});const p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));await p.clock.install({time:new Date(time)});await p.goto(URL_);return p};
const db=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('dreamlist2027')));
if(part==='main'){let p=await mk('2027-03-10T10:00:00+02:00');
ok('3 أمنيات تجريبية',await p.locator('#list .dream').count()===3);
ok('السلسلة تبدأ صفر',(await p.locator('.streak .big').innerText())==='0');
ok('نسبة 2027 = متوسط الأمنيات',(await p.locator('#rose svg').getAttribute('aria-label')).includes('33%'),await p.locator('#rose svg').getAttribute('aria-label'));
await p.waitForTimeout(300);if(shots)await p.screenshot({path:shots+'/home.png',fullPage:true});
// habit
await p.click('#hab-t');ok('العادة تحسب يوم',(await p.locator('.streak .big').innerText())==='1');
await p.click('#hab-t');ok('التراجع عن العادة يرجع صفر',(await p.locator('.streak .big').innerText())==='0');
// add w/ XSS + coach
await p.click('#new');await p.click('#f-ok');ok('اسم فاضي مرفوض',(await p.locator('#f-err').innerText()).length>5);
await p.fill('#f-title','أوفر فلوس <img src=x onerror=alert(1)>');await p.selectOption('#f-cat','money');await p.fill('#f-due','2028-02-01');await p.click('#f-ok');
ok('تاريخ برّه 2027 مرفوض',(await p.locator('#f-err').innerText()).includes('2027'));
await p.fill('#f-due','2027-12-01');await p.click('#f-sug');ok('المدرب فهم إنها تحويش',await p.locator('.fs').count()===7&&(await p.inputValue('#f-tiny')).includes('مصاريف'));
await p.fill('#fs-0','خطوة معدلة');await p.click('#fx-1');ok('شيل خطوة',await p.locator('.fs').count()===6);
if(shots)await p.screenshot({path:shots+'/form.png'});
await p.click('#f-ok');ok('خطة شهرية لميعاد بعيد',(await p.locator('#dbody').innerText()).includes('خطة شهرية')&&await p.locator('.plan li').count()===10,await p.locator('.plan li').count());
ok('HTML متأمن',await p.locator('main img, dialog img').count()===0);
ok('كل الخطوات الباقية في الخطة',(await p.locator('.plan').innerText()).includes('خطوة معدلة'));
if(shots)await p.screenshot({path:shots+'/detail.png'});
// add step inline & check all → done
await p.fill('#ns','خطوة أخيرة');await p.keyboard.press('Enter');ok('إضافة خطوة من التفاصيل',await p.locator('#dbody [data-a=step]').count()===7);
for(let i=0;i<7;i++)await p.locator('#dbody [data-a=step]').nth(i).check();
ok('100% بعد كل الخطوات',(await p.locator('#dbody .pct b').innerText())==='100%');
await p.reload();ok('الحفظ بعد إعادة التحميل',await p.locator('#list .dream').count()===4&&(await db(p)).dreams[3].steps.every(s=>s.done));
// edit preserves progress
await p.locator('#list .dream',{hasText:'أوفر'}).locator('[data-a=open]').first().click();await p.click('#b-ed');await p.fill('#f-title','أحوّش للطوارئ');await p.click('#f-ok');
ok('التعديل يحافظ على التقدم',(await db(p)).dreams[3].steps.every(s=>s.done)&&(await db(p)).dreams[3].title==='أحوّش للطوارئ');
// leave guard
await p.click('#b-ed');await p.fill('#f-title','x');await p.click('#f-no');ok('تحذير قبل ضياع الكتابة',await p.locator('#ask').isVisible());await p.click('#askn');await p.fill('#f-title','أحوّش للطوارئ');await p.click('#f-no');ok('قفل من غير تحذير لو مفيش تغيير',!(await p.locator('#dlg').isVisible()));
// done → wheel
await p.locator('#list .dream',{hasText:'أحوّش للطوارئ'}).locator('[data-a=done]').click();
ok('العجلة تفتح تلقائياً',await p.locator('#v-wheel').isVisible()&&(await p.locator('#wh').innerText()).includes('مبروك'));
ok('8 مكافآت',await p.locator('.rw').count()===8);
await p.click('#go');await p.waitForSelector('#claim');let s=await db(p);const got=await p.locator('.res .big').innerText();
ok('المؤشر = النتيجة = المتخزن',got===s.tickets[0].got.t&&(await p.locator('.rw.hit textarea').inputValue())===got);
if(shots){await p.waitForTimeout(100);await p.screenshot({path:shots+'/wheel.png',fullPage:true})}
await p.reload();ok('تحديث الصفحة ما يضيعش النتيجة',(await p.locator('.res .big').innerText())===got);
await p.click('#re');await p.waitForSelector('#claim');ok('إعادة واحدة بس',await p.locator('#re').count()===0&&(await db(p)).tickets[0].rolls===2);
await p.click('#claim');s=await db(p);ok('الخزينة سجلت بالتاريخ',s.won.length===1&&s.won[0].at==='2027-03-10'&&s.tickets.length===0);
await p.locator('#chest input').check();ok('تعليم مكافأة مستخدمة',(await db(p)).won[0].used);
// rewards crud
await p.fill('#rwt','آيس كريم');await p.keyboard.press('Enter');ok('إضافة مكافأة',await p.locator('.rw').count()===9);
await p.locator('.rw textarea').first().fill('دومينو');await p.locator('.rw textarea').first().blur();ok('تعديل مكافأة',(await db(p)).rewards[0].t==='دومينو');
await p.locator('[data-a=rwdel]').first().click();ok('حذف',(await db(p)).rewards.length===8);await p.click('#undo');ok('تراجع عن الحذف',(await db(p)).rewards.length===9);
await p.click('#go');await p.waitForSelector('#re');ok('التجريبية ما تتسجلش',(await db(p)).won.length===1);
// fairness + pointer correctness over many spins
let bad=0;const seen=new Set();for(let i=0;i<60;i++){await p.click('#re');await p.waitForSelector('#re');const r=await p.locator('.res .big').innerText(),geo=await p.evaluate(()=>{const s=document.querySelector('#disc svg').getBoundingClientRect(),k=s.width/412;const e=document.elementsFromPoint(s.left+206*k,s.top+(20+60)*k).find(x=>x.closest('#spin'));const g=[...document.querySelectorAll('#spin>path')];const t=e.tagName==='text'?e.textContent-1:g.indexOf(e.closest('g[transform]:not(#spin)')?.previousElementSibling||e);return document.querySelectorAll('.rw textarea')[t]?.value});seen.add(r);if(geo!==r)bad++}
ok('60 لفة: القطاع تحت السهم فعلياً = النتيجة',bad===0,bad);ok('العشوائية متنوعة',seen.size>=6,seen.size);
// undone/redo no second ticket
await p.click('nav [data-v=dreams]');await p.click('#tab-done');await p.locator('#list [data-a=open]').first().click();await p.click('#b-un');await p.click('#b-dn');ok('مفيش لفة مكررة لنفس الأمنية',(await db(p)).tickets.length===0);
// filters
await p.click('#tab-active');await p.fill('#q','متجر');ok('بحث',await p.locator('#list .dream').count()===1);await p.fill('#q','');await p.selectOption('#fc','health');ok('فلتر التصنيف',await p.locator('#list .dream').count()===1);await p.selectOption('#fc','');
// demo wipe & undo
await p.click('#wipe');ok('مسح التجريبي بضغطة',(await db(p)).dreams.length===1);await p.click('#undo');ok('تراجع عن المسح',(await db(p)).dreams.length===4);await p.click('#wipe');
// ideas
await p.click('nav [data-v=ideas]');if(shots)await p.screenshot({path:shots+'/ideas.png',fullPage:true});
await p.click('#idea-0');ok('فكرة بنقرة واحدة',(await db(p)).dreams.length===2);
// archive, delete w/ streak kept
await p.click('nav [data-v=dreams]');await p.click('#tab-active');await p.locator('#list [data-a=step]').first().click();let d0=(await db(p)).dreams.at(-1);
await p.click('#o-'+d0.id);await p.click('#b-ar');await p.click('#tab-arch');ok('أرشفة',await p.locator('#list .dream').count()===1);await p.click('#u-'+d0.id);
await p.click('#tab-active');await p.click('#o-'+d0.id);await p.click('#b-rm');ok('المسح ما يكسرش السلسلة',(await p.locator('.streak .big').innerText())==='1'&&(await db(p)).dreams.length===1);
// overdue
await p.click('nav [data-v=ideas]');await p.click('#idea-8');await p.click('nav [data-v=dreams]');
// next days streak
await p.clock.setFixedTime(new Date('2027-03-11T09:00:00+02:00'));await p.reload();ok('السلسلة مستنية تاني يوم',(await p.locator('.streak .big').innerText())==='1');await p.click('#hab-t');ok('السلسلة 2',(await p.locator('.streak .big').innerText())==='2');
await p.clock.setFixedTime(new Date('2027-08-13T09:00:00+03:00'));await p.reload();ok('السلسلة تتصفر بعد غياب',(await p.locator('.streak .big').innerText())==='0');
let od=(await db(p)).dreams.at(-1);await p.click('#o-'+od.id);await p.click('#push');ok('زق ميعاد فات',(await db(p)).dreams.at(-1).due==='2027-09-13',(await db(p)).dreams.at(-1).due);ok('خطة أسبوعية لميعاد قريب',(await p.locator('#dbody').innerText()).includes('خطة أسبوعية'));await p.click('#dx');
// settings
ok('زر الإعدادات مكتوب عليه اسمه',(await p.locator('#gear').innerText()).trim()==='الإعدادات');await p.click('#gear');await p.click('#m-dark');ok('ليلي',(await p.evaluate(()=>getComputedStyle(document.body).backgroundColor))==='rgb(28, 16, 32)');if(shots)await p.screenshot({path:shots+'/settings-dark.png'});
let [dl]=await Promise.all([p.waitForEvent('download'),p.click('#s-exp')]);const exp=fs.readFileSync(await dl.path(),'utf8');ok('تنزيل نسخة',JSON.parse(exp).dreams.length===2);
[dl]=await Promise.all([p.waitForEvent('download'),p.click('#s-ics')]);const ic=fs.readFileSync(await dl.path(),'utf8');ok('ملف تقويم',ic.includes('RRULE:FREQ=DAILY;UNTIL=20271231')&&ic.includes('DTSTART:20270813T190000'));
await p.fill('#s-paste','{bad');await p.click('#s-imp');ok('نسخة خربانة مرفوضة',(await db(p)).dreams.length===2);
await p.click('#s-reset');await p.click('#asky');ok('إعادة ضبط',(await db(p)).dreams.length===3);
await p.click('#gear');await p.fill('#s-paste',exp);await p.click('#s-imp');await p.click('#asky');ok('استرجاع',(await db(p)).dreams.length===2);
}
if(part==='time'){
const q=await mk('2027-05-05T18:58:00+03:00');await q.click('#gear');await q.locator('#s-not').check();await q.click('#dx');await q.clock.runFor(180e3);ok('التذكير بيشتغل في ميعاده',(await db(q)).set.last==='2027-05-05');
// sos timer
await q.click('#sos');const j=await q.locator('#dbody>p').first().innerText();await q.click('#sos2');ok('نكتة مختلفة',j!==await q.locator('#dbody>p').first().innerText());if(shots)await q.screenshot({path:shots+'/sos.png'});
await q.click('#tgo');await q.clock.runFor(60e3);ok('العداد ماشي',/^0[01]:/.test(await q.locator('#clk').innerText()));await q.clock.runFor(61e3);await q.click('#tgo');ok('الدقيقتين اتحسبوا',(await q.locator('.streak .big').innerText())==='1');
// corrupt storage
await q.evaluate(()=>localStorage.setItem('dreamlist2027','{oops'));await q.reload();ok('تخزين خربان ما يوقعش التطبيق',await q.locator('#list .dream').count()===3&&await q.evaluate(()=>localStorage.getItem('dreamlist2027-damaged')==='{oops'));
// real animation
const r=await mk('2027-05-05T18:58:00+03:00',{reducedMotion:'no-preference'});await r.locator('#list [data-a=done]').first().click();await r.click('#asky');await r.clock.runFor(300);if(shots)await r.screenshot({path:shots+'/confetti.png'});await r.click('#go');await r.clock.runFor(1200);ok('العجلة بتلف فعلاً',await r.locator('#claim').count()===0&&!(await r.locator('#spin').getAttribute('transform')).startsWith('rotate(0 '));await r.clock.runFor(6000);ok('اللفة بتخلص',await r.locator('#claim').count()===1);
}
if(part==='mobile')
for(const[w,cs]of[[360,'light'],[390,'dark'],[720,'light']]){const m=await mk('2026-12-31T23:30:00+02:00',{viewport:{width:w,height:800},colorScheme:cs});for(const v of['dreams','ideas','wheel']){await m.click(`nav [data-v=${v}]`);await m.waitForSelector('#v-'+v,{state:'visible'});const o=await m.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(`${w}px ${v} من غير سكرول عرضي`,o<=0,o);if(shots)await m.screenshot({path:`${shots}/m${w}-${v}.png`,fullPage:v!=='ideas'})}
 if(w===360){await m.click('nav [data-v=dreams]');ok('رسالة ما قبل 2027',(await m.locator('#hello').innerText()).includes('على الباب'));await m.locator('#list [data-a=open]').first().click();await m.screenshot({path:shots?shots+'/m-detail.png':undefined});ok('الخطة تبدأ من يناير',(await m.locator('.plan li').first().innerText()).includes('يناير'))}}
if(part==='ai'){
const mock=()=>{window.calls=[];const later=ms=>new Promise(r=>setTimeout(r,ms));const wait=(o)=>new Promise((res,rej)=>{o?.signal?.addEventListener('abort',()=>rej({code:'cancelled',text:'نص ناقص'}));if(window.hang)return;setTimeout(()=>window.fail?rej(window.fail):res(),30)});
 const f=async(i,o)=>{window.calls.push(i);setTimeout(()=>o.onText?.({text:'أول جزء',delta:'أول جزء'}),10);await wait(o);return{text:'رد <img src=x onerror=boom()> تمام',truncated:false}};
 f.json=async(i,o)=>{window.calls.push(i);await wait(o);return window.reply||{steps:['خطوة ذكية أولى','<b>خطوة تانية</b>','خطوة تالتة'],tiny:'عادة ذكية'}};
 window.claude={use:async n=>{await later(20);return n==='sample'?f:null}}};
const c=await b.newContext({viewport:{width:760,height:900},reducedMotion:'reduce'});const p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(mock);await p.goto(URL_);await p.waitForTimeout(100);
await p.click('#new');await p.click('#f-ai');ok('ذكاء: محتاج عنوان',(await p.locator('#f-err').innerText()).includes('اكتب الأمنية'));
await p.fill('#f-title','أشتري عربية جديدة');await p.fill('#fs-0','خطوتي أنا');await p.click('#f-ai');await p.waitForFunction(()=>document.querySelectorAll('.fs').length===4);ok('ذكاء: خطة في النموذج ومحافظة على كلامي',await p.inputValue('#fs-0')==='خطوتي أنا'&&await p.inputValue('#f-tiny')==='عادة ذكية');
await p.evaluate(()=>window.fail={code:'upstream_error'});await p.click('#f-ai');await p.waitForFunction(()=>document.querySelector('#f-err').textContent.length>5);ok('ذكاء: خطأ النموذج واضح والكلام محفوظ',await p.locator('.fs').count()===4&&await p.locator('#f-ai').isEnabled());await p.evaluate(()=>window.fail=null);
await p.click('#f-ok');await p.fill('#aiq','أبدأ منين؟');await p.click('#ai-go');await p.waitForFunction(()=>document.querySelectorAll('.chat li').length===2&&!document.querySelector('#ai-live'));
ok('ذكاء: الرد نص متأمن',await p.locator('.chat img').count()===0&&(await p.locator('.chat li').last().innerText()).includes('<img'));
const call=await p.evaluate(()=>window.calls.at(-1));ok('ذكاء: السياق وصل والترتيب سليم',call[0].content.includes('أشتري عربية جديدة')&&call.at(-1).role==='user'&&call.at(-1).content==='أبدأ منين؟');ok('ذكاء: ما بيبعتش أمنيات تانية',!JSON.stringify(call).includes('متجر أونلاين'));
await p.click('#ai-week');await p.waitForFunction(()=>document.querySelectorAll('.chat li').length===4&&!document.querySelector('#ai-live'));
await p.click('#ai-st');await p.waitForSelector('#ai-add');ok('ذكاء: ما يضيفش من غير موافقة',(await db(p)).dreams.at(-1).steps.length===4);
await p.locator('.aip').nth(2).uncheck();if(shots)await p.locator('#dlg').screenshot({path:shots+'/ai.png'});await p.click('#ai-add');let s=(await db(p)).dreams.at(-1);ok('ذكاء: التكرار ما يتضافش',s.steps.length===4,s.steps.length);
await p.evaluate(()=>window.reply={steps:['خطوة جديدة خالص']});await p.click('#ai-st');await p.click('#ai-add');ok('ذكاء: إضافة المختار',(await db(p)).dreams.at(-1).steps.length===5);await p.click('#undo');ok('ذكاء: تراجع',(await db(p)).dreams.at(-1).steps.length===4);
await p.evaluate(()=>window.reply={x:1});await p.click('#ai-st');await p.waitForSelector('#ai .err');ok('ذكاء: رد ملخبط مرفوض',(await p.locator('#ai .err').innerText()).includes('ملخبط'));
await p.evaluate(()=>window.hang=true);await p.click('#ai-stuck');await p.click('#ai-stop');await p.waitForSelector('#ai-go');ok('ذكاء: زر الإيقاف',await p.locator('#ai .err').count()===0);
await p.reload();await p.waitForTimeout(100);ok('ذكاء: المحادثة محفوظة',(await db(p)).dreams.at(-1).chat.length===6,(await db(p)).dreams.at(-1).chat.length);
await p.locator('#list .dream',{hasText:'عربية'}).locator('[data-a=open]').first().click();
await p.evaluate(()=>window.fail={code:'rate_limited'});await p.click('#ai-stuck');await p.waitForSelector('#ai .err');ok('ذكاء: زحمة = رسالة والمساعد فاضل',await p.locator('#ai-go').count()===1);
await p.evaluate(()=>window.fail={code:'not_granted'});await p.click('#ai-stuck');await p.waitForSelector('#ai-cp');ok('ذكاء: رفض الموافقة = البديل',true);
// ملف أوفلاين + بيانات النسخة القديمة
const o=await mk('2027-03-10T10:00:00+02:00',{viewport:{width:360,height:800}});await o.click('#mute');await o.evaluate(()=>{const d=JSON.parse(localStorage.dreamlist2027);d.dreams.forEach(x=>delete x.chat);d.dreams[0].title='أمنية قديمة';localStorage.dreamlist2027=JSON.stringify(d)});await o.reload();ok('بيانات النسخة القديمة بتفتح',(await o.locator('#list').innerText()).includes('أمنية قديمة'));
await o.click('#ai-t');ok('أوفلاين: البديل ظاهر',await o.locator('#ai-cp').isVisible());const n0=await o.locator('#dbody [data-a=step]').count();await o.fill('#aiq','1. أول خطوة\n- تاني خطوة\n\n٣- تالت خطوة');await o.click('#ai-ps');ok('أوفلاين: لصق الخطوات',await o.locator('#dbody [data-a=step]').count()===n0+3&&(await o.locator('#dbody').innerText()).includes('أول خطوة'));
ok('أوفلاين: من غير سكرول عرضي',await o.evaluate(()=>document.querySelector('#dlg').scrollWidth<=document.querySelector('#dlg').clientWidth));if(shots)await o.locator('#ai').screenshot({path:shots+'/ai-off.png'});
await o.click('#dx');await o.click('#new');ok('أوفلاين: زر الذكاء مختفي في النموذج',!(await o.locator('#f-ai').isVisible()));await o.fill('#f-title','أكون مبسوط وراضي');await o.click('#f-sug');ok('المدرب فهم السعادة',(await o.inputValue('#f-tiny')).includes('رضيت'));await o.fill('#f-title','أشتري عربية جديدة');await o.fill('#f-tiny','');await o.click('#f-sug');ok('المدرب فهم العربية',(await o.inputValue('#f-tiny')).includes('العربية'));
}
if(part==='cloud'||part==='audit'){
const store={};let failW=null,delay=0,setDelay=20;const wait=ms=>new Promise(r=>setTimeout(r,ms));
const open=async(o={})=>{const c=o.ctx||await b.newContext({viewport:{width:760,height:900},reducedMotion:'reduce'});const p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>errs.push(e.message));
 const uid=o.uid||'u1';
 await p.exposeFunction('_get',async()=>{await wait(delay);return JSON.stringify(store[uid]||{})});await p.exposeFunction('_set',async(k,v)=>{await wait(setDelay);if(failW)return failW;(store[uid]??={})[k]=JSON.parse(v);return''});
 await p.addInitScript(({uid,nols,can})=>{if(nols)Object.defineProperty(window,'localStorage',{get(){throw Error('no')}});
  const snap=(k,v)=>({id:k,exists:true,data:()=>v});
  window.claude={use:async n=>n==='user'?{id:async()=>uid,can:async()=>can}:n==='db'?{collection:path=>{if(path!=='data/users/'+uid)throw Error('path '+path);return{doc:k=>({set:async v=>{const e=await window._set(k,JSON.stringify(v));if(e)throw{code:e};window._poke?.()}}),onSnapshot:cb=>{if(window.__mute)return;let last='';const f=async()=>{const s=await window._get();if(s!==last){last=s;cb({docs:Object.entries(JSON.parse(s)).map(([k,v])=>snap(k,v)),metadata:{fromCache:false,hasPendingWrites:false}})}};window._poke=f;f();setInterval(f,60)}}}}:null}},{uid,nols:!!o.nols,can:o.can??true});
 await p.goto(URL_);return p};
const add=async(p,t)=>{await p.click('#new');await p.fill('#f-title',t);await p.click('#f-ok');await p.click('#dx')};
const saved=p=>p.waitForFunction(()=>document.querySelector('#sync').textContent.includes('محفوظة في حسابك'));
const titles=p=>p.locator('#list h3').allInnerTexts();const n=()=>Object.values(store.u1||{}).filter(x=>x.j).length;
if(part==='cloud'){let a=await open({nols:true});await a.waitForSelector('#list .dream');await wait(200);ok('ما بيكتبش بيانات تجريبية من نفسه',n()===0,n());
await add(a,'أكون مبسوط');await add(a,'أشتري عربية');await saved(a);ok('اتسجلت في الحساب',n()===6,n());
if(shots)await a.screenshot({path:shots+'/sync.png'});await a.context().close();
// السيناريو بتاع المشكلة: خروج ودخول بذاكرة متصفح فاضية
delay=300;a=await open({nols:true});ok('شاشة تحميل بدل بيانات غلط',await a.locator('#load').isVisible());await a.waitForSelector('#list .dream');let T=await titles(a);ok('خروج ودخول: الأمنيات موجودة',T.includes('أكون مبسوط')&&T.includes('أشتري عربية')&&T.length===5,T);delay=0;
await a.click('#wipe');await saved(a);await wait(150);await a.context().close();a=await open({nols:true});await a.waitForSelector('#list .dream');ok('المسح بيفضل ممسوح',(await titles(a)).length===2,await titles(a));
// جهازين
const c=await open();await c.waitForSelector('#list .dream');ok('جهاز تاني بيشوف نفس الأمنيات',(await titles(c)).length===2);await c.click('#hab-t');await a.waitForFunction(()=>document.querySelector('.streak .big').textContent==='1');ok('التحديث بيوصل لحظياً للجهاز التاني',true);
await Promise.all([add(a,'من الجهاز الأول'),add(c,'من الجهاز التاني')]);await wait(500);ok('إضافة في نفس الوقت: مفيش ضياع',(await titles(a)).length===4&&(await titles(c)).length===4,[await titles(a),await titles(c)]);
const w0=JSON.stringify(store.u1);await wait(500);ok('مفيش كتابة متكررة من غير داعي',w0===JSON.stringify(store.u1));
// مكافأة تتحفظ
await c.locator('#list .dream',{hasText:'أكون مبسوط'}).locator('[data-a=done]').click();await c.click('#asky').catch(()=>{});await c.click('#go');await c.click('#claim');await saved(c).catch(()=>{});await wait(300);await a.click('nav [data-v=wheel]');await a.waitForSelector('#v-wheel',{state:'visible'});ok('الخزينة ظهرت على الجهاز التاني من غير لفة زيادة',await a.locator('#chest input').count()===1&&await a.locator('#tix').isHidden(),[await a.locator('#chest').innerText(),await a.locator('#tix').isHidden(),JSON.parse(store.u1.main.j).won,JSON.parse(store.u1.main.j).tickets,await c.locator('#sync').innerText().catch(()=>'' )]);
await a.click('nav [data-v=dreams]');
// فشل الحفظ
failW='quota_exceeded';await add(a,'وقت العطل');await a.waitForSelector('#sy-re');ok('فشل الحفظ ظاهر بصراحة',true);failW=null;await a.click('#sy-re');await saved(a);await a.context().close();a=await open({nols:true});await a.waitForSelector('#list .dream');ok('إعادة المحاولة حفظت',(await titles(a)).includes('وقت العطل'));
// أوفلاين edits ثم رجوع: نفس المتصفح
await c.evaluate(()=>{const d=JSON.parse(localStorage.dreamlist2027);d.dreams.find(x=>x.title==='أشتري عربية').title='عربية معدلة';localStorage.dreamlist2027=JSON.stringify(d)});await c.reload();await wait(500);ok('تعديل ما اترفعش قبل الخروج بيترفع بعد الرجوع',JSON.stringify(store.u1).includes('عربية معدلة'));
// جهاز كان مقفول، والأمنية اتمسحت واتعدلت من جهاز تاني: القديم ما يرجعش يكتب فوق الجديد
{const x=await c.context().newPage();await x.close();await c.goto('about:blank');await a.locator('#list .dream',{hasText:'وقت العطل'}).locator('[data-a=open]').first().click();await a.click('#b-rm');await a.locator('#list .dream',{hasText:'عربية معدلة'}).locator('[data-a=open]').first().click();await a.click('#b-ed');await a.fill('#f-title','عربية نهائي');await a.click('#f-ok');await a.click('#dx');await wait(400);await c.goto(URL_);await wait(600);const X=await titles(c);ok('جهاز بنسخة قديمة بياخد الجديد وما يرجّعش الممسوح',X.includes('عربية نهائي')&&!X.includes('وقت العطل')&&!X.includes('عربية معدلة')&&JSON.stringify(await titles(a))===JSON.stringify(X),[X,await titles(a)])}
// بيانات النسخة القديمة في المتصفح والحساب فاضي
const ctx=await b.newContext({reducedMotion:'reduce'});let q=await ctx.newPage();await q.goto(URL_);await add(q,'أمنية من قبل التحديث');await q.evaluate(()=>localStorage.removeItem('dreamlist2027-sync'));await q.close();q=await open({ctx,uid:'u2'});await saved(q);await wait(300);ok('أمنيات المتصفح القديمة اتنقلت للحساب',JSON.stringify(store.u2).includes('أمنية من قبل التحديث'));await q.close();
q=await open({ctx,uid:'u3'});await wait(300);ok('حساب تاني على نفس المتصفح ما يشوفش أمنيات غيره',!(await titles(q)).includes('أمنية من قبل التحديث')&&!store.u3,[await titles(q),store.u3,await q.evaluate(()=>localStorage['dreamlist2027-sync'])]);
// قريب من برّه
q=await open({uid:'u4',can:false});await wait(200);await q.evaluate(()=>0);ok('اللي مالوش حفظ: التطبيق شغال ومفيش كتابة',await q.locator('#list .dream').count()===3&&!store.u4);await add(q,'x');ok('ومش بيقول محفوظ في حسابك',!(await q.locator('#sync').innerText()).includes('محفوظة في حسابك'));
}else{
const T1=async()=>{// تواريخ ونصوص وبحث
const m=await mk('2027-01-31T10:00:00+02:00');await m.click('#mute');await m.evaluate(()=>{const d=JSON.parse(localStorage.dreamlist2027);d.dreams[0].due='2027-01-10';d.dreams[1].due='2027-05-14';d.dreams[2].habit=Array.from({length:44},(_,i)=>new Date(Date.UTC(2026,10,1+i)).toISOString().slice(0,10));d.dreams[2].title='أمنية 5 نجوم';d.remind={date:'2027-01-31',id:d.dreams[2].id,msg:0};localStorage.dreamlist2027=JSON.stringify(d)});await m.reload();
ok('103 أيام مش 103 يوم',(await m.locator('#list').innerText()).includes('103 أيام'));
await m.fill('#q','٥ نجوم');ok('البحث بأرقام عربية',await m.locator('#list .dream').count()===1);await m.fill('#q','');
await m.click('#hab-t');ok('20 دقيقة مش 20 دقايق',(await m.locator('#toast').innerText()).includes('20 دقيقة'),await m.locator('#toast').innerText());
await m.locator('#list .dream',{hasText:'أجري'}).locator('[data-a=open]').first().click();await m.click('#push');const du=(await db(m)).dreams[0].due;ok('31 يناير + شهر = 28 فبراير',du==='2027-02-28',du);await m.click('#dx');
const sug=async x=>{await m.click('#new');await m.fill('#f-title',x);await m.click('#f-sug');const r=await m.inputValue('#fs-0');await m.click('#f-no');await m.click('#asky');return r};
const bad=[];for(const[x,w]of[['أزور مدينة جديدة','تكتب شكل'],['أفتح مكتب محاسبة','تكتب شكل'],['آخد قرار مهم','تكتب شكل'],['أجري 5 كيلو','تجهّز جزمة'],['قراءة 12 كتاب','تختار أول كتاب'],['هوفر فلوس','تكتب مصاريف'],['أسدد الديون','تكتب مصاريف'],['أتعلم الإنجليزية','تختار مصدر'],['أشتري العربية','تحدد الموديل'],['لمة العيلة والأهل','تكتب أسامي'],['أفتح محل','تكتب الفكرة'],['أنزل وزني','تحدد 3'],['أكون راضي','تكتب 5']]){const r=await sug(x);if(!r.startsWith(w))bad.push([x,r])}ok('المدرب بيفهم الكلمة مش جزء منها',!bad.length,bad);
await m.click('nav [data-v=ideas]');await m.waitForSelector('#v-ideas',{state:'visible'});await m.goBack();await wait(200);ok('زر الرجوع بيرجّع للوحة',await m.locator('#v-dreams').isVisible())};
const T2=async()=>{// إعادة رسم وقت الكتابة
const m=await mk('2027-03-10T10:00:00+02:00');await m.click('nav [data-v=wheel]');await m.waitForSelector('#go');const box=await m.locator('#go').boundingBox();await m.locator('.rw textarea').first().fill('مكافأة معدلة');await m.mouse.move(box.x+box.width/2,box.y+box.height/2);await m.mouse.down();await wait(50);await m.mouse.up();await wait(400);ok('تعديل مكافأة وبعدها لف: الضغطة ما تضيعش',await m.locator('.res').count()===1);ok('والتعديل اتحفظ',(await db(m)).rewards[0].t==='مكافأة معدلة')};
const T3=async()=>{// بيانات خبيثة في كل مكان
const X='<img id=xss src=x onerror="window.__x=1">';const m=await mk('2027-03-10T10:00:00+02:00');await m.click('#mute');await m.evaluate(X=>{const d=JSON.parse(localStorage.dreamlist2027);d.set.name=X;for(const x of d.dreams){x.title=X;x.tiny=X;x.steps.forEach(s=>s.t=X);x.chat=[{me:true,t:X},{me:false,t:X}]}d.dreams[1].done=true;d.dreams[2].archived=true;d.rewards.forEach(r=>r.t=X);d.won=[{id:'w0001',t:X,from:X,at:'2027-01-01'}];d.tickets=[{id:'t0001',dream:'x',from:X,rolls:1,got:{id:d.rewards[0].id,t:X,why:X}}];localStorage.dreamlist2027=JSON.stringify(d)},X);await m.reload();
for(const t of['active','done','arch']){await m.click('#tab-'+t);await m.locator('#list [data-a=open]').first().click();await m.click('#b-ed');await m.click('#dx')}await m.click('#sos');await m.click('#dx');await m.click('#gear');await m.click('#dx');await m.click('nav [data-v=ideas]');await m.click('nav [data-v=wheel]');await wait(200);ok('نصوص خبيثة في كل الشاشات: متأمنة',await m.evaluate(()=>!window.__x&&!document.querySelector('#xss')));
const dup=await m.evaluate(()=>{const c={};document.querySelectorAll('[id]').forEach(e=>c[e.id]=(c[e.id]||0)+1);return Object.keys(c).filter(k=>c[k]>1)});ok('مفيش ids مكررة',!dup.length,dup)};
const T4=async()=>{// جهاز فتح الصفحة وما عملش حاجة، وبعدها الأمنيات اتضافت من الموبايل
let l=await open({uid:'v1'});await wait(300);const ctx=l.context();await l.close();const ph=await open({uid:'v1',nols:true});await ph.waitForSelector('#wipe');await ph.click('#wipe');await add(ph,'أمنيتي');await saved(ph);l=await open({ctx,uid:'v1'});await wait(500);const x=await titles(ph);ok('جهاز قديم ما يرجّعش التجريبي للحساب',x.length===1,x);
// كتابة وقت وصول تحديث
await l.click('nav [data-v=wheel]');await l.waitForSelector('.rw textarea');await l.locator('.rw textarea').first().click();await l.keyboard.press('End');await l.keyboard.type(' وكمان');await add(ph,'تحديث من برّه');await wait(400);await l.keyboard.type(' شاي');const v=await l.locator('.rw textarea').first().inputValue();ok('اللي بتكتبه ما يضيعش لما ييجي تحديث',v.endsWith('وكمان شاي'),v);await l.locator('#wh').click();await wait(300);ok('وبيتحفظ بعد الخروج من الخانة',JSON.stringify(store.v1.main).includes('وكمان شاي'))};
const T5=async()=>{// صدق حالة الحفظ
const p1=await open({uid:'w1'}),p2=await open({uid:'w1'});await add(p1,'س');await saved(p1);await wait(300);setDelay=700;await p2.click('#hab-t');await wait(400);await p1.click('#mute');const seenOk=[];for(let i=0;i<10;i++){await wait(60);const s=await p1.locator('#sync').innerText();const m=JSON.parse(store.w1.main.j).set.sound;if(s.includes('محفوظة في حسابك')&&m)seenOk.push(i)}ok('ما يقولش محفوظ قبل ما يتحفظ فعلاً',!seenOk.length,seenOk);setDelay=20};
const T6=async()=>{const c=await b.newContext({reducedMotion:'reduce'});await c.addInitScript(()=>{window.__mute=1});await c.clock.install();const p=await open({ctx:c,uid:'z1'});await c.clock.runFor(11000);await p.click('#new');await p.fill('#f-title','س');await p.click('#f-ok');await p.click('#dx');ok('الحساب ما ردش: تحذير واضح',(await p.locator('#sync').getAttribute('class')).includes('bad'))};
const all={T1,T2,T3,T4,T5,T6};const run=process.argv[4]?[process.argv[4]]:Object.keys(all);for(const k of run)try{await all[k]()}catch(e){ok(k+' وقع',false,e.message.slice(0,300))}
}}
if(part==='gemini'){
const KEY_='AIzaTESTKEY_1234567890abcdef';const c=await b.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',acceptDownloads:true});let st={},log=[];
await c.route('https://generativelanguage.googleapis.com/**',async rt=>{const q=rt.request(),u=q.url(),k=q.headers()['x-goog-api-key'],J=(status,o)=>rt.fulfill({status,headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:JSON.stringify(o)});if(st.off)return rt.abort();log.push({u,k,b:q.postDataJSON()});
 if(k!==KEY_)return J(400,{error:{code:400,message:'API key not valid.',details:[{reason:'API_KEY_INVALID'}]}});
 if(u.includes('models?'))return J(200,{models:['gemini-9.0-pro','gemini-flash-latest','gemini-3.0-flash','gemini-3.0-flash-image','gemini-2.5-flash-lite'].map(n=>({name:'models/'+n,supportedGenerationMethods:['generateContent']}))});
 if(st.limit||u.includes('flash-latest'))return J(429,{error:{code:429,status:'RESOURCE_EXHAUSTED'}});if(st.block)return J(200,{promptFeedback:{blockReason:'SAFETY'}});
 const js=q.postDataJSON().generationConfig;return J(200,{candidates:[{finishReason:'STOP',content:{parts:[{text:'تفكير داخلي',thought:true},{text:js?'{"steps":["خطوة من جيميناي","خطوة تانية"],"tiny":"عادة جيميناي"}':'رد جيميناي <img id=xss src=x>'}]}}]})});
const p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>errs.push(e.message));await p.goto(URL_);
await p.click('#ai-t');await p.click('#ai-set');ok('جيميناي: من المساعد للإعدادات',await p.locator('#g-key').isVisible());await p.fill('#g-key','abc');await p.click('#g-ok');ok('جيميناي: شكل غلط مرفوض من غير اتصال',log.length===0);
await p.fill('#g-key','AIzaWRONGKEY_1234567890abcdef');await p.click('#g-ok');await p.waitForFunction(()=>document.querySelector('#g-msg').textContent.includes('مش سليم'));ok('جيميناي: مفتاح غلط رسالة واضحة وما اتحفظش',await p.evaluate(()=>!localStorage['dreamlist2027-gemini']));
await p.fill('#g-key','  '+KEY_+'\n');if(shots)await p.locator('#g-box').screenshot({path:shots+'/gem.png'});await p.keyboard.press('Enter');await p.waitForSelector('#g-del');ok('جيميناي: اختار موديل شغّال بعد ما الأول اترفض',(await p.locator('#g-box').innerText()).includes('gemini-3.0-flash'));
ok('جيميناي: المفتاح مش في الرابط',log.every(x=>!x.u.includes('AIza')));
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#s-exp')]);ok('جيميناي: المفتاح مش في النسخة الاحتياطية',!fs.readFileSync(await dl.path(),'utf8').includes('AIza'));
await p.click('#dx');await p.reload();await p.click('#ai-t');await p.fill('#aiq','أبدأ منين؟');await p.click('#ai-go');await p.waitForFunction(()=>document.querySelectorAll('.chat li').length===2&&!document.querySelector('#ai-live'));const a=await p.locator('.chat li').last().innerText();ok('جيميناي: رد بعد إعادة الفتح، متأمن ومن غير التفكير',a.includes('رد جيميناي <img')&&!a.includes('تفكير')&&!await p.locator('#xss').count());
await p.fill('#aiq','وبعدين؟');await p.click('#ai-go');await p.waitForFunction(()=>document.querySelectorAll('.chat li').length===4&&!document.querySelector('#ai-live'));const r=log.at(-1).b.contents.map(x=>x.role).join();ok('جيميناي: المحادثة بالترتيب',r==='user,model,user',r);ok('جيميناي: تنبيه الخصوصية صحيح',(await p.locator('#ai').innerText()).includes('Gemini')&&!(await p.locator('#ai').innerText()).includes('Claude'));
await p.click('#ai-st');await p.waitForSelector('#ai-add');ok('جيميناي: خطوات مقترحة',(await p.locator('#ai').innerText()).includes('خطوة من جيميناي'));
for(const[k,w]of[['limit','المجاني خلص'],['block','مش هيقدر'],['off','اتصال']]){st={[k]:1};await p.click('#ai-stuck');await p.waitForFunction(w=>document.querySelector('#ai .err')?.textContent.includes(w),w);ok('جيميناي: خطأ '+k+' واضح والمساعد فاضل',await p.locator('#ai-go').count()===1)}st={};
await p.click('#dx');await p.click('#new');await p.fill('#f-title','حاجة');await p.click('#f-ai');await p.waitForFunction(()=>document.querySelector('#f-tiny').value==='عادة جيميناي');ok('جيميناي: خطة في نموذج الإضافة',true);await p.click('#f-ok');await p.click('#dx');
await p.click('#gear');ok('جيميناي: من غير سكرول عرضي',await p.evaluate(()=>{const d=document.querySelector('#dlg');return d.scrollWidth<=d.clientWidth}));await p.click('#g-del');ok('جيميناي: شيل المفتاح',await p.evaluate(()=>!localStorage['dreamlist2027-gemini'])&&await p.locator('#g-key').isVisible());
}
ok('صفر أخطاء جافاسكريبت',errs.length===0,errs);
console.log(`\n${pass} نجح، ${fail} فشل`);await b.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(2)});
