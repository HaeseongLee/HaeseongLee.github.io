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
const statuses={published:()=>tr("게재","Published"),accepted:()=>"Accepted"};
const label=(map,k)=>map[k]?.()||k;
const pURL=x=>x.doi?"https://doi.org/"+x.doi:x.url;
const boldAuthors=x=>esc(x.authors).replace(/Haeseong Lee|H\. Lee|이해성/g,m=>'<strong>'+m+'</strong>');

// Shared author rendering for publication records and the printable academic CV.
const ieeeName=name=>{
  const words=name.trim().split(/\s+/),surname=words.pop()||"";
  const initials=words.map(w=>w.includes(".")?w:w.split("-").map(part=>part?part.charAt(0).toUpperCase()+".":"").join("-")).join(" ");
  return [initials,surname].filter(Boolean).join(" ");
};
const paperAuthorNames=x=>(x.cvAuthors||t(x.authors)||"").split(",").map(s=>s.trim()).filter(Boolean);
const ownName=s=>/^(?:Haeseong Lee|H\.\s*Lee)$/i.test(s);
const joinAuthors=names=>names.length<2?names.join(""):names.length===2?names.join(" and "):names.slice(0,-1).join(", ")+", and "+names.at(-1);
const paperAuthorTokens=(x,markup=true)=>paperAuthorNames(x).map(name=>{
  const shortened=/\s+et al\.?$/i.test(name),base=name.replace(/\s+et al\.?$/i,""),formatted=ieeeName(base);
  const marker=(x.cvCorrespondingAuthors||[]).includes(base)||(x.role==="corresponding"&&ownName(base))?"*":"";
  const cofirst=(x.cvCoFirstAuthors||[]).includes(base)?"†":"";
  if(!markup)return formatted+(shortened?" et al.":"");
  const body=esc(formatted)+(marker||cofirst?'<sup class="cv-author-marker">'+esc(marker+cofirst)+'</sup>':"");
  return (ownName(base)?'<strong>'+body+'</strong>':body)+(shortened?" et al.":"");
});
const paperAuthors=x=>joinAuthors(paperAuthorTokens(x));
const paperAuthorText=x=>joinAuthors(paperAuthorTokens(x,false));
const hasOwnAuthor=x=>paperAuthorNames(x).some(name=>ownName(name.replace(/\s+et al\.?$/i,"")));
const abbreviatedCorresponding=x=>x.role==="corresponding"&&!hasOwnAuthor(x);
const authorKey="(*: Corresponding author, †: Co-first authors)";
const section=(title,sub,action="")=>'<div class="section-heading"><div><h2>'+esc(title)+'</h2>'+(sub?'<p>'+esc(sub)+'</p>':"")+'</div>'+action+'</div>';
const roleBadge=x=>'<span class="role-tag role-'+esc(x.role)+'">'+esc(label(roles,x.role))+'</span>';
const awardBadge=x=>x.award?'<span class="award-tag">'+esc(tr("수상 논문","Award-winning paper"))+'</span>':"";
const statBadge=x=>x.status==="accepted"?'<span class="status-tag accepted">'+esc(label(statuses,x.status))+'</span>':"";
function links(x,includeDetails=true){
  return '<div class="paper-links">'+(pURL(x)?ex(pURL(x),x.doi?"DOI":t(x.linkLabel)||tr("논문 기록","Paper record"),"mini-link"):"")+(x.video?ex(x.video,tr("실험 영상","Video"),"mini-link"):"")+(x.code?ex(x.code,"Code","mini-link"):"")+(x.project?ex(x.project,"Research Project","mini-link"):"")+(includeDetails?il("publications.html#"+x.id,"Details","mini-link"):"")+'</div>';
}
function renderHeader(){
  document.documentElement.lang=lang;
  $("header").innerHTML='<div class="header"><div class="wrap header-row"><a href="index.html" class="wordmark"><span>Haeseong Lee<small>Robotics Research</small></span></a><button id="mobile-menu" class="mobile-menu" type="button" aria-expanded="false" aria-controls="nav" aria-label="'+esc(tr("메뉴 열기","Open menu"))+'"><span></span><span></span><span></span></button><nav id="nav" aria-label="'+esc(tr("메인 메뉴","Main navigation"))+'">'+d.nav.map(n=>'<a href="'+esc(n.page)+'.html"'+((n.page===page||(page==="project-detail"&&n.page==="projects"))?' aria-current="page" class="active"':'')+'>'+esc(t(n.label))+'</a>').join("")+'</nav></div></div>';
  $("mobile-menu").addEventListener("click",()=>{const b=$("mobile-menu"),open=b.getAttribute("aria-expanded")==="true";b.setAttribute("aria-expanded",String(!open));$("nav").classList.toggle("open",!open)});
  $("footer").innerHTML='<div class="wrap footer-row"><div><strong>Haeseong Lee, Ph.D. <span>이해성</span></strong><p>'+esc(t(p.affiliation))+'</p></div><div class="footer-links">'+a("mailto:"+p.email,p.email)+ex(p.orcid,"ORCID")+ex(p.scopus,"Scopus")+il("cv.html","CV")+'</div><small>© '+new Date().getFullYear()+' Haeseong Lee<br>'+esc(tr("CV 기준: ","CV snapshot: ")+cvDate())+'</small></div>';
}
function pageIntro(title,description,action=""){return '<section class="page-intro"><div class="wrap"><div class="page-intro-inner"><div><h1>'+esc(title)+'</h1><p>'+esc(description)+'</p></div>'+action+'</div></div></section>';}
function profileButtons(){
  return '<div class="profile-links">'+a("mailto:"+p.email,p.email,"button outline")+ex(p.orcid,"ORCID","button outline")+ex(p.scopus,"Scopus","button outline")+((page==="about"||page==="cv")?"":p.cvPdf?ex(p.cvPdf,"CV PDF","button primary"):il("cv.html","CV","button primary"))+'</div>';
}
function careerDetail(e){
 const detail=String(t(e.detail)||"");
 if(e.labName&&e.labUrl&&detail.includes(e.labName)){const [before,after]=detail.split(e.labName);return esc(before)+ex(e.labUrl,e.homeLabName||e.labName,"lab-link")+esc(after||"");}
 return esc(detail);
}
function thesisMarkup(e){
 return '<div class="thesis thesis-compact"><span>Thesis</span><a class="text-link" href="'+safe(e.url)+'" target="_blank" rel="noopener noreferrer">'+esc(e.thesis)+'</a></div>';
}
function career(){
  const ct=t;
  const degreeLabel=v=>String(ct(v)).replace(/^(B\.S\.|Ph\.D\.) in .+$/,"$1");
    const teaching=d.activities.filter(x=>x.showHome && page!=="index").map(x=>({period:x.period,position:x.homeRole,institution:x.homeInstitution,homeAffiliation:x.homeCourse,type:"teaching"}));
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
 const paperCounts=records=>({total:records.length,journals:records.filter(x=>x.kind==="journal").length,conferences:records.filter(x=>x.kind==="conference").length});
 const subgroups=[
  {label:"International",records:intl,href:"publications.html?scope=international"},
  {label:"Domestic",records:domestic,href:"publications.html?scope=domestic"},
  {label:"First Author",records:sorted.filter(x=>x.role==="first"),href:"publications.html?role=first"},
  {label:"Corresponding",records:sorted.filter(x=>x.role==="corresponding"),href:"publications.html?role=corresponding"}
 ];
 const subcard=m=>{const n=paperCounts(m.records);return '<a class="home-paper-stat" href="'+esc(m.href)+'"><span class="home-paper-stat-title"><span>'+esc(m.label)+'</span><strong>'+n.total+'</strong></span><small>Journals <b>'+n.journals+'</b><span aria-hidden="true"> · </span>Conf <b>'+n.conferences+'</b></small></a>';};
 const heading=(num,title,href)=>'<a class="home-metric-heading" href="'+esc(href)+'"><strong>'+num+'</strong><span>'+esc(title)+'</span></a>';
 const row=(label,num)=>'<div class="home-metric-row"><span>'+esc(label)+'</span><strong>'+num+'</strong></div>';
 const panel=(num,title,href,rows)=>'<article class="home-metric-panel">'+heading(num,title,href)+'<div class="home-metric-breakdown">'+rows.join("")+'</div></article>';
 // The MSIT-sponsored SDx research consortium is included in government-funded projects.
 const government=d.projects.filter(x=>x.category==="government"||(x.category==="consortium"&&/Ministry of/i.test(x.organization?.en||""))).length;
 const industry=d.projects.filter(x=>x.category==="industry").length;
 const bestPaper=d.awards.filter(x=>/best paper/i.test(x.title)).length;
 const korea=d.patents.filter(x=>x.country?.en==="Republic of Korea").length;
 return '<div class="home-metrics">'+
 '<article class="home-metric-panel home-metric-papers">'+heading(sorted.length,"All Papers","publications.html")+'<div class="home-paper-stats">'+subgroups.map(subcard).join("")+'</div></article>'+
 panel(d.projects.length,"Funded Projects","projects.html",[row("Government",government),row("Industry",industry)])+
 panel(d.awards.length,"Honors and Awards","publications.html#awards",[row("Best paper",bestPaper)])+
 panel(d.patents.length,"Patents","publications.html?category=patent",[row("Republic of Korea",korea)])+
 '</div>';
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
  $("main").innerHTML='<section class="profile-section"><div class="wrap profile-grid"><div class="profile-copy"><div class="profile-identity">'+(p.portrait?'<img class="portrait" src="'+safe(p.portrait)+'" alt="Haeseong Lee">':"")+'<div class="identity-text"><div class="name-line"><h1>'+esc(p.name).replace(/(,\s*)(Ph\.D\.)$/,'$1<span class="name-degree">$2</span>')+' <span class="name-ko" lang="ko">'+esc(p.nameKo)+'</span></h1></div><p class="profile-affiliation">'+esc(t(p.affiliation))+'</p><p class="profile-position">'+esc(t(p.role))+'</p></div></div><p class="intro-copy">'+esc(t(p.bio))+'</p>'+credo(false)+'<div class="research-inline">'+d.topics.slice(0,3).map(x=>il("research.html#"+x.id,x.subtitle,"keyword")).join("")+'</div></div><aside class="career-panel" aria-label="Appointments and education">'+career()+profileButtons()+'</aside></div></section><section class="snapshot"><div class="wrap"><div class="snapshot-heading"><h2>'+esc("Featured Publications")+'</h2><p>'+esc(tr(cvDate()+" CV 기준","As of "+cvDate()))+'</p></div>'+metrics()+'<p class="metric-note">'+esc(tr("게재 확정 논문 포함, 심사 중인 논문 제외. 저자 역할별 실적은 국제·국내 논문 전체 기준.","Accepted papers are included; manuscripts under revision are excluded. Authorship counts cover international and domestic papers."))+'</p></div></section><section class="content-section selected"><div class="wrap">'+section("Selected Publications",tr("제1저자 및 공동교신저자 논문과 수상 실적을 중심으로 선정","Representative first- and co-corresponding-author papers, including award-winning work"),il("publications.html",tr("전체 논문 "+d.publications.length+"편","All "+d.publications.length+" papers"),"button outline"))+'<div class="feature-grid">'+d.featured.map(paper).filter(Boolean).map(feature).join("")+'</div></div></section><section class="content-section record-section"><div class="wrap record-grid"><div class="record-projects">'+section("Selected R&D Projects","",il("projects.html",tr("전체 "+d.projects.length+"건","All "+d.projects.length+" projects")))+'<div class="project-list">'+d.featuredProjects.map(id=>d.projects.find(x=>x.id===id)).filter(Boolean).map(projectRow).join("")+'</div></div><div class="record-awards">'+section("Honors & Patent","",il("publications.html#awards","View awards"))+'<div>'+d.awards.map(awardRow).join("")+d.patents.map(patentRow).join("")+'</div></div></div></section>';
}
function pubCard(x){
  return '<article class="publication" id="'+esc(x.id)+'"><div class="pub-venue"><strong>'+esc(x.abbr)+'</strong><span>'+esc(label(kinds,x.kind))+'</span></div><div class="pub-content"><div class="pub-main"><div class="pub-tags">'+roleBadge(x)+statBadge(x)+awardBadge(x)+(x.yearNote?'<span class="year-note">'+esc(t(x.yearNote))+'</span>':"")+'</div><h3>'+esc(x.title)+'</h3><p class="pub-authors">'+paperAuthors(x)+(abbreviatedCorresponding(x)?' <span class="pub-author-note">(H. Lee<sup>*</sup>; abbreviated author list)</span>':"")+'</p><p class="pub-citation">'+esc(x.venue)+' · '+x.year+'</p>'+(x.award?'<p class="pub-award">'+esc(x.award)+'</p>':"")+'</div><div class="pub-actions">'+links(x,false)+'<button class="mini-link copy-btn" data-cite="'+esc(x.id)+'" type="button">'+esc(tr("인용정보 복사","Copy citation"))+'</button></div></div></article>';
}
const publicationGroups=[["ij","International Journals","international","journal"],["dj","Domestic Journals (in Korean)","domestic","journal"],["ic","International Conferences","international","conference"],["dc","Domestic Conferences (in Korean)","domestic","conference"]];
function publicationTabs(isPatent){
  return '<div class="publication-bookmarks" role="group" aria-label="Publication sections"><a href="publications.html"'+(!isPatent?' class="active" aria-current="page"':'')+'>Paper</a><a href="publications.html?category=patent"'+(isPatent?' class="active" aria-current="page"':'')+'>Patent</a></div>';
}
function patentDetailCard(x){
  const yt=youtubeId(x.videoUrl||""),linked=paper(x.relatedPaperId);
  const fields=[["Patent No.",x.number],["Publication No.",x.publicationNumber],["Filing date",x.filingDate],["Registration date",x.date],["Publication date",x.publicationDate],["Jurisdiction",t(x.country)],["Original assignee",x.originalAssignee]].filter(([,v])=>v);
  const recordLink=x.recordUrl?ex(x.recordUrl,"Patent record & drawings","button outline small"):"";
  const recordKo=x.recordKoUrl?ex(x.recordKoUrl,"Korean patent record","button outline small"):"";
  const video=yt?'<div class="patent-demo"><div class="patent-player"><iframe src="https://www.youtube-nocookie.com/embed/'+esc(yt)+'" title="Related robotic furniture assembly research demonstration" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><div class="patent-demo-caption"><h3>Related research demonstration</h3><p>'+esc(x.videoSource||"YouTube")+'</p><p>Chair assembly experiment accompanying the 2022 research paper.</p><div class="patent-links">'+ex(x.videoUrl,"Watch on YouTube","text-link")+(x.researchRecordUrl?ex(x.researchRecordUrl,"SNU research record","text-link"):"")+'</div></div></div>':"";
  return '<article class="patent-detail-card"><div class="patent-detail-copy"><div class="patent-topline"><span class="patent-badge">'+esc(t(x.status))+'</span><span>'+esc(x.publicationNumber||x.number)+'</span></div><h2>'+esc(t(x.title))+'</h2>'+(x.inventors?'<p class="patent-inventors">'+boldAuthors({authors:x.inventors})+'</p>':"")+(x.summary?'<p class="patent-description">'+esc(x.summary)+'</p>':"")+'<dl class="patent-metadata">'+fields.map(([label,value])=>'<dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd>').join("")+'</dl><div class="patent-links">'+recordLink+recordKo+'</div>'+(linked?'<div class="patent-related-paper"><h3>Related paper</h3>'+il("publications.html#"+linked.id,linked.title)+'<p>'+esc(linked.venue)+' · '+esc(linked.year)+'</p></div>':"")+'</div>'+video+'</article>';
}
function patentPublications(){
  $("main").innerHTML=pageIntro("Publications","Registered patents and related research")+'<div class="wrap page-content">'+publicationTabs(true)+'<section id="patents" class="patent-section" aria-label="Registered patents">'+d.patents.map(patentDetailCard).join("")+'</section></div>';
}
function publications(){
  const params=new URLSearchParams(location.search);
  if(location.hash==="#patents"||params.get("category")==="patent"||params.get("tab")==="patent"){patentPublications();return;}
  const groups=["ij","ic","dj","dc"].map(id=>publicationGroups.find(g=>g[0]===id));
  const years=[...new Set(sorted.map(x=>x.year))].sort((a,b)=>b-a);
  const categoryIds=["all","international","domestic",...groups.map(g=>g[0])];
  const groupCount=id=>{const g=groups.find(x=>x[0]===id);return sorted.filter(x=>x.scope===g[2]&&x.kind===g[3]).length;};
  const categoryCards=[
    {id:"all",title:"All Papers",num:sorted.length,summary:[["International",counts.intl],["Domestic",counts.domestic]]},
    {id:"international",title:"International",num:counts.intl,children:[["ij","Journals",groupCount("ij")],["ic","Conferences",groupCount("ic")]]},
    {id:"domestic",title:"Domestic",num:counts.domestic,children:[["dj","Journals",groupCount("dj")],["dc","Conferences",groupCount("dc")]]}
  ];
  const categoryCard=m=>'<div class="pub-category-item" data-category-card="'+m.id+'"><button class="pub-category-primary" type="button" data-pub-category="'+m.id+'" aria-pressed="false" aria-label="'+esc(m.title+" ("+m.num+")")+'"><strong>'+m.num+'</strong><span>'+esc(m.title)+'</span></button>'+(m.children?'<div class="pub-category-breakdown">'+m.children.map(([id,label,num])=>'<button type="button" data-pub-category="'+id+'" aria-pressed="false" aria-label="'+esc(m.title+" "+label+" ("+num+")")+'">'+esc(label)+' <b>'+num+'</b></button>').join('<span class="pub-category-dot" aria-hidden="true">·</span>')+'</div>':m.summary?'<div class="pub-category-breakdown">'+m.summary.map(([label,num])=>'<span class="pub-category-summary">'+esc(label)+' <b>'+num+'</b></span>').join('<span class="pub-category-dot" aria-hidden="true">·</span>')+'</div>':"")+'</div>';
  $("main").innerHTML=pageIntro("Publications",tr("국제 학술지·학술대회 및 국내 학술 실적","International journals, conferences, and domestic academic publications"))+ '<div class="wrap page-content">'+publicationTabs(false)+'<section class="research-awards" id="awards">'+section("Awards","Recognition for research contributions")+'<div class="research-award-grid">'+d.awards.map(x=>'<article class="research-award'+(x.title.startsWith("Best Paper Award")?" award-featured":" award-runner-up")+'"><span class="award-year">'+x.year+'</span><h3>'+esc(x.title)+'</h3><p>'+esc(x.event)+'</p>'+(x.paperId?il("#"+x.paperId,"Award-winning paper","button outline small"):"")+'</article>').join("")+'</div></section><div class="pub-paper-heading">'+section("Paper","")+'</div><div class="pub-category-overview" role="group" aria-label="Publication categories">'+categoryCards.map(categoryCard).join("")+'</div><p id="pub-context" class="pub-context" aria-live="polite" hidden></p><div id="pub-list"></div></div>';
  const initialScope=["international","domestic"].includes(params.get("scope"))?params.get("scope"):"all";
  const initialKind=Object.keys(kinds).includes(params.get("kind"))?params.get("kind"):"";
  const initialGroup=groups.find(g=>g[2]===initialScope&&g[3]===initialKind)?.[0];
  let selectedCategory=pubFilterState?.category||(categoryIds.includes(params.get("category"))?params.get("category"):initialGroup||initialScope);
  let role=pubFilterState?.role||(Object.keys(roles).includes(params.get("role"))?params.get("role"):"");
  let year=pubFilterState?.year||(years.includes(Number(params.get("year")))?params.get("year"):"");
  let kind=pubFilterState?.kind||(initialGroup?"":initialKind);
  function draw(){
    pubFilterState={category:selectedCategory,role,year,kind};
    const group=groups.find(g=>g[0]===selectedCategory);
    const visible=sorted.filter(x=>(selectedCategory==="all"||selectedCategory===x.scope||(group&&x.scope===group[2]&&x.kind===group[3]))&&(!year||String(x.year)===year)&&(!role||x.role===role)&&(!kind||x.kind===kind));
    document.querySelectorAll("[data-pub-category]").forEach(b=>{const active=b.dataset.pubCategory===selectedCategory&&!role&&!year&&!kind;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active));});
    document.querySelectorAll("[data-category-card]").forEach(card=>{const m=categoryCards.find(x=>x.id===card.dataset.categoryCard),selected=m.id===selectedCategory||m.children?.some(x=>x[0]===selectedCategory);card.classList.toggle("active",!!selected);});
    const context=[role?label(roles,role):"",year,kind?label(kinds,kind):""].filter(Boolean);
    $("pub-context").hidden=!context.length;
    $("pub-context").textContent=context.length?context.join(" · ")+" · "+visible.length+" "+(visible.length===1?"paper":"papers"):"";
    const sections=groups.map(g=>{const list=visible.filter(x=>x.scope===g[2]&&x.kind===g[3]);return list.length?'<section class="pub-group" id="'+g[0]+'"><div class="pub-group-title"><h2>'+esc(g[1])+'</h2><span>'+list.length+'</span></div>'+years.filter(y=>list.some(x=>x.year===y)).map(y=>'<div class="pub-year"><h3>'+y+'</h3><div>'+list.filter(x=>x.year===y).map(pubCard).join("")+'</div></div>').join("")+'</section>':""}).join("");
    $("pub-list").innerHTML=sections?'<p class="pub-author-key">'+esc(authorKey)+'</p>'+sections:'<div class="empty"><h2>No Matching Records</h2><p>Select another category.</p></div>';
  }
  function selectCategory(id){
    selectedCategory=id;role="";year="";kind="";
    const next=new URL(location.href);next.searchParams.delete("scope");next.searchParams.delete("role");next.searchParams.delete("year");next.searchParams.delete("kind");next.searchParams.delete("category");
    if(id!=="all")next.searchParams.set("category",id);next.hash="";
    try{history.replaceState(null,"",next.pathname+next.search)}catch{}
    draw();
  }
  document.querySelectorAll("[data-pub-category]").forEach(b=>b.addEventListener("click",()=>selectCategory(b.dataset.pubCategory)));
  document.querySelectorAll('#awards a[href^="#"]').forEach(a=>a.addEventListener("click",()=>{if(!$(a.hash.slice(1)))selectCategory("all")}));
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
 return '<figure class="project-media"><a class="project-media-visual'+(video?' project-video':'')+'" href="'+safe(video?m.url:m.visualUrl||m.image||m.url)+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc(video?"Watch "+m.title:m.title)+'">'+picture+(video?'<span class="play-circle" aria-hidden="true"><span></span></span><span class="media-video-label">Watch video</span>':"")+'</a><figcaption><span class="project-media-title">'+esc(m.title)+'</span><span>'+esc(m.note)+'</span>'+ex(m.sourceUrl||m.url,m.source,"project-media-credit")+'</figcaption></figure>';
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
  $("main").innerHTML=pageIntro("Funded Projects","Government-funded research and industry–academia–research collaborations")+'<div class="wrap page-content"><section class="industry-banner"><div class="industry-summary"><h2>Research Portfolio</h2><p>Government-funded research and industry-linked R&amp;D.</p><div class="project-totals"><div class="total-projects"><strong>'+d.projects.length+'</strong><span>Total projects</span></div><div class="industry-projects"><strong>'+industry.length+'</strong><span>Industry projects</span></div></div><small class="consortium-note">'+collab.filter(x=>x.category==="consortium").length+' additional research consortium project</small></div><div class="industry-partners"><h3>Industry Partners</h3><div class="partner-list">'+industry.map(x=>'<a href="'+esc("project-detail.html?id="+encodeURIComponent(x.id))+'">'+partnerLogo(x)+'<span>'+esc(t(x.organization))+'</span></a>').join("")+'</div></div></section><div class="project-filters scope-tabs" role="group" aria-label="Project filters">'+[["all","All"],...visibleStatuses,["collab","Collaboration"]].map(([k,v])=>'<button type="button" data-project-filter="'+k+'">'+v+' ('+(k==="all"?d.projects.length:k==="collab"?collab.length:d.projects.filter(x=>x.status===k).length)+')</button>').join("")+'</div><div id="project-groups"></div><p class="record-note">CV snapshot: '+esc(cvDate())+'. Completed means the recorded participation period has ended. Project titles in English are descriptive translations; original titles and source information are available in each detail page.</p></div>';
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
  // Render the CV from the same records used throughout the site.
  const english=v=>typeof v==="object"&&v!==null?(v.en??v.ko??""):String(v??"");
  const plainLink=(url,label)=>url?ex(url,label,"cv-paper-link"):esc(label);
  const sortDate=v=>{const s=english(v);if(/present/i.test(s))return Infinity;const matches=[...s.matchAll(/(\d{4})\.?\s*(\d{1,2})?\.?/g)];const last=matches.at(-1);return last?Number(last[1])*100+Number(last[2]||12):0;};
  const newest=xs=>xs.slice().sort((a,b)=>sortDate(b.period)-sortDate(a.period));
  const cvSection=(heading,body)=>'<section class="cv-section-row"><h2 class="cv-section-label">'+esc(heading.toUpperCase())+'</h2><div class="cv-section-content">'+body+'</div></section>';
  const dated=(title,date,body="",extra="")=>'<article class="cv-dated '+extra+'"><div class="cv-dated-head"><strong>'+title+'</strong><time>'+esc(english(date))+'</time></div>'+body+'</article>';
  const subline=s=>s?'<p class="cv-subline">'+s+'</p>':"";
  const education=newest(p.career.filter(x=>x.type==="education"));
  const employment=newest(p.career.filter(x=>x.type==="employment"));

  const contact='<div class="cv-contact-grid"><div>'+esc(english(p.affiliation).split(" · ")[0])+'<br>'+esc(english(p.affiliation).split(" · ").slice(1).join(" · "))+'</div><div><p><em>E-mail:</em> '+plainLink("mailto:"+p.email,p.email)+'</p><p><em>Web:</em> '+plainLink("https://haeseonglee.github.io/","haeseonglee.github.io")+'</p></div></div>';
  const educationRows=education.map(x=>{
    const inst=esc(english(x.homeInstitution||x.institution)),aff=esc(english(x.homeAffiliation));
    const details=[];
    if(x.thesis)details.push('Thesis: '+esc(x.thesis));
    if(x.detail){let detail=english(x.detail);if(x.labName)detail=detail.replace(" · "+x.labName,"");details.push(esc(detail));}
    const degree=english(x.position);
    return dated(esc(degree),x.period,subline(inst+(aff&&!degree.includes(english(x.homeAffiliation))?' · '+aff:""))+(details.length?'<ul class="cv-detail-list">'+details.map(s=>'<li>'+s+'</li>').join("")+'</ul>':""));
  }).join("");
  // One chronology for employment, research and teaching. The degree itself remains in Education.
  const experiences=[
    ...employment.map(x=>({period:x.period,title:english(x.position),institution:english(x.homeInstitution||x.institution)+(x.homeAffiliation?" · "+english(x.homeAffiliation):"")})),
    ...education.filter(x=>x.thesis).map(x=>({period:x.period,title:"Doctoral Research",institution:[english(x.labName),english(x.homeInstitution||x.institution)].filter(Boolean).join(" · "),description:"Search trajectory design and contact-state estimation for dual-manipulator assembly."})),
    ...d.activities.map(x=>({period:x.period,title:english(x.homeRole||x.title),institution:[english(x.homeInstitution||x.organization),english(x.homeCourse)].filter(Boolean).join(" · ")}))
  ];
  // Reverse chronology by appointment/activity start date; current appointments first.
  const experienceStart=x=>{const s=english(x.period);if(/present/i.test(s))return Infinity;const m=s.match(/(\d{4})(?:\.\s*(\d{1,2})\.)?/);return m?Number(m[1])*100+Number(m[2]||0):0;};
  const seenExperience=new Set();
  const experienceRows=experiences.slice().sort((a,b)=>experienceStart(b)-experienceStart(a)).filter(x=>{const key=[x.title,x.institution,english(x.period)].join("|").toLowerCase();if(seenExperience.has(key))return false;seenExperience.add(key);return true;}).map(x=>dated(esc(x.title),x.period,subline(esc(x.institution))+(x.description?'<p class="cv-research-description">'+esc(x.description)+'</p>':""))).join("");
  const pub=(x,idx,label)=>{
    const award=d.awards.find(y=>y.paperId===x.id);
    const notes=[x.status==="accepted"?"Accepted":"",x.role==="first"?"First author":"",award?english(award.title):"",abbreviatedCorresponding(x)?"H. Lee*: corresponding author (author list abbreviated)":"",].filter(Boolean);
    return '<li class="cv-citation"><span class="cv-citation-number">['+label+idx+']</span><div>'+paperAuthors(x)+', “'+plainLink(pURL(x),x.cvTitle||english(x.title))+',” <em>'+esc(x.cvVenue||english(x.venue))+'</em>, '+esc(x.year)+'.'+(notes.length?' <span class="cv-citation-note">('+notes.map(esc).join("; ")+')</span>':"")+'</div></li>';
  };
  const pubGroup=(title,scope,kind,label)=>{
    const records=sorted.filter(x=>x.scope===scope&&x.kind===kind);
    return records.length?'<div class="cv-pub-group"><h3>'+esc(title)+'</h3><ol class="cv-citations">'+records.map((x,i)=>pub(x,records.length-i,label)).join("")+'</ol></div>':"";
  };
  const pubs='<p class="cv-author-key"><em>'+esc(authorKey)+'</em></p>'+pubGroup("International Journals","international","journal","J")+
    pubGroup("International Conferences","international","conference","C")+
    pubGroup("Domestic Journals (in Korean)","domestic","journal","DJ")+
    pubGroup("Domestic Conferences (in Korean)","domestic","conference","DC");
  const projectRows=newest(d.projects).map(x=>dated(esc(english(x.title)),x.period,subline(esc(english(x.organization))))).join("");
  const patentRows=d.patents.map(x=>dated(esc(english(x.title)),x.date,subline('Patent No. '+esc(x.number)+' · '+esc(english(x.country))+' · '+esc(english(x.status)))+(x.inventors?subline(esc(x.inventors)):""))).join("");
  const awardRows=d.awards.slice().sort((a,b)=>b.year-a.year).map(x=>dated(esc(english(x.title)),x.year,subline(esc(english(x.event))))).join("");
  const updated=new Intl.DateTimeFormat("en-US",{month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(d.updated+"-01T00:00:00Z"));
  const references=(d.references||[]).map(x=>'<p class="cv-reference"><strong>'+esc(english(x.name))+'</strong>'+ (x.affiliation?' · '+esc(english(x.affiliation)):"")+(x.email?'<br>'+plainLink("mailto:"+x.email,x.email):"")+'</p>').join("");
  $("main").innerHTML='<section class="page-intro cv-toolbar"><div class="wrap"><div class="cv-page-actions"><a class="button primary" id="download-cv" href="assets/Haeseong_Lee_CV.pdf?v=48" download="Haeseong_Lee_CV.pdf">Download PDF</a><button class="button outline" id="print-cv" type="button">Print / Save PDF</button></div></div></section>'+
    '<article class="academic-cv" aria-label="Curriculum vitae"><header class="cv-document-header"><div class="cv-name">'+esc(p.name.replace(/,\s*Ph\.D\.$/,""))+'</div></header>'+
    cvSection("Contact Information",contact)+
    cvSection("Research Interests",'<p>'+d.topics.map(x=>esc(x.subtitle||english(x.title))).join(", ")+'.</p>')+
    cvSection("Education",educationRows)+
    cvSection("Research & Teaching Experience",experienceRows)+
    cvSection("Selected Publications",pubs)+
    cvSection("Honors & Awards",awardRows)+
    cvSection("Funded Projects",projectRows)+
    cvSection("Patents",patentRows)+
    cvSection("References",references||'<p>Available upon request.</p>')+
    '<p class="cv-last-updated">Last updated: '+esc(updated)+'</p></article>';
  $("print-cv").addEventListener("click",()=>window.print());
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
function render(){renderHeader();activeRenderer();document.title=(page==="index"?"Haeseong Lee, Ph.D.":(t(d.nav.find(n=>n.page===page)?.label)||(page==="cv"||page==="about"?"C.V.":page==="project-detail"?"Project Details":"Contact"))+" | Haeseong Lee")+" · Robotics";}
document.addEventListener("click",async e=>{
 const langBtn=e.target.closest("[data-lang]");if(langBtn){const currentScroll=window.scrollY;lang=langBtn.dataset.lang;try{localStorage.setItem("hl-language",lang)}catch{}render();window.scrollTo({top:currentScroll,behavior:"instant"});return;}
 const b=e.target.closest("[data-cite]");if(!b)return;const x=paper(b.dataset.cite);if(!x)return;const v=paperAuthorText(x)+', “'+x.title+',” '+x.venue+', '+(x.id==="walking"?2024:x.year)+'.'+(pURL(x)?" "+pURL(x):"");let ok=false;try{await navigator.clipboard.writeText(v);ok=true}catch{let ta=document.createElement("textarea");ta.value=v;ta.style.position="fixed";ta.style.opacity="0";document.body.append(ta);ta.select();try{ok=document.execCommand("copy")}catch{}ta.remove()} const orig=b.textContent;b.textContent=ok?tr("복사 완료","Copied"):tr("복사 실패","Copy failed");setTimeout(()=>{b.textContent=orig},1500);
});
render();
if(location.hash){requestAnimationFrame(()=>{let id;try{id=decodeURIComponent(location.hash.slice(1))}catch{return}const el=$(id);if(el){el.scrollIntoView({block:"start"});el.classList.add("anchor-highlight")}})}
})();
