(()=>{
const box=document.createElement("div");box.className="helper";
box.innerHTML='<section class="helper-panel" hidden aria-label="Ассистент по поступлению"><strong>Поступление</strong><div class="helper-log" aria-live="polite"><p>Спросите про вуз, экзамены, баллы или сроки. Например: «Какие экзамены в КазГАСА?»</p></div><form id="helper-form"><input name="q" maxlength="500" required aria-label="Вопрос" placeholder="Ваш вопрос"><button class="pill">Спросить</button></form></section><button class="helper-toggle pill" aria-expanded="false">Поступление?</button>';
document.body.append(box);
const panel=box.querySelector("section"),toggle=box.querySelector(".helper-toggle"),log=box.querySelector(".helper-log");
toggle.onclick=()=>{panel.hidden=!panel.hidden;toggle.setAttribute("aria-expanded",String(!panel.hidden));toggle.textContent=panel.hidden?"Поступление?":"Свернуть"};
const exams=p=>p[6].length?p[6].map(i=>disciplines[i][0]).join(", "):"требования пока не подтверждены";
const facts=()=>programs.map(p=>p[1]+" ("+p[2]+"), "+p[3]+" "+p[4]+": "+exams(p)+". Источник: "+p[5]).join("\n")+"\nПриём 2027–2028: пороги, проходные баллы на грант, документы и сроки в базе не опубликованы.";
const keys={kazgasa:/казгаса/,"kaz-design":/казгаса/,zhurgenov:/жургенов|казнаи/,enu:/ену|гумил/,satbayev:/сатпаев|satbayev/,alt:/\balt\b|алт/,auezov:/ауэзов|юку/,kazatu:/казатиу|сейфуллин/};
function local(q){const s=q.toLowerCase(),found=programs.filter(p=>keys[p[0]].test(s)),list=found.length?found:programs;
const score=/балл|грант|порог/.test(s),dates=/срок|документ|когда|дата/.test(s);
if(!found.length&&!score&&!dates&&!/экзамен|вуз|специальност|программ|поступ|архитект|дизайн/.test(s))return "Я отвечаю только на вопросы о поступлении.";
let head=score?"Приём 2027–2028: минимальный порог и проходной балл на грант (это разные значения) в базе сайта пока не опубликованы. Проверьте на сайте вуза:":dates?"Подтверждённых сроков и перечня документов на 2027–2028 в базе нет. Уточните в приёмной комиссии:":"По базе сайта:";
return esc(head)+list.map(p=>'<br><br><strong>'+esc(p[1]+" · "+p[3])+'</strong>'+(score||dates?'':'<br>'+esc(exams(p)))+'<br>'+source(p[5])).join("")}
function add(html,cls=""){const p=document.createElement("p");p.className=cls;p.innerHTML=html;log.append(p);log.scrollTop=log.scrollHeight;return p}
box.querySelector("form").addEventListener("submit",async e=>{e.preventDefault();const input=e.target.q,q=input.value.trim();if(!q)return;input.value="";add(esc(q),"me");const out=add("Ищу ответ…");
try{const r=await fetch("/api/tutor",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:"admission",question:q,facts:facts()}),signal:AbortSignal.timeout(45000)}),d=await r.json();if(!d.reply)throw 0;out.textContent=d.reply}catch{out.innerHTML=local(q)}log.scrollTop=log.scrollHeight});
})();
