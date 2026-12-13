function game(){const parts=["Левая волюта","Эхин","Правая волюта","Абака"];return card('<div class="row"><h2>Собери капитель</h2><span class="tag">'+balance()+' Linea Coins · Демо</span></div><p>Собери ионическую капитель снизу вверх. Начни с эхина, затем добавь левую и правую волюты и верхнюю плиту.</p><div class="actions">'+parts.map((p,i)=>btn("piece",p,state.game.includes(i)?"pill":"pill outline",'data-id="'+i+'" '+(state.game.includes(i)?"disabled":""))).join("")+'</div><p>'+state.game.length+' из 4 деталей</p>'+link("merch","Открыть мерч"),"sage")}
const merchandise=[["Футболка",30,"♢"],["Шопер",20,"▣"],["Брелок",10,"◈"]];
function merch(){return heading("Мерч Linea","Демонстрационный обмен. Физических заказов здесь нет.")+card('<h3>Баланс · '+balance()+' Linea Coins</h3>'+link("planner","Собрать капитель"))+'<div class="grid three">'+merchandise.map(([label,cost,shape],i)=>card('<span class="orb" aria-hidden="true">'+shape+'</span><h3>'+label+'</h3><p>В наличии · демо</p><div class="actions">'+btn("buy","Обменять за "+cost,"pill",'data-id="'+i+'"')+'</div>',"course "+["sage","blue","lilac"][i])).join("")+'</div><section class="section">'+card('<h2>История операций</h2>'+(state.ledger.length?state.ledger.map(l=>'<div class="item">'+esc(l.label)+' <strong>'+(l.amount>0?"+":"")+l.amount+'</strong></div>').join(""):'<p>Операций пока нет.</p>'))+'</section>'}
let forumQuery="", forumSort="new";
function forum(){if(!sub)return heading("Форум","Сообщества вузов. Темы и жалобы в демо сохраняются в твоём профиле.")+'<div class="grid three">'+community.map((n,i)=>card('<h3>'+n+'</h3><p>Обсуждения поступления и студенческой жизни</p><p>'+state.threads.filter(t=>t.group===i).length+' тем</p>'+link("forum/"+i,"Открыть сообщество"))).join("")+'</div>';
const i=Number(sub), title=community[i];if(!title)return heading("Сообщество не найдено");
const thread=state.threads.find(t=>t.id===extra&&t.group===i);
if(thread)return heading(esc(thread.title),esc(title+" · "+thread.category))+card('<p>'+esc(thread.body)+'</p><small>'+esc(thread.author)+' · '+thread.date+'</small><div class="actions">'+btn("report","Пожаловаться","pill outline",'data-id="'+thread.id+'"')+link("forum/"+i,"К обсуждениям")+'</div>')+ '<section class="section">'+card('<h2>Ответы</h2>'+thread.replies.map(r=>'<div class="item"><p><strong>'+esc(r.author)+'</strong><br>'+esc(r.body)+'</p><small>'+r.date+'</small></div>').join("")+'<form id="reply" data-id="'+thread.id+'"><label class="field">Ответ<textarea required name="body" maxlength="1500"></textarea></label><button class="pill">Опубликовать ответ</button></form>')+'</section>';
let list=state.threads.filter(t=>t.group===i&&(!forumQuery||[t.title,t.body,t.category].join(" ").toLowerCase().includes(forumQuery.toLowerCase()))).reverse();
if(forumSort==="popular")list.sort((a,b)=>b.replies.length-a.replies.length);if(forumSort==="activity")list.sort((a,b)=>b.updated-a.updated);
return heading(title,"Обсуждения абитуриентов")+ '<form class="filters" id="forum-search"><input name="query" aria-label="Поиск" placeholder="Найти обсуждение" value="'+esc(forumQuery)+'"><select name="sort" aria-label="Сортировка">'+[["new","По новизне"],["popular","По популярности"],["activity","По активности"]].map(([v,l])=>'<option value="'+v+'" '+(forumSort===v?"selected":"")+'>'+l+'</option>').join("")+'</select><button class="pill outline">Найти</button></form><div class="actions">'+btn("new-thread","Создать тему","pill",'data-id="'+i+'"')+link("moderation","Демо-модерация")+'</div>'+card(list.length?list.map(t=>'<div class="item"><div>'+link("forum/"+i+"/"+t.id,esc(t.title),"textlink")+'<br><small>'+esc(t.category+" · "+t.author+" · "+t.date)+'</small></div><span>'+t.replies.length+' ответов</span></div>').join(""):'<p>Тем пока нет.</p>')}
function moderation(){return heading("Демо-модерация","Локальная очередь жалоб для проверки сценария.")+card(state.reports.length?state.reports.map(r=>{const t=state.threads.find(t=>t.id===r.thread);return '<div class="item"><div><strong>'+esc(t?.title||"Удалённая тема")+'</strong><br>'+esc(r.reason)+'</div>'+btn("resolve-report",r.resolved?"Рассмотрена":"Рассмотреть","pill outline",'data-id="'+r.id+'" '+(r.resolved?"disabled":""))+'</div>'}).join(""):"<p>Жалоб пока нет.</p>")}
function lab(){const model=models.find(m=>m[0]===sub);return heading("3D-лаборатория","Рассматривай формы со всех сторон и меняй освещение.")+(model?card('<div class="row"><h2>'+model[1]+'</h2>'+link("lab","Каталог моделей")+'</div>'+(model[0]==="head"||model[0]==="corinth"?'<p class="notice">Модель готовится. Для этого объекта требуется готовая геометрия.</p>':'<p class="muted">'+(model[2]==="Капители"?"Учебная форма. Точная реконструкция слепка по фото готовится.":"Учебная геометрия")+'</p><canvas class="labcanvas" id="mesh" tabindex="0" aria-label="3D-модель. Перетащи для вращения."></canvas><div class="actions"><label>Ракурс <select id="view">'+options(["Аксонометрия","Спереди","Сверху","Сбоку"],"Аксонометрия")+'</select></label><label>Свет <select id="light">'+options(["Мягкий","Боковой","Контрастный","Академический 45°","Верхний","Контровой"],"Мягкий")+'</select></label><label>Яркость <input id="intensity" type="range" min="20" max="170" value="100"></label><label>Направление <input id="angle" type="range" min="-180" max="180" value="-40"></label><label>Масштаб <input id="zoom" type="range" min="55" max="170" value="100"></label><label><input type="checkbox" id="ortho"> Ортография</label>'+btn("reset-model","Сбросить вид и свет")+'</div>')):'<div class="grid three">'+models.map(m=>card('<p class="eyebrow">'+m[2]+'</p><h3>'+m[1]+'</h3>'+link("lab/"+m[0],m[0]==="head"||m[0]==="corinth"?"Статус модели":"Открыть модель"),"linked")).join("")+'</div>')}
const pages={"":home,universities:catalog,program,exams,news,calendar,planner,courses,course,tutor,works,work,history,progress,lab,forum,merch,moderation};
const privatePages=new Set(["planner","course","progress","moderation"]);
function render(reset=false){[route="",sub="",extra=""]=location.hash.replace(/^#\/?/,"").split("/");
if(githubPages&&(privatePages.has(route)||["tutor","works","work","history"].includes(route))){
  location.replace(hostedLinea+location.hash);
  return;
}
nav.innerHTML=Object.entries(groups).map(([g,items])=>'<small>'+g+'</small>'+items.map(([path,label])=>'<a href="#/'+path+'" '+(path===route?'aria-current="page"':'')+'>'+label+'</a>').join("")).join("");const account=document.querySelector(".account");account.textContent=name?"Личный кабинет":"Войти";if(privatePages.has(route)&&!name){main.innerHTML=heading("Войди, чтобы продолжить","Личный план, работы и уроки сохраняются в профиле.")+btn("login","Войти через ChatGPT","pill")+link("universities","Каталог вузов");requireProfile();return}
main.innerHTML=(pages[route]||(()=>heading("Страница не найдена")+link("","На главную")))();if(reset)window.scrollTo(0,0);if(route==="lab"&&document.querySelector("#mesh"))startMesh(sub)}
function landing(){nav.hidden=true;document.querySelector("[data-act=menu]").setAttribute("aria-expanded","false");render(true)}
window.addEventListener("hashchange",landing);
const uid=()=>crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2);
document.addEventListener("click",e=>{const a=e.target.closest("[data-act]");if(!a)return;const {act,id}=a.dataset;
switch(act){
case "menu":nav.hidden=!nav.hidden;a.setAttribute("aria-expanded",String(!nav.hidden));break;
case "close":dialog.close();break;
case "login":requireProfile();break;
case "logout":if(pending){notify("Дождись сохранения прогресса");break}window.top.location.href="/signout-with-chatgpt?return_to=/";break;
case "select-program":if(requireProfile("#/program/"+id)){state.program=id;if(save())notify("Программа добавлена в учебный план");}else dialog.dataset.program=id;break;
case "timer":{const output=document.querySelector("#timer"),end=Date.now()+21600000;a.disabled=true;const tick=()=>{const s=Math.max(0,Math.ceil((end-Date.now())/1000));output.textContent=[Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(v=>String(v).padStart(2,"0")).join(":");if(s&&output.isConnected)setTimeout(tick,1000)};tick();break}
case "period":offset+=Number(id);render();break;
case "cal-mode":calMode=id;offset=0;render();break;
case "pick-day":selectedDay=id;offset=0;render();break;
case "new-task":taskForm();break;
case "edit-task":taskForm(state.tasks.find(t=>t.id===id));break;
case "delete-task":state.tasks=state.tasks.filter(t=>t.id!==id);if(save()){dialog.close();render()}break;
case "lesson-done":{const [i,j]=id.split(":").map(Number);state.lessons[i]=[...new Set([...(state.lessons[i]||[]),j])];if(save()){location.hash="#/course/"+i+"/"+j;render()}break}
case "example":modal('<h2>Учебный пример исправления</h2><p>В демо доступен чек-лист по дисциплине. Для редактирования копии изображения требуется подключить визуальный ИИ.</p>');break;
case "compare":{const w=state.works.find(w=>w.id===id);modal('<h2>До и после</h2><div class="split">'+preview(w.versions[0].src)+preview(w.versions.at(-1).src)+'</div>');break}
case "delete-work":modal('<h2>Удалить работу?</h2><p>Все её попытки будут удалены из демо-профиля.</p>'+btn("confirm-work","Удалить","pill",'data-id="'+id+'"'));break;
case "confirm-work":state.works=state.works.filter(w=>w.id!==id);state.messages=state.messages.filter(m=>m.work!==id);if(save()){dialog.close();location.hash="#/works"}break;
case "piece":{const i=Number(id);if([1,0,2,3][state.game.length]!==i){notify("Эта деталь устанавливается позже");break}state.game.push(i);if(state.game.length===4&&!state.ledger.some(l=>l.key==="capital"))state.ledger.push({key:"capital",amount:30,label:"Собери капитель"});if(save()){render();if(state.game.length===4)notify("Капитель собрана · +30 монет")}break}
case "buy":{if(!requireProfile("#/merch"))break;const [product,cost]=merchandise[Number(id)];if(balance()<cost){notify("Недостаточно монет");break}modal('<h2>'+product+'</h2><p>Демо-обмен на '+cost+' монет. Остаток '+(balance()-cost)+'.</p>'+btn("confirm-buy","Подтвердить обмен","pill",'data-id="'+id+'"'));dialog.dataset.exchange=uid();break}
case "confirm-buy":{const [label,cost]=merchandise[Number(id)],key=dialog.dataset.exchange;if(balance()>=cost&&key&&!state.ledger.some(l=>l.key===key)){state.ledger.push({key,label,amount:-cost});if(save()){dialog.close();render();notify("Демо-обмен сохранён")}}break}
case "new-thread":if(requireProfile()){modal('<h2>Новая тема</h2><form id="thread" data-id="'+id+'"><label class="field">Заголовок<input name="title" required maxlength="95"></label><label class="field">Категория<select name="category">'+options(categories)+'</select></label><label class="field">Сообщение<textarea name="body" required maxlength="1800"></textarea></label><button class="pill">Опубликовать</button></form>')}break;
case "report":if(requireProfile())modal('<h2>Жалоба на тему</h2><form id="report-form" data-id="'+id+'"><label class="field">Причина<textarea name="reason" required maxlength="400"></textarea></label><button class="pill">Отправить</button></form>');break;
case "resolve-report":state.reports.find(r=>r.id===id).resolved=true;if(save())render();break;
}
});
document.addEventListener("change",e=>{const a=e.target;if(a.id==="city"){city=a.value;render()}if(a.id==="news-topic"){newsTopic=a.value;render()}if(a.id==="exam-program")location.hash="#/exams/"+a.value;if(a.id==="tutor-discipline")location.hash="#/tutor/"+(sub||"general")+"/"+a.value;if(a.dataset.task){state.tasks.find(t=>t.id===a.dataset.task).done=a.checked;if(save())render()}});
async function photo(file){if(!file||!file.type.startsWith("image/")||file.size>18e6)throw Error("Выбери изображение размером до 18 МБ.");const img=new Image(),url=URL.createObjectURL(file);try{img.src=url;await img.decode();const scale=Math.min(1,1150/Math.max(img.width,img.height));const c=document.createElement("canvas");c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));const ctx=c.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.82)}finally{URL.revokeObjectURL(url)}}
const pendingTutorRequests=new Set();

