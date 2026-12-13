const A="Архитектура и история искусства",C="Черчение",D="Рисунок и композиция";
// [раздел, тема, вопрос, варианты, номера верных, объяснение]
const bank=[
[A,"Ордера","Какие ордера относятся к греческим?",["Дорический","Тосканский","Ионический","Коринфский"],[0,2,3],"Греческие ордера: дорический, ионический и коринфский. Тосканский относят к римским."],
[A,"Ордера","Что является главным признаком ионической капители?",["Листья аканта","Волюты","Гладкая круглая подушка без завитков"],[1],"Волюты — боковые завитки. Листья аканта характерны для коринфской капители."],
[A,"Ордера","Какая капитель украшена листьями аканта?",["Дорическая","Тосканская","Коринфская"],[2],"Коринфская капитель самая декоративная: ряды листьев аканта и небольшие волюты."],
[A,"Капитель","Основные части дорической капители:",["Абак и эхин","Фриз и карниз","База и фуст"],[0],"Абак — верхняя квадратная плита, эхин — круглая подушка под ней."],
[A,"Антаблемент","Что входит в антаблемент?",["Архитрав","Фриз","Карниз","Стилобат"],[0,1,2],"Антаблемент: архитрав, фриз и карниз. Стилобат находится под колоннами."],
[C,"Типы линий","Какой линией показывают невидимый контур?",["Сплошной толстой","Штриховой","Штрихпунктирной"],[1],"По ГОСТ 2.303 невидимый контур показывают штриховой линией."],
[C,"Типы линий","Какой линией проводят оси симметрии?",["Штрихпунктирной тонкой","Волнистой","Сплошной толстой"],[0],"Осевые и центровые линии — штрихпунктирные тонкие."],
[C,"Размеры","В каких единицах указывают линейные размеры на машиностроительном чертеже без обозначения единицы?",["Сантиметры","Миллиметры","Метры"],[1],"По ГОСТ 2.307 такие размеры указывают в миллиметрах."],
[C,"Размеры","Какой знак ставят перед размером радиуса?",["⌀","R","□"],[1],"R означает радиус, ⌀ — диаметр, □ — квадрат."],
[C,"Оформление листа","Где располагают основную надпись чертежа?",["В правом нижнем углу","В левом верхнем углу","По центру сверху"],[0],"Основную надпись размещают в правом нижнем углу формата."],
[D,"Перспектива","Где сходятся горизонтальные параллельные линии, уходящие вглубь?",["В точке на линии горизонта","В центре листа всегда","Они не сходятся"],[0],"У горизонтальных параллельных прямых точка схода лежит на горизонте, не обязательно в центре листа."],
[D,"Перспектива","Как меняются дальние объекты в воздушной перспективе?",["Контраст растёт","Контраст и чёткость снижаются","Детали становятся резче"],[1],"Слой воздуха смягчает контраст и детали."],
[D,"Свет и тень","Что такое рефлекс?",["Самое яркое пятно","Отражённый свет в тени","Тень на соседней поверхности"],[1],"Рефлекс — свет, отражённый от окружения в теневую часть. Он темнее освещённой стороны."],
[D,"Геометрические тела","Как выглядит круглое основание цилиндра в перспективе, если смотреть под углом?",["Эллипс","Прямоугольник","Всегда ровный круг"],[0],"Окружность под углом зрения изображается эллипсом."]];
const help={"Ордера":"Различайте по капители: подушка — дорический, завитки — ионический, листья — коринфский.","Капитель":"Капитель венчает колонну: сверху плита, под ней переходный элемент.","Антаблемент":"Снизу вверх: балка (архитрав), лента (фриз), выступ (карниз).","Типы линий":"Видно — толстая, скрыто — штрихи, ось — штрих с точкой.","Размеры":"Миллиметры без подписи, R — радиус, ⌀ — диаметр.","Оформление листа":"Рамка и основная надпись в правом нижнем углу.","Перспектива":"Дальше — меньше и бледнее, параллельные сходятся на горизонте.","Свет и тень":"Свет, полутон, собственная тень, рефлекс, падающая тень.","Геометрические тела":"Сначала оси и габариты, затем эллипсы и рёбра."};
let run=null;
const quizBox=()=>document.querySelector("#quiz");
function subjects(p){return [A,...(p[6].includes(1)?[C]:[]),...(p[6].some(i=>i===0||i===3)?[D]:[])]}
function tests(){const p=current();run=null;setTimeout(fillSubjects);return heading("Тесты","Учебные вопросы для самоподготовки. Это не официальные билеты вузов, преподаватель их ещё не проверял.")+'<div id="quiz">'+card('<label class="field">Программа<select id="q-program">'+programs.map(x=>'<option value="'+x[0]+'"'+(x===p?' selected':'')+'>'+esc(x[1]+" · "+x[3])+'</option>').join("")+'</select></label><label class="field">Дисциплина<select id="q-subject"></select></label><button class="pill" data-q="start">Начать тест</button>')+'</div>'}
function fillSubjects(){const s=document.querySelector("#q-subject");if(s)s.innerHTML=options(subjects(programs.find(p=>p[0]===document.querySelector("#q-program").value)),"")}
function ask(ids){run.ids=ids;quizBox().innerHTML='<p id="q-count" role="status">Отвечено 0 из '+ids.length+'</p>'+ids.map((id,n)=>{const q=bank[id],many=q[4].length>1;return card('<fieldset><legend>'+(n+1)+'. '+q[2]+'</legend>'+(many?'<small>Выберите все верные</small>':'')+q[3].map((o,k)=>'<label class="opt"><input type="'+(many?'checkbox':'radio')+'" name="q'+id+'" value="'+k+'"> '+o+'</label>').join("")+'</fieldset>')}).join("")+'<button class="pill" data-q="check">Проверить</button>';scrollTo(0,0)}
function picked(id){return [...document.querySelectorAll('[name="q'+id+'"]:checked')].map(x=>+x.value)}
function check(){const res=run.ids.map(id=>({id,a:picked(id)}));if(res.some(r=>!r.a.length))return notify("Ответьте на все вопросы");res.forEach(r=>r.ok=String(r.a)===String(bank[r.id][4]));const wrong=res.filter(r=>!r.ok),right=res.length-wrong.length,pct=Math.round(right/res.length*100);run.wrong=wrong.map(r=>r.id);
state.attempts=state.attempts||[];if(run.record){run.record.retry=right+"/"+res.length}else{run.record={date:day(new Date()),program:run.program,subject:run.subject,score:right+"/"+res.length,pct,errors:wrong.length,topics:wrong.map(r=>bank[r.id][1])};state.attempts.push(run.record)}if(name)save();
const show=(q,a)=>a.map(k=>q[3][k]).join(", ");const item=r=>{const q=bank[r.id];return card('<h3>'+(r.ok?'✓ ':'✗ ')+q[2]+'</h3><p>Ваш ответ: '+show(q,r.a)+'</p><p>Правильный: '+show(q,q[4])+'</p><p>'+q[5]+'</p>')};
const topics=[...new Set(wrong.map(r=>bank[r.id][1]))];
quizBox().innerHTML=card('<h2>'+right+' из '+res.length+' · '+pct+'%</h2><p>Правильных: '+right+', ошибок: '+wrong.length+'</p>'+(name?'':'<p class="notice">Войдите в кабинет, чтобы сохранять результаты.</p>')+(wrong.length?'<button class="pill" data-q="retry">Повторить только ошибки</button> ':'')+'<button class="pill outline" data-q="again">Пройти заново</button>')+(topics.length?card('<h2>Что повторить</h2>'+topics.map(t=>'<p><strong>'+t+':</strong> '+help[t]+'</p>').join("")+link("courses","Уроки по темам")+(githubPages?' <a class="pill outline" href="'+hostedLinea+'#/tutor">Спросить наставника</a>':' <button class="pill outline" data-q="ai">Объяснить и дать новые вопросы (ИИ)</button><p id="q-ai" class="tutor-reply" role="status"></p>'))+'<h2>Ошибки</h2>'+wrong.map(item).join(""):'')+(right?'<h2>Верные ответы</h2>'+res.filter(r=>r.ok).map(item).join(""):'');run.topics=topics;scrollTo(0,0)}
async function explain(button){
  const out=document.querySelector("#q-ai");
  button.disabled=true;
  out.textContent="ИИ готовит объяснение…";
  try{
    out.textContent=await requestTutor({
      type:"question",
      discipline:run.subject,
      question:"Я ошибся в темах: "+run.topics.join(", ")+". Объясни их простыми словами и составь 3 новых тренировочных вопроса с ответами в конце."
    });
  }catch(error){
    out.textContent=error.name==="Error"?error.message:"ИИ недоступен. Попробуй ещё раз.";
  }finally{
    button.disabled=false;
  }
}
function start(){const subject=document.querySelector("#q-subject").value;run={program:document.querySelector("#q-program").value,subject};ask(bank.map((q,i)=>q[0]===subject?i:-1).filter(i=>i>=0))}
document.addEventListener("click",e=>{const b=e.target.closest("[data-q]");if(!b)return;const a=b.dataset.q;if(a==="start")start();if(a==="check")check();if(a==="retry")ask(run.wrong);if(a==="again"){run.record=null;ask(bank.map((q,i)=>q[0]===run.subject?i:-1).filter(i=>i>=0))}if(a==="ai")explain(b)});
document.addEventListener("change",e=>{if(e.target.id==="q-program")fillSubjects();const c=document.querySelector("#q-count");if(c&&run?.ids)c.textContent="Отвечено "+run.ids.filter(id=>picked(id).length).length+" из "+run.ids.length});
function testStats(){const list=state.attempts||[],count={};list.forEach(a=>a.topics.forEach(t=>count[t]=(count[t]||0)+1));const top=Object.entries(count).sort((a,b)=>b[1]-a[1]).slice(0,3);return '<section class="section">'+card('<h2>Тесты</h2>'+(list.length?'<p>Средний первый результат: '+Math.round(list.reduce((n,a)=>n+a.pct,0)/list.length)+'%</p>'+(top.length?'<p>Частые ошибки: '+top.map(([t,n])=>esc(t)+" ("+n+")").join(", ")+'</p>':'')+list.slice().reverse().map(a=>'<div class="item"><span>'+esc(a.date)+' · '+esc(a.subject)+'</span><small>'+esc(a.score)+' ('+esc(a.pct)+'%), ошибок: '+esc(a.errors)+(a.retry?', повтор: '+esc(a.retry):'')+'</small></div>').join(""):'<p>Попыток пока нет.</p>')+link("tests","Открыть тесты"))+'</section>'}
pages.tests=tests;const oldProgress=pages.progress;pages.progress=()=>oldProgress()+testStats();
groups["Подготовка"].push(["tests","Тесты"]);
