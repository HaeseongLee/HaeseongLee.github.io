(() => {
"use strict";
const d=window.SITE_DATA,p=d.profile,page=document.body.dataset.page;
const $=id=>document.getElementById(id), esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
let lang="en";
const tr=(ko,en)=>lang==="ko"?ko:en, t=v=>typeof v==="object"&&v!==null?(v[lang]??v.ko??v.en??""):v;
const safe=s=>{s=String(s??"");return /^(https?:\/\/|mailto:|#[\w-]+|[\w-][\w/.#?=&%+-]*$)/i.test(s)&&!s.startsWith("//")?esc(s):"#";};
const a=(h,l,cl="text-link")=>'<a class="'+cl+'" href="'+safe(h)+'">'+esc(l)+'</a>';
// Query strings used for built-in navigation are generated only from known data.
const il=(h,l,cl="text-link")=>'<a class="'+cl+'" href="'+esc(h)+'">'+esc(l)+'</a>';
const ex=(h,l,cl="text-link")=>'<a class="'+cl+'" href="'+safe(h)+'" target="_blank" rel="noopener noreferrer">'+esc(l)+'</a>';
const cvDate=()=>{const [y,m]=d.updated.split("-").map(Number);return lang==="ko"?y+"년 "+m+"월":new Intl.DateTimeFormat("en-US",{month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(Date.UTC(y,m-1,1)));};
const latestAward=()=>[...d.awards].sort((a,b)=>b.year-a.year)[0];
const projectYearSpan=()=>{const all=d.projects.flatMap(x=>String(t(x.period)).match(/\d{4}/g)||[]).map(Number);return (all.length?Math.min(...all):Number(d.updated.slice(0,4)))+"–"+d.updated.slice(0,4);};
let pubFilterState=null;
const paper=id=>d.publications.find(x=>x.id===id), topic=id=>d.topics.find(x=>x.id===id);
const sorted=[...d.publications].sort((a,b)=>b.year-a.year), intl=sorted.filter(x=>x.scope==="international"), domestic=sorted.filter(x=>x.scope==="domestic");
const counts={intl:intl.length,journals:intl.filter(x=>x.kind==="journal").length,conference:intl.filter(x=>x.kind==="conference").length,first:intl.filter(x=>x.role==="first").length,corresponding:intl.filter(x=>x.role==="corresponding").length,domestic:domestic.length};
const roles={first:()=>tr("제1저자","First author"),corresponding:()=>"Co-corresponding Author",coauthor:()=>tr("공동저자","Co-author")};
const kinds={journal:()=>tr("학술지","Journal"),conference:()=>tr("학술대회","Conference"),other:()=>tr("국내 학술 실적","Domestic output")};
const statuses={published:()=>tr("게재","Published"),accepted:()=>"Accepted",listed:()=>tr("CV 기재","CV listed")};
const label=(map,k)=>map[k]?.()||k;
const pURL=x=>x.doi?"https://doi.org/"+x.doi:x.url;
const boldAuthors=x=>esc(x.authors).replace(/Haeseong Lee|H\. Lee|이해성/g,m=>'<strong>'+m+'</strong>');
const section=(title,sub,action="")=>'<div class="section-heading"><div><h2>'+esc(title)+'</h2>'+(sub?'<p>'+esc(sub)+'</p>':"")+'</div>'+action+'</div>';
const roleBadge=x=>'<span class="role-tag role-'+esc(x.role)+'">'+esc(label(roles,x.role))+'</span>';
const awardBadge=x=>x.award?'<span class="award-tag">'+esc(tr("수상 논문","Award-winning paper"))+'</span>':"";
const statBadge=x=>x.status==="accepted"?'<span class="status-tag accepted">'+esc(label(statuses,x.status))+'</span>':x.status==="listed"?'<span class="status-tag listed">'+esc(label(statuses,x.status))+'</span>':"";
function links(x,includeDetails=true){
  return '<div class="paper-links">'+(pURL(x)?ex(pURL(x),x.doi?"DOI":t(x.linkLabel)||tr("논문 기록","Paper record"),"mini-link"):"")+(x.video?ex(x.video,tr("실험 영상","Video"),"mini-link"):"")+(x.code?ex(x.code,"Code","mini-link"):"")+(x.project?ex(x.project,"Research Project","mini-link"):"")+(includeDetails?il("publications.html#"+x.id,"Details","mini-link"):"")+'</div>';
}
function renderHeader(){
  document.documentElement.lang=lang;
  $("header").innerHTML='<div class="header"><div class="wrap header-row"><a href="index.html" class="wordmark"><span>Haeseong Lee<small>Robotics Research</small></span></a><button id="mobile-menu" class="mobile-menu" type="button" aria-expanded="false" aria-controls="nav" aria-label="'+esc(tr("메뉴 열기","Open menu"))+'"><span></span><span></span><span></span></button><nav id="nav" aria-label="'+esc(tr("메인 메뉴","Main navigation"))+'">'+d.nav.map(n=>'<a href="'+esc(n.page)+'.html"'+((n.page===page||(page==="project-detail"&&n.page==="projects"))?' aria-current="page" class="active"':'')+'>'+esc(t(n.label))+'</a>').join("")+'</nav></div></div>';
  $("mobile-menu").addEventListener("click",()=>{const b=$("mobile-menu"),open=b.getAttribute("aria-expanded")==="true";b.setAttribute("aria-expanded",String(!open));$("nav").classList.toggle("open",!open)});
  $("footer").innerHTML='<div class="wrap footer-row"><div><strong>Haeseong Lee, Ph.D. <span>이해성</span></strong><p>'+esc(t(p.affiliation))+'</p></div><div class="footer-links">'+a("mailto:"+p.email,p.email)+ex(p.orcid,"ORCID")+ex(p.scopus,"Scopus")+il("cv.html","Full CV")+'</div><small>© '+new Date().getFullYear()+' Haeseong Lee<br>'+esc(tr("CV 기준: ","CV snapshot: ")+cvDate())+'</small></div>';
}
function pageIntro(title,description,action=""){return '<section class="page-intro"><div class="wrap"><div class="page-intro-inner"><div><h1>'+esc(title)+'</h1><p>'+esc(description)+'</p></div>'+action+'</div></div></section>';}
function profileButtons(){
  return '<div class="profile-links">'+a("mailto:"+p.email,p.email,"button outline")+ex(p.orcid,"ORCID","button outline")+ex(p.scopus,"Scopus","button outline")+((page==="about"||page==="cv")?"":p.cvPdf?ex(p.cvPdf,"CV PDF","button primary"):il("cv.html","Full CV","button primary"))+'</div>';
}
function careerDetail(e){
 const detail=String(t(e.detail)||"");
 if(e.labName&&e.labUrl&&detail.includes(e.labName)){const [before,after]=detail.split(e.labName);return esc(before)+ex(e.labUrl,e.homeLabName||e.labName,"lab-link")+esc(after||"");}
 return esc(detail);
}
function thesisMarkup(e){
 return '<div class="thesis thesis-compact"><span>Dissertation</span><a class="text-link" href="'+safe(e.url)+'" target="_blank" rel="noopener noreferrer">'+esc(e.thesis)+'</a></div>';
}
function career(){
  const ct=t;
  const degreeLabel=v=>String(ct(v)).replace(/^(B\.S\.|Ph\.D\.) in .+$/,"$1");
    const teaching=d.activities.filter(x=>x.showHome).map(x=>({period:x.period,position:x.homeRole,institution:x.homeInstitution,homeAffiliation:x.homeCourse,type:"teaching"}));
    const latestDate=e=>{
      const s=String(ct(e.period));if(/present|현재/i.test(s))return Infinity;
      const dates=[...s.matchAll(/(\d{4})\.?\s*(\d{1,2})?\.?/g)],last=dates.at(-1);
      return last?Number(last[1])*100+Number(last[2]||12):0;
    };
    const periodMarkup=e=>{const parts=String(ct(e.period)).split(" - ");return parts.length===2?'<span class="date-start">'+esc(parts[0])+'</span> <span class="date-end">- '+esc(parts[1])+'</span>':esc(parts[0]);};
    const rows=[...p.career,...teaching].sort((a,b)=>latestDate(b)-latestDate(a));
    return '<div class="career-list appointment-timeline">'+rows.map(e=>'<article class="career-entry"><time>'+periodMarkup(e)+'</time><div class="career-entry-main"><h3>'+esc(ct(e.homeInstitution||e.institution))+'</h3><p class="career-role">'+esc(degreeLabel(e.position))+'</p>'+(e.homeAffiliation?'<p class="career-affiliation">'+esc(ct(e.homeAffiliation))+'</p>':"")+(e.detail?'<p class="detail">'+careerDetail(e)+'</p>':"")+(e.thesis?thesisMarkup(e):"")+'</div></article>').join("")+'</div>';

}
function metrics(){
 const data=[
 {num:counts.intl,label:"International Papers",detail:tr("학술지 "+counts.journals+" · 학회 "+counts.conference,counts.journals+" journals · "+counts.conference+" conf."),href:"publications.html?scope=international"},
 {num:counts.first,label:"First Author",detail:tr("국제 논문 기준","International papers"),href:"publications.html?scope=international&role=first"},
 {num:counts.corresponding,label:"Co-corresponding",detail:tr("국제 논문 기준","International papers"),href:"publications.html?scope=international&role=corresponding"},
 {num:d.projects.length,label:"R&D Projects",detail:tr("정부·산학 연구","Government & industry"),href:"projects.html"},
 {num:d.awards.length,label:"Academic Awards",detail:tr("최우수 논문상 등","Best paper recognition"),href:"publications.html#awards"},
 {num:d.patents.length,label:"Registered Patent",detail:tr("대한민국","Republic of Korea"),href:"publications.html#patents"}
 ];
 return '<div class="metrics-grid">'+data.map(m=>'<a class="metric" href="'+esc(m.href)+'"><strong>'+esc(m.num)+'</strong><span>'+esc(m.label)+'</span><small>'+esc(m.detail)+'</small></a>').join("")+'</div>';
}
function feature(x){
  return '<article class="feature-card"><div class="feature-meta"><span class="venue">'+esc(x.abbr)+'</span><span class="meta-year">'+x.year+'</span>'+roleBadge(x)+statBadge(x)+awardBadge(x)+'</div><h3><a href="publications.html#'+esc(x.id)+'">'+esc(x.title)+'</a></h3><p class="feature-venue">'+esc(x.venue)+'</p>'+(x.summary?'<p class="feature-summary">'+esc(t(x.summary))+'</p>':"")+(x.award?'<p class="feature-award">'+esc(x.award)+'</p>':"")+'<div class="feature-actions">'+links(x)+'</div></article>';
}
function projectRow(x){return '<article class="project-row"><div class="project-period">'+esc(t(x.period))+'</div><div><h3>'+il("project-detail.html?id="+encodeURIComponent(x.id),t(x.title))+'</h3><p>'+esc(t(x.organization))+(x.status==="ongoing"?'<span class="ongoing-tag">'+esc(tr("수행 중","Ongoing"))+'</span>':"")+'</p></div></article>';}
function awardRow(x){return '<article class="award-row"><time>'+x.year+'</time><div><h3>'+esc(x.title)+'</h3><p>'+esc(x.event)+'</p>'+(x.paperId?il("publications.html#"+x.paperId,tr("관련 논문","Related paper")):"")+'</div></article>'}
function patentRow(x){return '<article class="patent-row"><span class="patent-badge">'+esc(t(x.status))+'</span><div><h3>'+esc(t(x.title))+'</h3><p>'+esc(tr("특허번호","Patent No."))+' '+esc(x.number)+'</p><small>'+esc(x.date)+' · '+esc(t(x.country))+'</small></div></article>'}
function credo(full=false){
  const quote=p.credo?.ko;if(!quote)return "";
  const comma=quote.indexOf(",");
  const statement=comma>0&&quote.slice(comma+1).trim()?'<span class="credo-line credo-first">'+esc(quote.slice(0,comma+1))+'</span> <span class="credo-line">'+esc(quote.slice(comma+1).trim())+'</span>':esc(quote);
  return '<div class="credo'+(full?' credo-full':'')+'" lang="ko"><p>'+statement+'</p></div>';
}
function home(){
  $("main").innerHTML='<section class="profile-section"><div class="wrap profile-grid"><div class="profile-copy"><div class="profile-identity">'+(p.portrait?'<img class="portrait" src="'+safe(p.portrait)+'" alt="Haeseong Lee">':"")+'<div class="identity-text"><div class="name-line"><h1>'+esc(p.name)+'</h1><span>'+esc(p.nameKo)+'</span></div><p class="profile-position">'+esc(t(p.role))+'</p><p class="profile-affiliation">'+esc(t(p.affiliation))+'</p></div></div><p class="intro-copy">'+esc(t(p.bio))+'</p>'+credo(false)+'<div class="research-inline">'+d.topics.slice(0,3).map(x=>il("research.html#"+x.id,x.subtitle,"keyword")).join("")+'</div></div><aside class="career-panel" aria-label="Appointments and education">'+career()+profileButtons()+'</aside></div></section><section class="snapshot"><div class="wrap"><div class="snapshot-heading"><h2>'+esc("Research Highlights")+'</h2><p>'+esc(tr(cvDate()+" CV 기준","As of "+cvDate()))+'</p></div>'+metrics()+'<p class="metric-note">'+esc(tr("CV 수록 국제 논문 기준(게재 확정 포함), 심사 중 논문 제외. 국내 논문 "+counts.domestic+"편은 별도 집계.","International count includes CV-listed and accepted papers, excludes manuscripts under revision. "+counts.domestic+" domestic papers counted separately."))+'</p></div></section><section class="content-section selected"><div class="wrap">'+section("Selected Publications",tr("제1저자 및 공동교신저자 논문과 수상 실적을 중심으로 선정","Representative first- and co-corresponding-author papers, including award-winning work"),il("publications.html",tr("전체 논문 "+d.publications.length+"편","All "+d.publications.length+" papers"),"button outline"))+'<div class="feature-grid">'+d.featured.map(paper).filter(Boolean).map(feature).join("")+'</div></div></section><section class="content-section record-section"><div class="wrap record-grid"><div class="record-projects">'+section("Selected R&D Projects","",il("projects.html",tr("전체 "+d.projects.length+"건","All "+d.projects.length+" projects")))+'<div class="project-list">'+d.featuredProjects.map(id=>d.projects.find(x=>x.id===id)).filter(Boolean).map(projectRow).join("")+'</div></div><div class="record-awards">'+section("Honors & Patent","",il("publications.html#awards","View awards"))+'<div>'+d.awards.map(awardRow).join("")+d.patents.map(patentRow).join("")+'</div></div></div></section>';
}
function pubCard(x){
  return '<article class="publication" id="'+esc(x.id)+'"><div class="pub-venue"><strong>'+esc(x.abbr)+'</strong><span>'+esc(label(kinds,x.kind))+'</span></div><div class="pub-content"><div class="pub-tags">'+roleBadge(x)+statBadge(x)+awardBadge(x)+(x.yearNote?'<span class="year-note">'+esc(t(x.yearNote))+'</span>':"")+'</div><h3>'+esc(x.title)+'</h3><p class="pub-authors">'+boldAuthors(x)+'</p><p class="pub-citation">'+esc(x.venue)+' · '+x.year+'</p>'+(x.summary?'<details><summary>'+esc("Research Summary")+'</summary><p>'+esc(t(x.summary))+'</p></details>':"")+(x.award?'<p class="pub-award">'+esc(x.award)+'</p>':"")+'<div class="pub-actions">'+links(x,false)+'<button class="mini-link copy-btn" data-cite="'+esc(x.id)+'" type="button">'+esc(tr("인용정보 복사","Copy citation"))+'</button></div></div></article>';
}
const publicationGroups=[["ij","International Journals","international","journal"],["dj","Domestic Journals (in Korean)","domestic","journal"],["ic","International Conferences","international","conference"],["dc","Domestic Conferences (in Korean)","domestic","conference"]];
function publications(){
  const params=new URLSearchParams(location.search);
  const groups=publicationGroups;
  const years=[...new Set(sorted.map(x=>x.year))].sort((a,b)=>b-a);
  const statFilters=[
    {id:"international",num:counts.intl,title:"International",scope:"international",role:"",detail:counts.journals+" journals · "+counts.conference+" conferences"},
    {id:"first",num:counts.first,title:"International first author",scope:"international",role:"first"},
    {id:"corresponding",num:counts.corresponding,title:"International co-corresponding",scope:"international",role:"corresponding"},
    {id:"domestic",num:counts.domestic,title:"Domestic",scope:"domestic",role:""}
  ];
  const statButton=m=>'<button type="button" data-stat="'+m.id+'" aria-label="'+esc(m.title+" ("+m.num+")")+'"><strong>'+m.num+'</strong><span class="pub-stat-label">'+esc(m.title)+(m.detail?'<small>'+esc(m.detail)+'</small>':"")+'</span></button>';
  const categoryShort={ij:"International Journals",dj:"Domestic Journals",ic:"International Conferences",dc:"Domestic Conferences"};
  const categoryButton=(id,title,count,full=title)=>'<button type="button" data-group="'+id+'" aria-label="'+esc(full+" ("+count+")")+'"><span>'+esc(title)+'</span><small>'+count+'</small></button>';
  $("main").innerHTML=pageIntro("Publications",tr("국제 학술지·학술대회 및 국내 학술 실적","International journals, conferences, and domestic academic publications"))+'<div class="wrap page-content"><section class="research-awards" id="awards">'+section("Awards","Recognition for research contributions")+'<div class="research-award-grid">'+d.awards.map(x=>'<article class="research-award'+(x.title==="Best Paper Award"?" award-featured":" award-runner-up")+'"><span class="award-year">'+x.year+'</span><h3>'+esc(x.title)+'</h3><p>'+esc(x.event)+'</p>'+(x.paperId?il("#"+x.paperId,"Award-winning paper","button outline small"):"")+'</article>').join("")+'</div></section><div class="pub-toolbar pub-console"><div class="pub-overview" role="group" aria-label="Publication highlights and filters">'+statFilters.map(statButton).join("")+'</div><div class="publication-categories" role="group" aria-label="Publication categories">'+categoryButton("all","All categories",sorted.length+d.patents.length)+groups.map(g=>categoryButton(g[0],categoryShort[g[0]],sorted.filter(x=>x.scope===g[2]&&x.kind===g[3]).length,g[1])).join("")+categoryButton("patent","Patent",d.patents.length)+'</div><div class="filter-row"><div class="search-wrap"><label class="sr-only" for="pub-search">'+esc(tr("논문 검색","Search papers"))+'</label><span class="search-icon" aria-hidden="true"></span><input type="search" id="pub-search" placeholder="'+esc(tr("논문 제목, 저자, 학술지 검색","Search title, author, venue"))+'"></div><label class="sr-only" for="yr">'+esc(tr("연도","Year"))+'</label><select id="yr"><option value="">'+esc(tr("전체 연도","All years"))+'</option>'+years.map(y=>'<option>'+y+'</option>').join("")+'</select><label class="sr-only" for="role">'+esc(tr("저자 역할","Author role"))+'</label><select id="role"><option value="">'+esc(tr("저자 역할 전체","All roles"))+'</option>'+Object.keys(roles).map(k=>'<option value="'+k+'">'+label(roles,k)+'</option>').join("")+'</select><label class="sr-only" for="kind">'+esc(tr("논문 유형","Publication type"))+'</label><select id="kind"><option value="">'+esc(tr("전체 유형","All types"))+'</option>'+Object.keys(kinds).map(k=>'<option value="'+k+'">'+label(kinds,k)+'</option>').join("")+'</select></div></div><div class="result-bar"><div id="result-count" aria-live="polite"></div><div><button id="clear" class="text-button" type="button">'+esc(tr("초기화","Clear filters"))+'</button><button id="export" class="button outline small" type="button">BibTeX</button></div></div><div id="pub-list"></div><p class="record-note">'+esc(tr("CV("+d.updated+")와 확인 가능한 출판 기록을 바탕으로 정리했습니다. CV에 게재 상태가 명시되지 않은 논문은 ‘CV 기재’로 표시하며, 일부 저자 정보는 원문 확인 전까지 약식으로 표기됩니다. 심사 중 논문은 제외했습니다.","Compiled from the "+cvDate()+" CV and available publication records. Papers without explicit status are marked ‘CV listed’; some author lists are abbreviated pending verification. Manuscripts under revision are excluded."))+'</p></div>';
  let selectedGroup=pubFilterState?.selectedGroup||(location.hash==="#patents"?"patent":"all");let scope=pubFilterState?.scope||(['international','domestic'].includes(params.get('scope'))?params.get('scope'):'all'), visible=[];
  if(Object.keys(roles).includes(params.get("role")))$("role").value=params.get("role");
  if(years.includes(Number(params.get("year"))))$("yr").value=params.get("year");
  if(pubFilterState){$("role").value=pubFilterState.role;$("yr").value=pubFilterState.year;$("kind").value=pubFilterState.kind;$("pub-search").value=pubFilterState.q;}
  function draw(){
    const q=$("pub-search").value.trim().toLowerCase(),year=$("yr").value,role=$("role").value,kind=$("kind").value;
    pubFilterState={scope,selectedGroup,role,year,kind,q:$("pub-search").value};
    visible=sorted.filter(x=>(selectedGroup==="all"||groups.some(g=>g[0]===selectedGroup&&g[2]===x.scope&&g[3]===x.kind))&&(scope==="all"||scope===x.scope)&&(!q||[x.title,x.authors,x.venue,x.abbr,...x.topics.map(k=>t(topic(k)?.title))].join(" ").toLowerCase().includes(q))&&(!year||String(x.year)===year)&&(!role||x.role===role)&&(!kind||x.kind===kind));
    document.querySelectorAll("[data-stat]").forEach(b=>{const m=statFilters.find(f=>f.id===b.dataset.stat),active=selectedGroup==="all"&&scope===m.scope&&role===m.role;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active));});
    $("result-count").textContent=tr(visible.length+"편 표시",visible.length+" "+(visible.length===1?"paper":"papers")+" shown");
    $("export").disabled=visible.length===0;
    document.querySelectorAll("[data-group]").forEach(b=>{const active=b.dataset.group===selectedGroup&&(selectedGroup!=="all"||scope==="all");b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active))});
    const showPatent=(selectedGroup==="all"||selectedGroup==="patent")&&scope==="all"&&!year&&!role&&!kind&&!q;
    $("result-count").textContent=visible.length+" papers"+(showPatent?" · "+d.patents.length+" patent":"")+" shown";
    const sections=groups.map(g=>{const list=visible.filter(x=>x.scope===g[2]&&x.kind===g[3]);return list.length?'<section class="pub-group" id="'+g[0]+'"><div class="pub-group-title"><h2>'+esc(g[1])+'</h2><span>'+list.length+'</span></div>'+years.filter(y=>list.some(x=>x.year===y)).map(y=>'<div class="pub-year"><h3>'+y+'</h3><div>'+list.filter(x=>x.year===y).map(pubCard).join("")+'</div></div>').join("")+'</section>':""}).join("");
    $("pub-list").innerHTML=sections+(showPatent?'<section class="pub-group patent-group" id="patents"><div class="pub-group-title"><h2>Patent</h2><span>'+d.patents.length+'</span></div><div class="detail-card">'+d.patents.map(patentRow).join("")+'</div></section>':"")||'<div class="empty"><h2>No Matching Records</h2><p>Adjust or clear the filters.</p></div>';

  }
  document.querySelectorAll("[data-group]").forEach(b=>b.addEventListener("click",()=>{selectedGroup=b.dataset.group;scope="all";["yr","kind","role","pub-search"].forEach(id=>$(id).value="");draw()}));document.querySelectorAll("[data-stat]").forEach(b=>b.addEventListener("click",()=>{const m=statFilters.find(f=>f.id===b.dataset.stat),active=b.getAttribute("aria-pressed")==="true";selectedGroup="all";scope=active?"all":m.scope;["yr","kind","role","pub-search"].forEach(id=>$(id).value="");if(!active)$("role").value=m.role;draw()}));["yr","kind","role"].forEach(id=>$(id).addEventListener("change",draw));$("pub-search").addEventListener("input",draw);
  $("clear").addEventListener("click",()=>{scope="all";selectedGroup="all";["yr","kind","role","pub-search"].forEach(id=>$(id).value="");draw()});
  document.querySelectorAll('#awards a[href^="#"]').forEach(a=>a.addEventListener("click",()=>{if(!$(a.hash.slice(1)))$("clear").click()}));
  $("export").addEventListener("click",()=>{const txt=visible.map(x=>{const venue=x.kind==="conference"?"booktitle":"journal";let author=x.authors.replace(/ et al\.$/," and others").replace(/ 외$/," and others").split(", ").join(" and ");return "@"+(x.kind==="conference"?"inproceedings":x.kind==="journal"?"article":"misc")+"{lee"+x.year+x.id.replace(/-/g,"")+",\n  title = {"+x.title+"},\n  author = {"+author+"},\n  "+venue+" = {"+x.venue+"},\n  year = {"+(x.id==="walking"?2024:x.year)+"}"+(x.doi?",\n  doi = {"+x.doi+"}":"")+(pURL(x)?",\n  url = {"+pURL(x)+"}":"")+(x.status!=="published"?",\n  note = {"+(x.status==="accepted"?"Accepted; forthcoming":"CV-listed; publication status not specified")+"}":"")+"\n}"}).join("\n\n");const link=document.createElement("a"),u=URL.createObjectURL(new Blob([txt],{type:"text/plain;charset=utf-8"}));link.href=u;link.download="haeseong-lee-publications.bib";document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(u),700)});
  draw();
}
function research(){
  function visuals(x){
    const figures=(d.researchFigures||[]).filter(f=>f.topicId===x.id).map(f=>'<figure class="research-figure"><a href="'+safe(f.image)+'" target="_blank" rel="noopener"><img src="'+safe(f.image)+'" alt="'+esc(f.title)+'" loading="lazy"></a><figcaption><h3>'+esc(f.title)+'</h3><p>'+esc(f.caption)+'</p>'+ex(f.sourceUrl,"Original project page")+' · '+il("publications.html#"+f.paperId,"Related paper")+'</figcaption></figure>');
    const videos=mediaItems().filter(m=>m.category==="video"&&paper(m.paperId)?.topics.includes(x.id)).map(mediaCard);
    return figures.join("")+(videos.length?'<div class="research-video-grid media-grid">'+videos.join("")+'</div>':"");
  }
  $("main").innerHTML=pageIntro("Research","Understanding physical contact and integrating control and learning for reliable real-world manipulation")+'<div class="wrap page-content"><div class="research-layout"><aside class="research-sidebar"><h2>Research Topics</h2>'+d.topics.map(x=>a("#"+x.id,x.subtitle)).join("")+'</aside><div>'+d.topics.map(x=>'<section class="research-topic" id="'+esc(x.id)+'"><h2>'+esc(x.subtitle)+'</h2><p class="topic-intro">'+esc(t(x.intro))+'</p><div class="research-inline">'+x.keywords.map(k=>'<span class="keyword">'+esc(k)+'</span>').join("")+'</div>'+visuals(x)+'<h3 class="related-heading">Related Publications</h3><div class="related-list">'+sorted.filter(y=>y.topics.includes(x.id)).map(y=>'<a href="publications.html#'+esc(y.id)+'"><span>'+esc(y.abbr)+' · '+y.year+'</span><span class="related-paper-title">'+esc(y.title)+'</span><span>'+esc(label(roles,y.role))+'</span></a>').join("")+'</div></section>').join("")+'</div></div></div>';
  initVideos($("main"));
}
const projectStatuses={ongoing:"Ongoing",completed:"Completed",planned:"Planned"};
const projectTypes={industry:"Industry collaboration",consortium:"Research consortium",government:"Government-funded research"};
const collaboration=x=>["industry","consortium"].includes(x.category);
function projectMedia(x){
 const m=x.media;if(!m||!["image","video"].includes(m.type)||!m.url||(!m.image&&m.type==="image"))return "";
 const video=m.type==="video";
 const picture=m.image?'<img src="'+safe(m.image)+'" alt="'+esc(m.title)+'" loading="lazy" decoding="async">':"";
 return '<figure class="project-media"><a class="project-media-visual'+(video?' project-video':'')+'" href="'+safe(video?m.url:m.image||m.url)+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc(video?"Watch "+m.title:m.title)+'">'+picture+(video?'<span class="play-circle" aria-hidden="true"><span></span></span><span class="media-video-label">Watch video</span>':"")+'</a><figcaption><span class="project-media-title">'+esc(m.title)+'</span><span>'+esc(m.note)+'</span>'+ex(m.sourceUrl||m.url,m.source,"project-media-credit")+'</figcaption></figure>';
}
function initProjectMedia(root){
 root.querySelectorAll(".partner-logo img").forEach(img=>{const fallback=()=>{img.parentElement.hidden=true};img.addEventListener("error",fallback);if(img.complete&&!img.naturalWidth)fallback()});
 root.querySelectorAll(".project-media img").forEach(img=>{const fallback=()=>{img.hidden=true;img.parentElement.classList.add("missing-preview")};img.addEventListener("error",fallback);if(img.complete&&!img.naturalWidth)fallback()});
}
function partnerLogo(x){
 const b=x.partner;if(!b)return "";
 return '<span class="partner-logo'+(b.icon?' partner-icon':'')+'" title="'+esc(b.name)+'"><img src="'+safe(b.logo)+'" alt="'+esc(b.name)+' logo" loading="lazy" decoding="async"></span>';
}
function partnerOrganization(x){
 return '<div class="project-organization">'+partnerLogo(x)+'<p class="project-org">'+esc(t(x.organization))+'</p></div>';
}
function relatedProjectLinks(x){
 const links=[...(x.sourceUrl?[{title:x.sourceLabel||"Public source",url:x.sourceUrl}]:[]),...(x.relatedLinks||[])];
 return links.length?'<div class="project-source-links">'+links.map(l=>ex(l.url,l.title,"source-chip")).join("")+'</div>':"";
}
function projectCard(x){return '<article class="project-card '+(collaboration(x)?"collaboration-card":"")+'"><div class="project-card-copy"><div class="project-card-top"><span class="project-type">'+esc(projectTypes[x.category]||"Research project")+'</span><span class="project-status '+esc(x.status)+'">'+esc(projectStatuses[x.status]||x.status)+'</span></div>'+partnerOrganization(x)+'<h3>'+esc(t(x.title))+'</h3><p class="project-description">'+esc(t(x.description)||"")+'</p>'+relatedProjectLinks(x)+'<div class="project-card-bottom"><time>'+esc(t(x.period))+'</time>'+il("project-detail.html?id="+encodeURIComponent(x.id),"Details","button outline small")+'</div></div>'+projectMedia(x)+'</article>';}
function projectDetail(){
  const id=new URLSearchParams(location.search).get("id"),x=d.projects.find(y=>y.id===id);
  if(!x){$("main").innerHTML=pageIntro("Project not found","Select a project from the research portfolio.")+'<div class="wrap page-content">'+il("projects.html","Back to Projects")+'</div>';return;}
  $("main").innerHTML=pageIntro(t(x.title),t(x.organization))+'<div class="wrap page-content project-detail-page">'+il("projects.html","All Research Projects","button outline small")+'<div class="project-detail-grid"><aside class="detail-card project-facts"><h2>Project Record</h2><dl><dt>Organization</dt><dd>'+esc(t(x.organization))+'</dd><dt>Participation period</dt><dd>'+esc(t(x.period))+'</dd><dt>Status</dt><dd>'+esc(projectStatuses[x.status]||x.status)+'</dd><dt>Research type</dt><dd>'+esc(projectTypes[x.category]||"Research project")+'</dd></dl></aside><div><section class="detail-card project-evidence"><h2>Research Scope</h2><p>'+esc(t(x.description)||t(x.title))+'</p><h3>Original project title (CV)</h3><p lang="ko">'+esc(x.title?.ko||t(x.title))+'</p>'+(x.publicScope?'<h3>Publicly documented scope</h3><p>'+esc(t(x.publicScope))+'</p>':"")+'</section><section class="detail-card project-evidence"><h2>Evidence & Sources</h2><p>Haeseong Lee, Academic CV · '+esc(cvDate())+' (project title, organization and participation period).</p>'+(x.sourceUrl?'<p>'+ex(x.sourceUrl,x.sourceLabel||"Public source")+'</p>':"")+(x.relatedLinks||[]).map(l=>'<p>'+ex(l.url,l.title)+'</p>').join("")+(x.relatedPaperId&&paper(x.relatedPaperId)?'<p>'+il("publications.html#"+x.relatedPaperId,paper(x.relatedPaperId).title)+'</p>':"")+'<p class="record-note">Status reflects the CV-recorded participation period, not necessarily the formal project end date. Individual responsibilities, funding amounts and undisclosed technical deliverables are not asserted.'+(!x.sourceUrl?' No independent technical description has been verified for this entry; the scope above is limited to the CV title.':'')+'</p></section>'+(projectMedia(x)?'<section class="detail-card project-evidence project-media-detail"><h2>Public Media</h2>'+projectMedia(x)+'</section>':"")+'</div></div></div>';
 initProjectMedia($("main"));
}
function projects(){
  const industry=d.projects.filter(x=>x.category==="industry"),collab=d.projects.filter(collaboration);
  const visibleStatuses=Object.entries(projectStatuses).filter(([key])=>key!=="planned"||d.projects.some(x=>x.status===key));
  $("main").innerHTML=pageIntro("Research Projects","Government-funded research and industry–academia–research collaborations")+'<div class="wrap page-content"><section class="industry-banner"><div class="industry-summary"><h2>Research Portfolio</h2><p>Government-funded research and industry-linked R&amp;D.</p><div class="project-totals"><div class="total-projects"><strong>'+d.projects.length+'</strong><span>Total projects</span></div><div class="industry-projects"><strong>'+industry.length+'</strong><span>Industry projects</span></div></div><small class="consortium-note">'+collab.filter(x=>x.category==="consortium").length+' additional research consortium project</small></div><div class="industry-partners"><h3>Industry Partners</h3><div class="partner-list">'+industry.map(x=>'<a href="'+esc("project-detail.html?id="+encodeURIComponent(x.id))+'">'+partnerLogo(x)+'<span>'+esc(t(x.organization))+'</span></a>').join("")+'</div></div></section><div class="project-filters scope-tabs" role="group" aria-label="Project filters">'+[["all","All"],...visibleStatuses,["collab","Collaboration"]].map(([k,v])=>'<button type="button" data-project-filter="'+k+'">'+v+' ('+(k==="all"?d.projects.length:k==="collab"?collab.length:d.projects.filter(x=>x.status===k).length)+')</button>').join("")+'</div><div id="project-groups"></div><p class="record-note">CV snapshot: '+esc(cvDate())+'. Completed means the recorded participation period has ended. Project titles in English are descriptive translations; original titles and source information are available in each detail page.</p></div>';
  function draw(filter){
    document.querySelectorAll("[data-project-filter]").forEach(b=>{b.classList.toggle("active",b.dataset.projectFilter===filter);b.setAttribute("aria-pressed",String(b.dataset.projectFilter===filter))});
    const visible=d.projects.filter(x=>filter==="all"||filter==="collab"&&collaboration(x)||x.status===filter);
    const keys=filter==="all"?visibleStatuses.map(([key])=>key):filter==="collab"?visibleStatuses.map(([key])=>key).filter(k=>visible.some(x=>x.status===k)):[filter];
    $("project-groups").innerHTML=keys.map(k=>{const xs=visible.filter(x=>x.status===k);return '<section class="project-group"><div class="section-heading"><h2>'+projectStatuses[k]+' <span class="count-inline">'+xs.length+'</span></h2></div>'+(xs.length?'<div class="project-card-grid">'+xs.sort((a,b)=>Number(collaboration(b))-Number(collaboration(a))).map(projectCard).join("")+'</div>':'<div class="empty project-empty"><p>No '+projectStatuses[k].toLowerCase()+' projects documented in the current CV.</p></div>')+'</section>'}).join("")||'<div class="empty">No documented collaboration projects.</div>';
    initProjectMedia($("project-groups"));
  }
  document.querySelectorAll("[data-project-filter]").forEach(b=>b.addEventListener("click",()=>draw(b.dataset.projectFilter)));draw("all");initProjectMedia($("main"));
}
function achievements(){
 const programs=d.activities.filter(x=>!x.showHome);
 $("main").innerHTML=pageIntro("EDU Program","Robotics education and hands-on training")+'<div class="wrap page-content"><div class="project-card-grid">'+programs.map(x=>'<article class="project-card edu-card"><div class="project-card-copy"><div class="project-card-top"><span class="project-type">Robotics education</span><span class="project-status completed">'+esc(x.period)+'</span></div><p class="project-org">'+esc(x.organization)+'</p><h2>'+esc(t(x.title))+'</h2><p class="project-description">'+esc(x.description)+'</p><div class="research-inline">'+(x.topics||[]).map(t=>'<span class="keyword">'+esc(t)+'</span>').join("")+'</div><div class="project-source-links">'+(x.sources||[]).map(l=>ex(l.url,l.title,"source-chip")).join("")+'</div></div>'+projectMedia(x)+'</article>').join("")+'</div></div>';
 initProjectMedia($("main"));
}
function about(){
  // The CV is rendered from the same live data as the other pages.
  const english=v=>typeof v==="object"&&v!==null?(v.en??v.ko??""):String(v??"");
  const plainLink=(url,text)=>url?ex(url,text,"cv-paper-link"):esc(text);
  const scopusId=p.scopus.match(/[?&]authorId=(\d+)/)?.[1]||"Scopus";
  const orcidId=p.orcid.split("/").filter(Boolean).pop();
  const teaching=d.activities.filter(x=>x.showHome).map(x=>({period:x.period,position:x.homeRole,institution:x.homeInstitution,homeAffiliation:x.homeCourse,type:"teaching"}));
  const lastDate=e=>{const s=english(e.period);if(/present/i.test(s))return Infinity;const last=[...s.matchAll(/(\d{4})\.?\s*(\d{1,2})?\.?/g)].at(-1);return last?Number(last[1])*100+Number(last[2]||12):0};
  const degree=v=>english(v).replace(/^(B\.S\.|Ph\.D\.) in .+$/,"$1");
  const appointments=[...p.career,...teaching].sort((a,b)=>lastDate(b)-lastDate(a)).map(x=>'<div class="cv-appointment"><time>'+esc(english(x.period))+'</time><strong>'+esc(english(x.homeInstitution||x.institution))+'</strong><span class="cv-role">'+esc(degree(x.position))+'</span>'+(x.homeAffiliation?'<span class="cv-affiliation">'+esc(english(x.homeAffiliation))+'</span>':"")+(x.labName?'<span class="cv-advisor">Advisor: Prof. Jaeheung Park<br>'+plainLink(x.labUrl,x.labName)+'</span>':"")+(x.thesis?'<span class="cv-thesis">Dissertation: '+plainLink(x.url,x.thesis)+'</span>':"")+'</div>').join("");
  const section=(heading,body,extra="")=>body?'<section class="cv-paper-section '+extra+'"><h2>'+esc(heading)+'</h2>'+body+'</section>':"";
  const shortAuthor=x=>{
    if(x.cvAuthors)return x.cvAuthors;
    const author=english(x.authors),first=author.split(",")[0].trim();
    if(/et al\.?/i.test(first))return first.replace(/et al\.?$/i,"et al.");
    const words=first.split(/\s+/);if(words.length<2)return first;
    const initials=words.slice(0,-1).map(w=>w.split("-").map(k=>k.charAt(0)+".").join("-")).join(" ");
    return initials+" "+words.at(-1)+(author.includes(",")?" et al.":"");
  };
  const pub=x=>{
    const author=shortAuthor(x),title=x.cvTitle||english(x.title),venue=x.cvVenue||english(x.venue);
    const award=d.awards.find(a=>a.paperId===x.id),role={first:"First author",corresponding:"Co-corresponding author",coauthor:"Co-author"}[x.role]||"";
    const details=[x.status==="accepted"?"Accepted":"",award?english(award.title):"",role].filter(Boolean).map(v=>v===english(award?.title)?'<strong>'+esc(v)+'</strong>':esc(v)).join("; ");
    return '<tr class="cv-publication-row"><td class="cv-publication"><span class="'+(x.role==="first"?"cv-first-author":"")+'">'+esc(author)+'</span> <strong>('+esc(x.year)+')</strong> '+plainLink(pURL(x),title)+', <em>'+esc(venue)+(x.abbr&&!venue.includes(x.abbr)?" ("+esc(x.abbr)+")":"")+'</em>.'+(details?' <span class="cv-paper-role">'+details+'.</span>':"")+'</td></tr>';
  };
  const group=(title,scope,kind)=>{const papers=sorted.filter(x=>x.scope===scope&&x.kind===kind);return papers.length?'<section class="cv-paper-section"><table class="cv-publication-table" role="presentation"><thead><tr><th><h2>'+esc(title)+'</h2></th></tr></thead><tbody>'+papers.map(pub).join("")+'</tbody></table></section>':"";};
  const projectRows=d.projects.slice().sort((a,b)=>parseInt(english(a.period))-parseInt(english(b.period))+(parseInt(english(a.period))===parseInt(english(b.period))?Number(/present/i.test(english(a.period)))-Number(/present/i.test(english(b.period))):0)).map(x=>'<li class="cv-project"><time>'+esc(english(x.period))+'</time><span>'+esc(english(x.title))+' ('+esc(english(x.organization))+')</span></li>').join("");
  const awardRows=d.awards.slice().sort((a,b)=>b.year-a.year).map(x=>'<li><strong>'+esc(english(x.title))+'</strong> '+esc(english(x.event))+', '+esc(x.year)+'.</li>').join("");
  const patentRows=d.patents.map(x=>'<li><strong>'+esc(english(x.title))+'</strong>, Patent No. '+esc(x.number)+' ('+esc(english(x.status))+', '+esc(x.date)+', '+esc(english(x.country))+').</li>').join("");
  const activityRows=d.activities.filter(x=>!x.showHome).map(x=>'<li><time>'+esc(english(x.period))+'</time> '+esc(english(x.title))+'</li>').join("");
  const updated=new Intl.DateTimeFormat("en-US",{month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(d.updated+"-01T00:00:00Z"));
  $("main").innerHTML=pageIntro("Curriculum Vitae","",'<div class="cv-page-actions"><a class="button primary" id="download-cv" href="assets/Haeseong_Lee_CV.pdf?v=28" download="Haeseong_Lee_CV.pdf">Download PDF</a><button class="button outline" id="print-cv" type="button">Print / Save PDF</button></div>')+
   '<div class="academic-cv" aria-label="Curriculum Vitae"><aside class="cv-paper-sidebar"><div class="cv-name">'+esc(p.name.replace(/,\s*Ph\.D\.$/,""))+'<span class="cv-name-degree">'+(p.name.includes("Ph.D.")?"Ph.D.":"")+'</span></div><div class="cv-contact">'+plainLink("mailto:"+p.email,p.email)+'<br>Scopus ID: '+plainLink(p.scopus,scopusId)+'<br>ORCID: '+plainLink(p.orcid,orcidId)+'</div><section class="cv-sidebar-section"><h2>Research Interests</h2><ul class="cv-interest-list">'+d.topics.map(x=>'<li>'+esc(x.subtitle||english(x.title))+'</li>').join("")+'</ul></section><section class="cv-sidebar-section"><h2>Appointments & Education</h2>'+appointments+'</section></aside><div class="cv-paper-main">'+
   section("R&D Projects",'<ul class="cv-project-list">'+projectRows+'</ul>')+
   group("International Journals","international","journal")+group("International Conferences","international","conference")+
   group("Domestic Journals (in Korean)","domestic","journal")+group("Domestic Conferences (in Korean)","domestic","conference")+
   (d.publications.some(x=>x.cvTranslation)?'<p class="cv-translation-note">English translations and romanized author names are provided for Korean-language conference records where official English metadata is unavailable.</p>':"")+
   section("Awards",'<ul class="cv-plain-list">'+awardRows+'</ul>')+section("Patent",'<ul class="cv-plain-list">'+patentRows+'</ul>')+section("Additional Activities",'<ul class="cv-plain-list">'+activityRows+'</ul>')+
   '<p class="cv-last-updated">Last updated: '+esc(updated)+'.</p></div></div>';
  $("print-cv").addEventListener("click",()=>window.print());
  // A generated PDF is published with each site deployment. If it is not available yet,
  // use the identical print layout rather than offering a broken download.
  $("download-cv").addEventListener("click",async e=>{e.preventDefault();const button=e.currentTarget;try{const r=await fetch(button.href,{cache:"no-cache"});if(!r.ok||!(r.headers.get("content-type")||"").includes("pdf"))throw Error("PDF unavailable");const url=URL.createObjectURL(await r.blob());const a=document.createElement("a");a.href=url;a.download="Haeseong_Lee_CV.pdf";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}catch{window.print();}});
}
let mediaFilter="all";
const mediaCategories={video:"Videos",press:"Press",photo:"Photos"};
const mediaItems=()=>Array.isArray(d.media)?d.media:[];
const youtubeId=url=>{try{const u=new URL(url);if(u.hostname==="youtu.be")return /^[A-Za-z0-9_-]{11}$/.test(u.pathname.slice(1))?u.pathname.slice(1):"";if(["youtube.com","www.youtube.com","m.youtube.com","www.youtube-nocookie.com"].includes(u.hostname)){const id=u.searchParams.get("v")||u.pathname.match(/\/(?:embed|shorts)\/([A-Za-z0-9_-]{11})/)?.[1];return /^[A-Za-z0-9_-]{11}$/.test(id||"")?id:""}}catch{}return ""};
function mediaCard(x){
  const title=t(x.title),desc=t(x.description),url=x.url||(x.category==="photo"?x.image:""),yt=x.category==="video"?youtubeId(url):"",thumb=x.image||(yt?"https://i.ytimg.com/vi/"+yt+"/hqdefault.jpg":"");
  const preview=thumb?'<img src="'+safe(thumb)+'" alt="'+esc(x.category==="photo"?title:"")+'" loading="lazy" decoding="async">':"";
  const visual=x.category==="video"&&yt?'<button type="button" class="media-visual video-visual" data-video="'+esc(yt)+'" aria-label="'+esc(tr("영상 재생: ","Play video: ")+title)+'">'+preview+'<span class="play-circle" aria-hidden="true"><span></span></span><span class="media-video-label">YouTube</span></button>':x.category==="photo"&&thumb?'<a class="media-visual photo-visual" href="'+safe(thumb)+'" target="_blank" rel="noopener noreferrer">'+preview+'</a>':thumb?'<div class="media-visual">'+preview+'</div>':"";
  return '<article class="media-card">'+visual+'<div class="media-info"><div class="media-meta"><span>'+esc(mediaCategories[x.category]||x.category)+'</span>'+(x.source?'<span>'+esc(x.source)+'</span>':"")+(x.date?'<time>'+esc(x.date)+'</time>':"")+'</div><h3>'+esc(title)+'</h3>'+(desc?'<p>'+esc(desc)+'</p>':"")+'<div class="media-actions">'+(url?ex(url,x.category==="video"?"Watch on YouTube":x.category==="press"?"Read Article":"View Photo"):"")+(x.paperId&&paper(x.paperId)?il("publications.html#"+x.paperId,"Related Paper"):"")+(x.links||[]).map(l=>ex(l.url,l.title)).join("")+'</div></div></article>';
}
function initVideos(root){
 root.querySelectorAll("img").forEach(img=>{if(!img.closest(".media-visual"))return;const fallback=()=>{img.hidden=true;img.parentElement.classList.add("no-thumbnail")};img.addEventListener("error",fallback);if(img.complete&&!img.naturalWidth)fallback()});
 root.querySelectorAll("[data-video]").forEach(b=>b.addEventListener("click",()=>{const iframe=document.createElement("iframe");iframe.className="media-visual media-embed";iframe.src="https://www.youtube-nocookie.com/embed/"+b.dataset.video+"?autoplay=1";iframe.title=b.getAttribute("aria-label");iframe.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";iframe.allowFullscreen=true;b.replaceWith(iframe);iframe.focus()}));
}
function media(){
 const items=mediaItems();$("main").innerHTML=pageIntro("Media",tr("연구 영상, 언론 보도 및 연구 활동 사진","Research videos, press coverage, and photographs"))+'<div class="wrap page-content media-page"><div class="media-tabs" role="group" aria-label="Media categories"><button type="button" data-media="all">All <span>'+items.length+'</span></button>'+Object.entries(mediaCategories).map(([k,v])=>'<button type="button" data-media="'+k+'">'+v+' <span>'+items.filter(x=>x.category===k).length+'</span></button>').join("")+'</div><div id="media-list" aria-live="polite"></div>'+'</div>';
 function draw(){
  document.querySelectorAll("[data-media]").forEach(b=>{const active=b.dataset.media===mediaFilter;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active))});
  const visible=items.filter(x=>mediaFilter==="all"||x.category===mediaFilter).sort((a,b)=>String(b.date||"").localeCompare(String(a.date||"")));
  $("media-list").innerHTML=visible.length?'<div class="media-grid">'+visible.map(mediaCard).join("")+'</div>':'<div class="empty media-empty"><h2>'+esc(mediaFilter==="all"?"Media":mediaCategories[mediaFilter])+'</h2><p>'+esc(tr("등록된 콘텐츠가 없습니다.","No items have been added yet."))+'</p></div>';
  $("media-list").querySelectorAll("img").forEach(img=>{const fallback=()=>{img.hidden=true;img.parentElement.classList.add("no-thumbnail")};img.addEventListener("error",fallback);if(img.complete&&!img.naturalWidth)fallback()});
  $("media-list").querySelectorAll("[data-video]").forEach(b=>b.addEventListener("click",()=>{const iframe=document.createElement("iframe");iframe.className="media-visual media-embed";iframe.src="https://www.youtube-nocookie.com/embed/"+b.dataset.video+"?autoplay=1";iframe.title=b.getAttribute("aria-label");iframe.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";iframe.allowFullscreen=true;b.replaceWith(iframe);iframe.focus()}));
 }
 document.querySelectorAll("[data-media]").forEach(b=>b.addEventListener("click",()=>{mediaFilter=b.dataset.media;draw()}));draw();
}
function contact(){
 $("main").innerHTML=pageIntro("Contact",tr("학술 교류 및 공동 연구 문의","Academic collaboration and research inquiries"))+'<div class="wrap page-content"><div class="contact-panel"><h2>'+esc(p.name)+'</h2><p>'+esc(t(p.affiliation))+'</p>'+profileButtons()+'</div></div>';
}
const renderers={index:home,publications,research,projects,achievements,about,cv:about,"project-detail":projectDetail,media,contact};
let activeRenderer=renderers[page]||home;
function render(){renderHeader();activeRenderer();document.title=(page==="index"?"Haeseong Lee, Ph.D.":(t(d.nav.find(n=>n.page===page)?.label)||(page==="cv"||page==="about"?"Curriculum Vitae":page==="project-detail"?"Project Details":"Contact"))+" | Haeseong Lee")+" · Robotics";}
document.addEventListener("click",async e=>{
 const langBtn=e.target.closest("[data-lang]");if(langBtn){const currentScroll=window.scrollY;lang=langBtn.dataset.lang;try{localStorage.setItem("hl-language",lang)}catch{}render();window.scrollTo({top:currentScroll,behavior:"instant"});return;}
 const b=e.target.closest("[data-cite]");if(!b)return;const x=paper(b.dataset.cite);if(!x)return;const v=x.authors+". ("+(x.id==="walking"?2024:x.year)+"). "+x.title+". "+x.venue+"."+(pURL(x)?" "+pURL(x):"");let ok=false;try{await navigator.clipboard.writeText(v);ok=true}catch{let ta=document.createElement("textarea");ta.value=v;ta.style.position="fixed";ta.style.opacity="0";document.body.append(ta);ta.select();try{ok=document.execCommand("copy")}catch{}ta.remove()} const orig=b.textContent;b.textContent=ok?tr("복사 완료","Copied"):tr("복사 실패","Copy failed");setTimeout(()=>{b.textContent=orig},1500);
});
render();
if(location.hash){requestAnimationFrame(()=>{let id;try{id=decodeURIComponent(location.hash.slice(1))}catch{return}const el=$(id);if(el){el.scrollIntoView({block:"start"});el.classList.add("anchor-highlight")}})}
})();
