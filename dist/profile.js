let profileOwner = "", revision = "", pending = "", saving = false, conflict = false;
const guestProfileKey = "linea-profile:";
const statusBox = document.querySelector("#sync-status");
function syncStatus(message, action, label) {
  statusBox.replaceChildren(document.createTextNode(message + " "));
  if (action) {
    const button = document.createElement("button");
    button.className = "pill outline";
    button.textContent = label;
    button.onclick = action;
    statusBox.append(button);
  }
  statusBox.hidden = !message;
}
function readGuestProfile() {
  try { return {...initial(), ...JSON.parse(localStorage.getItem(guestProfileKey) || "{}")}; }
  catch { return initial(); }
}
function save() {
  if (!profileOwner) {
    try {
      localStorage.setItem(guestProfileKey, JSON.stringify(state));
      return true;
    } catch {
      state = readGuestProfile();
      notify("В браузере закончилось место. Уменьши размер файлов.");
      return false;
    }
  }
  pending = JSON.stringify(state);
  void flushProfile();
  return true;
}
async function flushProfile() {
  if (saving || !pending || conflict) return;
  saving = true;
  try {
    while (pending) {
      const body = pending;
      syncStatus("Сохраняем прогресс…");
      const response = await fetch("/api/profile", {method:"PUT", headers:{"Content-Type":"application/json","X-Profile-Owner":profileOwner,"X-Profile-Revision":revision}, body});
      if (response.status === 409 || response.status === 401) {
        conflict = true;
        syncStatus("Профиль изменился. Скачай копию своих изменений перед обновлением страницы.", downloadProgress, "Скачать копию");
        return;
      }
      if (!response.ok) throw new Error(response.status === 413 ? "Профиль слишком большой. Удали лишние файлы." : "Изменения ещё не сохранены.");
      revision = (await response.json()).revision;
      if (pending === body) pending = "";
    }
    syncStatus("");
  } catch (error) {
    syncStatus(error.message === "Failed to fetch" ? "Нет связи. Изменения ещё не сохранены." : error.message, flushProfile, "Повторить");
  } finally { saving = false; }
}
function downloadProgress() {
  const url = URL.createObjectURL(new Blob([pending], {type:"application/json"}));
  const a = document.createElement("a");
  a.href = url; a.download = "linea-progress.json"; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
function requireProfile(next) {
  if (profileOwner) return true;
  const path = "/signin-with-chatgpt?return_to=" + encodeURIComponent("/" + (next || location.hash || "#/planner"));
  modal('<h2>Вход в Linea AI</h2><p>Войди через ChatGPT, чтобы открыть свой прогресс на любом устройстве.</p><a class="pill" target="_top" href="' + esc(path) + '">Войти через ChatGPT</a>');
  return false;
}
function offerImport() {
  const keys = Object.keys(localStorage).filter(key => key.startsWith("linea-profile:") && key.length > 14);
  if (!keys.length) return;
  modal('<h2>Перенести старый прогресс?</h2><p>Выбери свой профиль с этого устройства. Его копия сохранится в твоём аккаунте.</p><select id="legacy-choice">' + keys.map((key,i) => '<option value="'+i+'">'+esc(key.slice(14))+'</option>').join("")+'</select><div class="actions"><button class="pill" id="import-progress">Перенести</button><button class="pill outline" id="skip-import">Начать с пустого профиля</button></div>');
  document.querySelector("#skip-import").onclick = () => dialog.close();
  document.querySelector("#import-progress").onclick = () => {
    try {
      const old = JSON.parse(localStorage.getItem(keys[Number(document.querySelector("#legacy-choice").value)]));
      state = {...initial(), ...old}; dialog.close(); save(); landing();
    } catch { notify("Не удалось прочитать локальный профиль"); }
  };
}
async function openProfile() {
  state = readGuestProfile();
  if (githubPages) {
    document.addEventListener("DOMContentLoaded", () => landing(), {once:true});
    return;
  }
  try {
    const response = await fetch("/api/profile", {cache:"no-store"});
    if (response.status !== 401) {
      if (!response.ok) throw new Error();
      const profile = await response.json();
      profileOwner = profile.owner; name = profile.name; revision = profile.revision; state = {...initial(), ...profile.state};
    }
    syncStatus(""); landing();
    if (profileOwner && !revision) offerImport();
  } catch {
    landing();
    syncStatus("Не удалось загрузить профиль.", () => location.reload(), "Повторить");
  }
}
window.addEventListener("beforeunload", event => { if (pending) { event.preventDefault(); event.returnValue = ""; } });
window.addEventListener("online", flushProfile);
window.addEventListener("pageshow", event => { if (event.persisted && !pending) location.reload(); });
