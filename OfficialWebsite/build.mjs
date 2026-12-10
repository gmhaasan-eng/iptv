import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { bn, en } from "./content.mjs";

const root = new URL("./", import.meta.url);
const out = new URL("dist/", root);
const origin = (process.env.SITE_URL || "https://gmltv.pages.dev").replace(/\/$/, "");
const github = "https://github.com/gmhaasan-eng/iptv";
const browserVersion = "1.3";
const browserTag = "browser-v" + browserVersion;
const browserApk = github + "/releases/download/" + browserTag + "/GMLTV-Browser-" + browserVersion + ".apk";
const browserRelease = github + "/releases/tag/" + browserTag;
const telegram = "https://t.me/LIVEGMLTV";
const email = "gmltvapp@gmail.com";
const release = JSON.parse((await readFile(new URL("release.json", root), "utf8")).replace(/^\uFEFF/, ""));
const catalog = JSON.parse(await readFile(new URL("channel-catalog.json", root), "utf8"));
const slugs = ["","download","features","installation","faq","support","privacy","terms","channels"];
const paths = (lang, index) => "/" + (lang === "bn" ? "bn/" : "") + (slugs[index] ? slugs[index]+"/" : "");
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const button = (url, text, secondary=false) => '<a class="button'+(secondary?" secondary":"")+'" href="'+esc(url)+'">'+esc(text)+'</a>';
const article = ([title,body]) => '<section class="article"><h2>'+esc(title)+'</h2><p>'+esc(body)+'</p></section>';
const icons = ["▣","☷","☆","▷","⌘","▤"];
const screen = (file, caption, width, height, eager=false, format="jpg") =>
 '<figure class="app-shot"><a href="/assets/screens/'+file+'.'+format+'" aria-label="'+esc(caption)+'"><img src="/assets/screens/'+file+'.'+format+'" alt="'+esc(caption)+'" width="'+width+'" height="'+height+'"'+(eager?' fetchpriority="high"':' loading="lazy"')+' decoding="async"></a><figcaption>'+esc(caption)+'</figcaption></figure>';
