import assert from "node:assert/strict";
import { access, readFile, stat } from "node:fs/promises";
const dist = new URL("./dist/", import.meta.url);
const pages = ["","download/","features/","installation/","faq/","support/","privacy/","terms/","channels/"];
for (const prefix of ["","bn/"]) for (const route of pages) {
 const page=await readFile(new URL(prefix+route+"index.html",dist),"utf8");
 assert.match(page,/<meta name="viewport"/);
 assert.match(page,/<link rel="canonical"/);
 assert.equal([...page.matchAll(/<h1[ >]/g)].length,1);
 assert.ok(page.includes('lang="'+(prefix?"bn":"en")+'"'));
 assert.match(page,/<link rel="alternate" hreflang="bn"/);
 assert.doesNotMatch(page,/workers\.dev|ADMIN_PASSWORD|CLOUDFLARE_API_TOKEN/);
 for (const [,target] of page.matchAll(/(?:href|src)="(\/(?!\/)[^"]*)"/g)) {
  const path=target.split(/[?#]/,1)[0];
  await access(new URL(path.slice(1)+(path.endsWith("/")?"index.html":""),dist));
 }
}
const download=await readFile(new URL("download/index.html",dist),"utf8");
const release=JSON.parse((await readFile(new URL("./release.json",import.meta.url),"utf8")).replace(/^\uFEFF/,""));
assert.ok(download.includes(release.url));
assert.ok(release.url.startsWith("https://github.com/gmhaasan-eng/iptv/releases/download/")&&release.url.endsWith(".apk"));
assert.match(release.tag,/^v?\d+(\.\d+)+$/);
assert.ok(Number.isFinite(Date.parse(release.date)) && Date.parse(release.date) <= Date.now());
const support=await readFile(new URL("support/index.html",dist),"utf8");
assert.ok(support.includes("mailto:gmltvapp@gmail.com")&&support.includes("https://t.me/LIVEGMLTV"));
assert.ok((await stat(new URL("assets/logo.png",dist))).size<100000);
const catalog=JSON.parse(await readFile(new URL("./channel-catalog.json",import.meta.url),"utf8"));
for(const prefix of ["","bn/"]){
 const home=await readFile(new URL(prefix+"index.html",dist),"utf8");
 assert.equal([...home.matchAll(/<figure class="app-shot">/g)].length,5);
 const directory=await readFile(new URL(prefix+"channels/index.html",dist),"utf8");
 assert.equal([...directory.matchAll(/data-channel-name/g)].length,Object.values(catalog).flat().length);
 assert.doesNotMatch(directory,/<(?:a|video|source)\b[^>]*(?:\.m3u8|\.mpd)/i);
}
console.log("Verified 18 bilingual routes, navigation, screenshots, channel directory, release fallback and support links.");

