export async function serveProfile(request, env) {
  const reply = (data, status = 200) => Response.json(data, {status, headers: {"Cache-Control":"private, no-store", "Vary":"Cookie"}});
  const owner = request.headers.get("oai-authenticated-user-id");
  if (!owner) return reply({}, 401);
  const db = env.DB;
  if (!db) return reply({}, 503);
  if (request.method === "GET") {
    const {results} = await db.prepare("SELECT revision, payload FROM profiles JOIN profile_parts USING(owner) WHERE owner=? ORDER BY part").bind(owner).all();
    const decoder = new TextDecoder();
    let json = "";
    for (const row of results) json += decoder.decode(new Uint8Array(row.payload), {stream:true});
    json += decoder.decode();
    return reply({owner, name:request.headers.get("oai-authenticated-user-email")?.split("@")[0] || "Ученик", revision:results[0]?.revision || "", state:json ? JSON.parse(json) : null});
  }
  if (request.method !== "PUT") return reply({}, 405);
  if (request.headers.get("Origin") !== new URL(request.url).origin) return reply({}, 403);
  if (request.headers.get("X-Profile-Owner") !== owner) return reply({}, 409);
  const previous = request.headers.get("X-Profile-Revision");
  if (previous === null) return reply({}, 400);
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length > 12 * 1024 * 1024) return reply({}, 413);
  try {
    const value = JSON.parse(new TextDecoder().decode(bytes));
    if (!value || !Array.isArray(value.tasks) || !Array.isArray(value.works) || typeof value.lessons !== "object") return reply({}, 400);
  } catch { return reply({}, 400); }
  const revision = crypto.randomUUID();
  const statements = [previous
    ? db.prepare("UPDATE profiles SET revision=? WHERE owner=? AND revision=?").bind(revision, owner, previous)
    : db.prepare("INSERT OR IGNORE INTO profiles(owner,revision) VALUES (?,?)").bind(owner, revision)];
  statements.push(db.prepare("DELETE FROM profile_parts WHERE owner=? AND EXISTS(SELECT 1 FROM profiles WHERE owner=? AND revision=?)").bind(owner,owner,revision));
  const size = 262144;
  for (let offset = 0; offset < bytes.length; offset += size) {
    statements.push(db.prepare("INSERT INTO profile_parts(owner,part,payload) SELECT owner,?,? FROM profiles WHERE owner=? AND revision=?").bind(offset / size, bytes.slice(offset, offset+size).buffer, owner, revision));
  }
  const result = await db.batch(statements);
  return result[0].meta.changes ? reply({revision}) : reply({},409);
}