function browserSection(lang, detailed=false) {
 const bangla=lang==="bn";
 const name="GMLTV Browser "+browserVersion;
 const intro=bangla?"Android TV রিমোট ও Android ফোনের টাচ দিয়ে ওয়েব ব্রাউজ করুন।":"Browse the web with an Android TV remote or the touchscreen on your Android phone.";
 const features=bangla
  ? ["TV রিমোট নেভিগেশন ও অন-স্ক্রিন কার্সর", "YouTube TV ও YouTube Web শর্টকাট", "বুকমার্ক, Reader Mode ও Save as PDF", "ডাউনলোড ম্যানেজার, ডেস্কটপ মোড ও WireGuard VPN প্রোফাইল", "Home-এ লাইভ নোটিশ, Quick links ও ১২ ঘণ্টার ঘড়ি"]
  : ["TV remote navigation and on-screen cursor", "YouTube TV and YouTube Web shortcuts", "Bookmarks, Reader Mode and Save as PDF", "Download manager, desktop mode and WireGuard VPN profiles", "Live Home notices, quick links and a 12-hour clock"];
 const actions=button(browserApk,bangla?"Browser APK ডাউনলোড":"Download Browser APK")
  +button(detailed?browserRelease:paths(lang,1)+"#browser",detailed?(bangla?"GitHub রিলিজ":"GitHub release"):(bangla?"স্ক্রিনশট ও ফিচার":"Screenshots and features"),true);
 return '<section id="browser" class="home-section"><div class="card"><h2>'+name+'</h2><p>'+esc(intro)+'</p><div class="actions">'+actions+'</div></div>'
  +(detailed?'<ul class="browser-features">'+features.map(feature=>'<li>'+esc(feature)+'</li>').join("")+'</ul><div class="browser-gallery">'
   +screen("browser-tv",bangla?"TV ইমুলেটরে Browser Home":"Browser Home on the Android TV emulator",1280,720,false,"png")
   +screen("browser-phone",bangla?"Samsung ফোনে Browser Home":"Browser Home on a Samsung phone",1080,2340,false,"png")
   +'</div>':'')+'</section>';
}
function channelGroups(t, lang) {
 const format=new Intl.NumberFormat(lang==="bn"?"bn-BD":"en");
 return Object.entries(catalog).map(([key,channels],i)=>({key,channels,label:t.catalogLists[i],count:format.format(channels.length)}));
}
function channelDirectory(t, lang, title) {
 const groups=channelGroups(t,lang);
 const format=new Intl.NumberFormat(lang==="bn"?"bn-BD":"en",{useGrouping:false});
 const options=groups.map(({key,label,count})=>'<option value="'+key+'">'+esc(label)+' · '+esc(count)+'</option>').join("");
 const lists=groups.map(({key,label,count,channels})=>'<section class="directory-group" data-channel-group="'+key+'"><h2>'+esc(label)+' <span>'+esc(count)+'</span></h2><ol class="directory-list" role="list">'+channels.map(({name,category},i)=>'<li><span class="channel-number" aria-hidden="true">'+format.format(i+1)+'</span><span data-channel-name>'+esc(name)+'</span>'+(category?'<small>'+esc(category)+'</small>':'')+'</li>').join("")+'</ol></section>').join("");
 return title+'<div class="catalog-controls" hidden><label>'+esc(t.listLabel)+'<select id="channel-group">'+options+'</select></label><label>'+esc(t.searchLabel)+'<input id="channel-search" type="search" placeholder="'+esc(t.searchPlaceholder)+'"></label></div><p id="channel-result" class="catalog-result" role="status"></p><div id="channel-directory" data-result-label="'+esc(t.resultLabel)+'" data-empty="'+esc(t.emptyChannels)+'">'+lists+'</div><script src="/channels.js" defer></script>';
}
function featureGrid(t, number=6) {
 return '<div class="features">'+t.features.slice(0,number).map(([title,body],i)=>'<article class="card"><span class="icon" aria-hidden="true">'+icons[i]+'</span><h3>'+esc(title)+'</h3><p>'+esc(body)+'</p></article>').join("")+'</div>';
}
function content(t, lang, index) {
 const p = i=>paths(lang,i);
 const title = '<header class="page-title"><h1>'+esc(t.nav[index])+'</h1><p>'+esc(t.descriptions[index])+'</p></header>';
 if(index===0){
  const groups=channelGroups(t,lang);
  return '<section class="hero showcase-hero"><div class="hero-text"><p class="platform">Android TV <span></span> Android Mobile</p><h1>'+esc(t.hero)+'</h1><p class="lead">'+esc(t.lead)+'</p><div class="actions">'+button(p(1),t.cta)+button(p(8),t.nav[8],true)+'</div></div><div class="hero-screen">'+screen("tv-home",t.screenLabels[0],1920,1080,true)+'</div></section>'
   +browserSection(lang)
   +'<section class="home-section channel-overview"><div class="section-head"><div><h2>'+esc(t.nav[8])+'</h2><p>'+esc(t.descriptions[8])+'</p></div><a href="'+p(8)+'">'+esc(t.browseChannels)+'</a></div><div class="channel-collections">'+groups.map(({key,label,count,channels})=>'<a class="collection card" href="'+p(8)+'?list='+key+'"><strong>'+esc(label)+'</strong><span class="collection-count">'+esc(count)+'</span><p>'+channels.slice(0,3).map(c=>esc(c.name)).join(' · ')+'</p></a>').join("")+'</div></section>'
   +'<section class="home-section screenshots"><div class="section-head"><div><h2>'+esc(t.screens)+'</h2><p>'+esc(t.screenText)+'</p></div></div><div class="gallery-grid"><div class="gallery-wide">'+screen("phone-landscape",t.screenLabels[1],2340,1080)+screen("tv-filters",t.screenLabels[2],1920,1080)+'</div><div class="gallery-phones">'+screen("phone-portrait",t.screenLabels[3],1080,2340)+screen("phone-guide",t.screenLabels[4],1080,2340)+'</div></div></section>'
   +'<section class="home-section"><div class="section-head"><h2>'+esc(t.featureTitle)+'</h2><a href="'+p(2)+'">'+esc(t.nav[2])+'</a></div>'+featureGrid(t,3)+'<div class="actions">'+button(p(3),t.guide,true)+'</div></section>';
 }
 if(index===1){
  const date=new Intl.DateTimeFormat(lang==="bn"?"bn-BD":"en-GB",{dateStyle:"long",timeZone:"Asia/Dhaka"}).format(new Date(release.date));
  return title+'<section class="release-panel"><div><p class="platform">'+esc(t.latest)+'</p><h2 id="release-version">'+esc(release.tag)+'</h2><p class="release-meta"><time id="release-date" datetime="'+esc(release.date)+'">'+date+'</time><span id="release-size">'+(release.size/1048576).toFixed(1)+' MB</span></p></div><div class="actions"><a class="button" id="release-apk" href="'+esc(release.url)+'">'+esc(t.download)+'</a>'+button(github+"/releases",t.releases,true)+'</div></section>'+browserSection(lang,true)+'<section class="article"><h2>'+esc(t.releaseNotes)+'</h2><pre id="release-notes">'+esc(release.notes?.trim()||"")+'</pre><p><a id="release-page" href="'+esc(release.release)+'">GitHub Release</a></p></section><section class="article"><p>'+esc(t.requirements)+'</p><p>'+esc(t.downloadInfo)+'</p>'+button(p(3),t.guide,true)+'</section><script src="/release.js" defer></script>';
 }
 if(index===2)return title+featureGrid(t)+'<div class="actions below">'+button(p(1),t.cta)+'</div>';
 if(index===3)return title+'<div class="actions">'+button("#iptv-manual",t.manualTitle,true)+'</div><div class="install-grid">'+t.install.map(([name,steps])=>'<section class="card"><h2>'+esc(name)+'</h2><ol>'+steps.map(step=>'<li>'+esc(step)+'</li>').join("")+'</ol></section>').join("")+'</div><p class="note">'+esc(t.installTip)+'</p><div class="actions">'+button(p(1),t.cta)+'</div><section id="iptv-manual" class="home-section"><h2>'+esc(t.manualTitle)+'</h2><div class="install-grid">'+t.manual.map(([name,body])=>'<section class="card"><h3>'+esc(name)+'</h3><p>'+esc(body)+'</p></section>').join("")+'</div></section>';
 if(index===4)return title+'<div class="accordion">'+t.faq.map(([q,a],i)=>'<details'+(i===0?" open":"")+'><summary>'+esc(q)+'</summary><p>'+esc(a)+'</p></details>').join("")+'</div>';
 if(index===5)return title+'<section class="support-grid"><div class="card"><h2>'+esc(t.nav[5])+'</h2><p>'+esc(t.supportLead)+'</p><p class="address">'+email+'</p><div class="actions">'+button("mailto:"+email,t.email)+button(telegram,t.telegram,true)+'</div><p class="note">'+esc(t.supportTip)+'</p></div><figure class="qr card"><a href="'+telegram+'"><img src="/assets/telegram.png" width="240" height="240" alt="'+esc(t.scan)+'"></a><figcaption>'+esc(t.scan)+'</figcaption></figure></section>';
 if(index===8)return channelDirectory(t,lang,title);
 return title+'<p class="muted">'+esc(t.updated)+'</p><div class="prose">'+(index===6?t.privacy:t.terms).map(article).join("")+'</div>';
}
function render(t, lang, index) {
 const p=i=>paths(lang,i), translated=paths(lang==="en"?"bn":"en",index);
 const pageTitle=(index===0?"GMLTV · Android TV & Mobile IPTV Player":t.nav[index]+" · GMLTV");
 const previewImage=lang==="bn" && index===1?"/assets/screens/star-jalsha-download.jpg":"/assets/tv.jpg";
 const nav=[0,8,1,2,3,4,5].map(i=>'<a href="'+p(i)+'"'+(i===index?' aria-current="page"':'')+'>'+esc(t.nav[i])+'</a>').join("");
 const footer=[1,8,3,5,6,7].map(i=>'<a href="'+p(i)+'">'+esc(t.nav[i])+'</a>').join("");
 return '<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#071225"><title>'+esc(pageTitle)+'</title><meta name="description" content="'+esc(t.descriptions[index])+'"><link rel="canonical" href="'+origin+p(index)+'"><link rel="alternate" hreflang="en" href="'+origin+paths("en",index)+'"><link rel="alternate" hreflang="bn" href="'+origin+paths("bn",index)+'"><meta property="og:title" content="'+esc(pageTitle)+'"><meta property="og:description" content="'+esc(t.descriptions[index])+'"><meta property="og:type" content="website"><meta property="og:image" content="'+origin+previewImage+'"><link rel="icon" href="/assets/logo.png"><link rel="stylesheet" href="/style.css"></head><body><a class="skip" href="#main">'+(lang==="bn"?"মূল অংশে যান":"Skip to content")+'</a><header class="site-header"><div class="shell header-inner"><a class="brand" href="'+p(0)+'"><img src="/assets/logo.png" width="38" height="38" alt=""><span>GMLTV</span></a><nav aria-label="'+(lang==="bn"?"প্রধান নেভিগেশন":"Main navigation")+'">'+nav+'</nav><a class="language" href="'+translated+'" lang="'+(lang==="en"?"bn":"en")+'">'+(lang==="en"?"বাংলা":"English")+'</a></div></header><main id="main" class="shell '+(index===0?"home":"inner")+'">'+content(t,lang,index)+'</main><footer class="site-footer"><div class="shell footer-inner"><div><a class="brand" href="'+p(0)+'"><img src="/assets/logo.png" width="32" height="32" alt=""><span>GMLTV</span></a><p>'+esc(t.copyright)+'</p></div><nav aria-label="'+(lang==="bn"?"ফুটার":"Footer")+'">'+footer+'</nav></div></footer></body></html>';
}
await mkdir(out,{recursive:true});
await cp(new URL("static/",root),out,{recursive:true});
for (const [lang,t] of [["en",en],["bn",bn]]) for(let i=0;i<slugs.length;i++){
 const dir=new URL(paths(lang,i).slice(1),out);
 await mkdir(dir,{recursive:true});
 await writeFile(new URL("index.html",dir),render(t,lang,i));
}
await writeFile(new URL("robots.txt",out),"User-agent: *\nAllow: /\nSitemap: "+origin+"/sitemap.xml\n");
await writeFile(new URL("sitemap.xml",out),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+["en","bn"].flatMap(lang=>slugs.map((_,i)=>'<url><loc>'+origin+paths(lang,i)+'</loc></url>')).join("")+'</urlset>');
await writeFile(new URL("404.html",out),'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page unavailable · GMLTV</title><link rel="stylesheet" href="/style.css"><main class="shell inner"><h1>Page unavailable</h1><a class="button" href="/">GMLTV Home</a></main></html>');
console.log("Built "+(slugs.length*2)+" pages for "+origin);