async function requestTutor(payload){
  const response=await fetch("/api/tutor",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify(payload),
    signal:AbortSignal.timeout(45_000)
  });
  const data=await response.json();
  if(!response.ok||typeof data.reply!=="string")throw Error(data.error||"Не удалось получить ответ.");
  return data.reply;
}

async function askTutor(form,payload,onReply){
  const owner=state;
  const requestKey=JSON.stringify([name,form.id,form.dataset.id,form.dataset.version]);
  if(pendingTutorRequests.has(requestKey))return;
  const button=form.querySelector("button"), status=form.querySelector(".tutor-status");
  pendingTutorRequests.add(requestKey);
  button.disabled=true;
  status.hidden=false;
  status.textContent="Gemini готовит ответ…";
  try{
    const reply=await requestTutor(payload);
    if(state!==owner)return;
    status.textContent="";
    onReply(reply);
  }catch(error){
    status.textContent=error.message && !["TypeError","SyntaxError","TimeoutError"].includes(error.name)
      ? error.message : "Не удалось связаться с наставником. Попробуй ещё раз.";
  }finally{
    pendingTutorRequests.delete(requestKey);
    button.disabled=false;
  }
}

document.addEventListener("submit",async e=>{const f=e.target;if(!f.id)return;e.preventDefault();const fd=new FormData(f),v=k=>String(fd.get(k)||"").trim(),id=f.dataset.id;
switch(f.id){
case "task-form":{if(!v("title"))return;const t=state.tasks.find(t=>t.id===id), values={title:v("title"),date:v("date"),subject:v("subject"),note:v("note")};if(t)Object.assign(t,values);else state.tasks.push({id:uid(),...values,done:false});if(save()){selectedDay=values.date;offset=0;dialog.close();render()}break}
case "forum-search":forumQuery=v("query");forumSort=v("sort");render();break;
case "thread":{if(!name||!v("title")||!v("body"))return;const t={id:uid(),group:Number(id),title:v("title"),category:v("category"),body:v("body"),author:name,date:day(new Date()),updated:Date.now(),replies:[]};state.threads.push(t);if(save()){dialog.close();location.hash="#/forum/"+id+"/"+t.id}break}
case "reply":{if(!requireProfile()||!v("body"))return;const t=state.threads.find(t=>t.id===id);t.replies.push({body:v("body"),author:name,date:day(new Date())});t.updated=Date.now();if(save())render();break}
case "report-form":if(!v("reason"))return;state.reports.push({id:uid(),thread:id,reason:v("reason")});if(save()){dialog.close();notify("Жалоба добавлена в очередь демо-модерации")}break;
case "message":{
  const question=v("message"), discipline=disciplines[Number(extra)]||disciplines[0];
  if(!question)break;
  await askTutor(f,{type:"question",question,discipline:discipline[0]},reply=>{
    state.messages.push({text:question,reply});
    if(save()&&f.isConnected)location.hash="#/history";
  });
  break;
}
case "review-work":{
  const w=state.works.find(work=>work.id===id), version=w?.versions[Number(f.dataset.version)];
  if(!version||version.review)break;
  const discipline=disciplines[w.i];
  await askTutor(f,{
    type:"review",
    title:w.title,
    condition:w.condition,
    discipline:discipline[0],
    criteria:discipline[5].join("; "),
    photo:version.src,
    reference:w.reference
  },reply=>{
    if(!state.works.includes(w)||!w.versions.includes(version))return;
    version.review=reply;
    state.messages.push({text:"Разбор: "+w.title,reply,work:w.id,version:Number(f.dataset.version)});
    if(save()&&f.isConnected)render();
  });
  break;
}
case "upload":case "revision":{const owner=name,profile=state,button=f.querySelector('button');button.disabled=true;try{const src=await photo(fd.get("photo")),d=fd.get("reference"),reference=d?.size?await photo(d):"";if(name!==owner||state!==profile)return;if(f.id==="upload"){const w={id:uid(),title:v("title"),condition:v("condition"),i:Number(v("discipline")),program:sub,reference,versions:[{src,date:day(new Date())}]};state.works.push(w);if(save())location.hash="#/work/"+w.id}else{const w=state.works.find(w=>w.id===id);if(!w)return;w.versions.push({src,date:day(new Date())});if(save())location.hash="#/work/"+w.id+"/"+(w.versions.length-1)}}catch(error){notify(error.message||"Файл не удалось открыть")}finally{button.disabled=false}break}
}
});
openProfile();