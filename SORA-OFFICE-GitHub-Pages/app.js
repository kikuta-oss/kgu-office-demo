const q = id => document.getElementById(id);
const nav = ['トップページ','出退勤管理','起案・承認','組織登録','スケジュール','掲示板','施設予約','個人検索','施設申請','起案区分・承認ルート','役割登録','権限設定','ToDoリスト'];
const icons = ['▦','◷','▤','♧','▥','◫','⌂','♙','⚙','▤','◇','⌘','☑'];
let buildingFilter='すべて';
let bookingDay;
const initialFacilities = [
  {name:'会議室 A',building:'本館',capacity:8},
  {name:'会議室 B',building:'別館',capacity:4},
  {name:'オンラインブース',building:'本館',capacity:1}
];
const profileMode='demo';
const me = profileMode==='blank'?'':'佐藤 美咲';
const date = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo'}).format(new Date());
const dbKey = 'sora-office-v1'+(profileMode==='existing'?'':':'+profileMode);
const initial = {attendance:{}, org:[{title:'企画部',members:'佐藤 美咲、田中 健'},{title:'総務部',members:'鈴木 葵、山本 真'}], events:[{title:'企画チーム定例',scope:'企画部',date:date(),start:'10:00',end:'10:30'},{title:'月次レビュー資料の確認',scope:me,date:date(),start:'14:00',end:'15:00'}], posts:[{title:'社内ポータルを開設しました',body:'予定の確認や施設の予約にご活用ください。',date:date()},{title:'会議室を利用する皆さまへ',body:'利用後は原状回復をお願いします。',date:date()}], bookings:[], requests:[{title:'社内勉強会の開催',body:'新メンバー向けの勉強会を開催します。',route:['田中 健','鈴木 葵'],step:0,status:'承認待ち'}], route:'田中 健、鈴木 葵'};
function sampleWorkspace(){
  const today=date();
  const people=[
    ['佐藤 美咲','さとう みさき'],['田中 健','たなか けん'],['鈴木 葵','すずき あおい'],['山本 真','やまもと まこと'],
    ['高橋 結衣','たかはし ゆい'],['中村 直人','なかむら なおと'],['小林 遥','こばやし はるか'],['伊藤 陽介','いとう ようすけ']
  ].map(([name,furigana],i)=>({name,furigana,number:'DEMO-00'+(i+1),extension:'20'+String(i+1).padStart(2,'0')}));
  const person=(i,role='')=>({number:people[i].number,role});
  const org=[
    {title:'管理本部',assignments:[person(3,'部長')]},
    {title:'企画部',parent:'管理本部',assignments:[person(0,'課長'),person(1,'主任'),person(4),person(5)]},
    {title:'総務部',parent:'管理本部',assignments:[person(2,'課長'),person(3,'部長'),person(0,'主任')]},
    {title:'運営係',parent:'総務部',assignments:[person(6),person(7)]}
  ];
  const templates=[{category:'総務',name:'備品購入',routes:[{name:'標準ルート',entries:[
    {purpose:'approve',target:'localRole',role:'主任'},
    {purpose:'decide',target:'departmentRole',department:'総務部',role:'部長'},
    {purpose:'view',target:'team',team:'運営サポート係'}
  ]}]}];
  const request=(title,state,body)=>({title,body,status:state,department:'企画部',applicantNumber:'DEMO-001',applicantName:people[0].name,
    subjectNumber:'DEMO-001',kind:{category:'総務',name:'備品購入'},routeName:'標準ルート',route:['DEMO-002','DEMO-004'],
    decisionStep:1,step:state==='承認済み'?2:0,viewers:['DEMO-007']});
  const pending=request('業務用モニターの購入','承認待ち','共有席の作業環境を整えるため、モニターを2台購入します。');
  const forApproval={...request('会議室備品の補充','承認待ち','会議室の備品を補充します。'),applicantNumber:'DEMO-002',applicantName:people[1].name,subjectNumber:'DEMO-002',route:['DEMO-001','DEMO-004']};
  return {...initial,people,org,legacyAttendanceNumber:'DEMO-001',roles:['部長','課長','主任'],requestTypes:templates,
    routeTeams:[{name:'運営サポート係',members:['DEMO-007','DEMO-008']}],
    events:[
      {title:'企画チーム定例',scope:'企画部',category:'会議',date:today,start:'10:00',end:'10:45'},
      {title:'月次報告の作成',scope:'person:DEMO-001',category:'業務',date:today,start:'13:30',end:'14:45'},
      {title:'午後休暇',scope:'person:DEMO-005',category:'休暇',date:today,start:'13:00',end:'17:00'}
    ],
    posts:[
      {title:'年末の館内点検について',body:'共有スペースの点検を行います。終了後に備品を元の位置へお戻しください。',date:today,department:'総務部',authorNumber:'DEMO-003'},
      {title:'社内勉強会の参加確認',body:'参加可否を回答してください。',date:today,department:'企画部',authorNumber:'DEMO-001',responseRequired:true,
        responses:[{number:'DEMO-002',reading:'既読',attendance:'参加'},{number:'DEMO-003',reading:'保留'}]},
      {title:'企画部の月次資料について',body:'月次レビューに向けて資料を確認してください。',date:today,department:'企画部',audience:{mode:'指定部署',targets:['企画部']}}
    ],
    bookings:[
      {title:'企画会議',room:'会議室 A',date:today,start:'10:00',end:'10:45',status:'確定',applicantNumber:'DEMO-001',registrant:people[0].name,user:'企画部'},
      {title:'面談',room:'会議室 B',date:today,start:'13:00',end:'14:00',status:'申請中',applicantNumber:'DEMO-003',registrant:people[2].name,user:'総務部'}
    ],
    requests:[pending,forApproval,request('共有備品の更新','承認済み','共有スペースの備品を更新します。'),
      request('追加印刷の依頼','却下','追加印刷を依頼します。'),
      {...request('セミナー開催案','保存中','日程確認後に申請します。'),route:[],draftInput:{subjectNumber:'DEMO-001',requestDepartment:'企画部',kindCategory:'総務',kindIndex:'0',routeIndex:'0'}}],
    attendance:{[today]:{in:'08:55',out:'17:30'}},
    todos:[{title:'月次レビュー資料を確認',due:today,priority:'高',repeat:'単発',done:false,ownerNumber:'DEMO-001',createdAt:1},
      {title:'チームの進捗をまとめる',due:today,priority:'中',repeat:'毎週',done:false,ownerNumber:'DEMO-001',createdAt:2}]
  };
}
function blankWorkspace(){
  return {attendance:{},org:[],events:[],posts:[],bookings:[],requests:[],people:[],facilities:[],facilityGroups:[],roles:[],requestTypes:[],requestCategories:[],routeTeams:[],todos:[],registrationPermissions:[],scheduleCategories:['その他'],scheduleColors:{},timetables:{'高校':[],'大学':[]},route:''};
}
const freshWorkspace=()=>profileMode==='blank'?blankWorkspace():profileMode==='demo'?sampleWorkspace():initial;
let data = JSON.parse(localStorage.getItem(dbKey) || 'null') || freshWorkspace();
data.facilities ??= initialFacilities;
data.facilityGroups ??= [...new Set(data.facilities.map(f=>f.building))];
data.requestTypes ??= [
  {category:'総務',name:'一般起案',routes:[{name:'標準ルート',department:'企画部',approvers:data.route}]},
  {category:'総務',name:'備品購入',routes:[{name:'標準ルート',department:'企画部',approvers:data.route}]}
];
data.requestCategories ??= [...new Set(data.requestTypes.map(type=>type.category))];
const facilityRecord = name => data.facilities.find(f=>f.name===name);
const facilityBuilding = name => facilityRecord(name)?.building||'';
const facilityNames = () => data.facilities.map(f=>f.name);
const splitNames = raw => [...new Set(raw.split(/[、,，\n]+/).map(v=>v.trim()).filter(Boolean))];
const peopleKey = person => person ? 'person:'+person.number : '全社';
data.people ??= [...new Set(data.org.flatMap(r=>splitNames(r.members||'')))].map((name,i)=>({name,number:'DEMO-'+String(i+1).padStart(3,'0')}));
data.roles ??= [];
data.registrationPermissions ??= [];
data.todos ??= [];
data.timetables ??= {
  '高校':[{label:'1限',start:'08:50',end:'09:40'},{label:'2限',start:'09:50',end:'10:40'},{label:'3限',start:'10:50',end:'11:40'}],
  '大学':[{label:'1限',start:'09:00',end:'10:30'},{label:'2限',start:'10:40',end:'12:10'},{label:'3限',start:'13:00',end:'14:30'}]
};
let availability;
let facilityTab='schedule';
const bookingStatus = b => b.status||'確定';
const blocksBooking = b => bookingStatus(b)!=='却下';
const roomIsFree = (room,day,start,end) => !data.bookings.some(b=>blocksBooking(b)&&b.room===room&&b.date===day&&start<b.end&&end>b.start);
data.routeTeams ??= [];
data.bulkApprovalSettings ??= [];
data.roleRanks ??= data.roles.map((role,index)=>({role,rank:index+1}));
const rankOf = role => data.roleRanks.find(r=>r.role===role)?.rank ?? 99999;
const orderedRoles = () => [...data.roles].sort((a,b)=>rankOf(a)-rankOf(b)||a.localeCompare(b,'ja'));
for(const organization of data.org){
  organization.assignments ??= (organization.memberNumbers ?? data.people.filter(p=>splitNames(organization.members||'').includes(p.name)).map(p=>p.number)).map(number=>({number,role:''}));
}
const affiliation = (organization,number) => organization.assignments.find(a=>a.number===number);
const departmentsFor = number => data.org.filter(o=>affiliation(o,number));
const personLabel = p => p.name+'（'+p.number+'）';
const scopeLabel = scope => {
  const person=data.people.find(p=>peopleKey(p)===scope || p.name===scope);
  return person ? personLabel(person) : scope;
};
let page = 0, scheduleFilter = 'すべて', categoryFilter = 'すべて', facilityFilter = 'すべて', submit;
data.scheduleCategories ??= [...new Set(['会議','業務','休暇','その他',...data.events.map(event=>event.category).filter(Boolean)])];
const schedulePalette=[['青','#2563eb'],['水色','#0891b2'],['緑','#08796d'],['黄','#a16207'],['橙','#9a4b09'],['赤','#be3149'],['グレー','#59677e']];
const defaultScheduleColors={'会議':'#2563eb','業務':'#08796d','休暇':'#9a4b09','その他':'#59677e'};
data.scheduleColors ??= {};
let showScheduleSettings=false;
function scheduleColor(category){
  const color=Object.hasOwn(data.scheduleColors,category)?data.scheduleColors[category]:'';
  return /^#[0-9a-f]{6}$/i.test(color)?color:(Object.hasOwn(defaultScheduleColors,category)?defaultScheduleColors[category]:defaultScheduleColors['その他']);
}
function scheduleColorStyle(category){
  return ' style="--schedule-color:'+scheduleColor(category)+'"';
}
function scheduleCategoryEditor(index){
  if(!isAdmin)return;
  const previous=data.scheduleCategories[index];
  const current=scheduleColor(previous||'会議');
  const selected=schedulePalette.some(([,color])=>color.toLowerCase()===current.toLowerCase())?current.toLowerCase():schedulePalette[0][1];
  const colors='<fieldset><legend>区分の色</legend><div class="schedule-swatches">'+schedulePalette.map(([label,color])=>
    '<label><input type="radio" name="scheduleColor" value="'+color+'" '+(color===selected?'checked':'')+' required><span style="--schedule-color:'+color+'" aria-hidden="true"></span>'+label+'</label>').join('')+'</div></fieldset>';
  const name=previous==='その他'?'<p class="muted">区分：その他</p>':input('区分名','name',previous);
  editor(previous?'予定区分を編集':'予定区分を追加',name+colors,r=>{
    const next=previous==='その他'?previous:r.name;
    if(!next||next==='すべて'||data.scheduleCategories.some((category,i)=>category===next&&i!==index))throw Error('別の区分名を入力してください。');
    if(!schedulePalette.some(([,color])=>color===r.scheduleColor))throw Error('用意された色から選択してください。');
    if(previous){
      data.scheduleCategories[index]=next;
      if(previous!==next){
        for(const event of data.events)if(event.category===previous)event.category=next;
        if(categoryFilter===previous)categoryFilter=next;
        delete data.scheduleColors[previous];
      }
    }else data.scheduleCategories.push(next);
    data.scheduleColors={...data.scheduleColors,[next]:r.scheduleColor};
  });
}
function scheduleCategorySettings(){
  if(!isAdmin||!showScheduleSettings)return '';
  return section('区分・色設定',btn('区分を追加','schedule-category','primary'),list(data.scheduleCategories,(category,i)=>
    item(category,'','<span class="tag schedule-category"'+scheduleColorStyle(category)+'>'+esc(schedulePalette.find(([,color])=>color===scheduleColor(category))?.[0]||'現在の色')+'</span>'+btn('編集','schedule-category:'+i))));
}
const displayModes = {4:'list',6:'timeline'};
// Site access is limited to the owner, who administers this workspace.
// This demo only changes data in the visitor's browser.
const isAdmin = true;
const currentPerson = () => data.people.find(p=>p.number===data.legacyAttendanceNumber)||data.people.find(p=>p.name===me)||data.people[0];
const attendanceTypes=['休暇申請','代休申請','欠勤申請','残業実績申請','各種申請','勤務実績申請'];
data.legacyAttendanceNumber ??= data.people.find(p=>p.name===me)?.number;
let attendancePerson = data.legacyAttendanceNumber || data.people[0]?.number;
let boardQuery='', boardDepartment='すべて', boardSort='新しい順', personQuery='';
let selectedPost, selectedRequest;
let requestListMode='applications', applicationStatus='申請中', approvalCategory='すべて';
const bulkRequestSelection=new Set();
let boardReadFilter='すべて', boardMode='published', todoFilter='未完了';
const boardPreviewUrls=[], requestPreviewUrls=[];
const months = {1:date().slice(0,7),4:date().slice(0,7),6:date().slice(0,7)};
const navigationOrder=[0,1,2,7,3,4,5,6,12,...(isAdmin?[10,11]:[])];
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const save = () => {localStorage.setItem(dbKey,JSON.stringify(data)); render();};
const btn = (label, action, style='ghost', disabled=false) => '<button class="'+style+'" data-action="'+esc(action)+'" '+(disabled?'disabled':'')+'>'+esc(label)+'</button>';
const tag = label => '<span class="tag">'+esc(label)+'</span>';
const list = (rows, fn) => rows.length ? rows.map(fn).join('') : '<p class="empty">表示する項目はありません。</p>';
const item = (title, sub='', extra='', titleAction='') => '<div class="item"><div class="row"><div class="item-line"><strong title="'+esc(title)+'">'+(titleAction?btn(title,titleAction,'item-title-link'):esc(title))+'</strong>'+(sub?'<p class="muted" title="'+esc(sub)+'">'+esc(sub)+'</p>':'')+'</div>'+extra+'</div></div>';
const section = (title, actions, content, pageLink) => '<section class="card list"><div class="row section-header"><h2>'+(pageLink===undefined?title:btn(title,'page:'+pageLink,'section-title-link'))+'</h2><div class="actions">'+actions+'</div></div>'+content+'</section>';
const go = (label,n) => btn(label,'page:'+n);
function attendanceSummary(){
  const pending=data.requests.filter(r=>r.attendance?.number===attendancePerson&&r.status==='承認待ち').length;
  return section('出退勤・休暇申請','',item('承認待ち',pending+'件')+(registrationAllowed('attendance')?btn('休暇を申請','attendance:0','primary'):''),1);
}
function monthControls(){
  const [year,month]=months[page].split('-').map(Number);
  return '<div class="row calendar-toolbar"><strong>'+year+'年'+month+'月</strong><div class="actions">'+btn('前月','month:-1')+btn('今月','month:0')+btn('翌月','month:1')+'</div></div>';
}
function attendanceView(){
  const [year,month]=months[1].split('-').map(Number);
  const requests=data.requests.filter(r=>r.attendance?.number===attendancePerson);
  const records=Array.from({length:new Date(Date.UTC(year,month,0)).getUTCDate()},(_,i)=>{
    const day=i+1;
    const key=months[1]+'-'+String(day).padStart(2,'0');
    const weekday=new Date(Date.UTC(year,month-1,day)).getUTCDay();
    const matches=requests.filter(({attendance:a})=>a.from<=key&&key<=a.to);
    const work=matches.find(r=>r.attendance.type==='勤務実績申請'&&r.status==='承認済み');
    const legacy=attendancePerson===data.legacyAttendanceNumber?data.attendance?.[key]:null;
    const hours=work?.attendance;
    return '<tr class="'+([0,6].includes(weekday)?'weekend':'')+'"><th scope="row">'+day+'日（'+'日月火水木金土'[weekday]+'）</th><td>'+esc(hours?.start||legacy?.in||'—')+'</td><td>'+esc(hours?.end||legacy?.out||'—')+'</td><td>'+matches.map(r=>'<span class="table-status">'+tag(r.attendance.type+' · '+r.status)+'</span>').join('')+'</td></tr>';
  }).join('');
  const forms=registrationAllowed('attendance')?attendanceTypes.map((type,i)=>btn(type,'attendance:'+i)).join(''):'<p class="muted">申請の登録権限がありません。</p>';
  return section('申請する','', '<div class="actions application-actions">'+forms+'</div>')+
    section('個人別月間表',tag('打刻連携：未接続')+'<select id="attendancePerson" class="filter" aria-label="対象者">'+options(data.people.map(p=>p.number),attendancePerson,n=>personLabel(data.people.find(p=>p.number===n)))+'</select>',monthControls()+'<div class="table-scroll"><table class="attendance-table"><thead><tr><th scope="col">日付</th><th scope="col">出勤</th><th scope="col">退勤</th><th scope="col">申請・承認状況</th></tr></thead><tbody>'+records+'</tbody></table></div>');
}
function attendanceForm(index){
  if(!registrationAllowed('attendance'))return;
  const type=attendanceTypes[index];
  const timed=type==='残業実績申請'||type==='勤務実績申請';
  const personField=select('対象者','number',data.people.filter(p=>registrationAllowed('attendance',peopleKey(p))).map(p=>p.number),attendancePerson,n=>personLabel(data.people.find(p=>p.number===n)));
  const dates=timed?input('対象日','from',date(),'date')+input('開始時刻','start','09:00','time')+input('終了時刻','end','18:00','time')
    :input('開始日','from',date(),'date')+input('終了日','to',date(),'date');
  editor(type,personField+dates+(type==='各種申請'?titleField:'')+area('理由・備考','body')+routeField(),r=>{
    requireRegistration('attendance',peopleKey(data.people.find(p=>p.number===r.number)));
    if(timed)recordPeriod(r);
    if(r.to&&r.to<r.from)throw Error('終了日は開始日以降にしてください。');
    const route=splitNames(r.route);
    if(!route.length)throw Error('承認者を入力してください。');
    const name=personLabel(data.people.find(p=>p.number===r.number));
    const to=r.to||r.from;
    const period=r.from+(to!==r.from?' 〜 '+to:'')+(timed?' '+r.start+'–'+r.end:'');
    data.requests.unshift({title:type+' · '+(r.title||name),body:name+'　'+period+'\n'+r.body,applicantNumber:currentPerson()?.number,applicantName:currentPerson()?.name,route,step:0,status:'承認待ち',
      attendance:{type,number:r.number,from:r.from,to,start:r.start,end:r.end}});
    attendancePerson=r.number;
    months[1]=r.from.slice(0,7);
  });
}
const normalize = value => String(value||'').normalize('NFKC').toLocaleLowerCase('ja').trim();
const matchesQuery = (query,content) => normalize(query).split(/\s+/).every(word=>normalize(content).includes(word));
function searchField(id,label,value){
  return '<label class="search-field">'+label+'<input type="search" id="'+id+'" value="'+esc(value)+'"></label>';
}
const departmentOf = post => post.department||'未分類';
const localDateTime = timestamp => new Date(timestamp+9*3600000).toISOString().slice(0,16);
const postTime = value => value?Date.parse(value+':00+09:00'):undefined;
const displayPostTime = timestamp => localDateTime(timestamp).replace('T',' ');
function postState(post,now=Date.now()){
  if(post.withdrawnAt)return '取り下げ済';
  if(post.publishEnd!==undefined&&post.publishEnd<=now)return '公開終了';
  if(post.publishStart>now)return '予約中';
  return '公開中';
}
const canManagePost = post => !!post&&(post.authorNumber?post.authorNumber===currentPerson()?.number:isAdmin);
const canOpenPost = post => boardMode==='managed'?canManagePost(post):canSeePost(post);
function canSeePost(post,person=currentPerson()){
  if(!post||postState(post)!=='公開中')return false;
  const audience=post.audience;
  if(!audience||audience.mode==='全社')return true;
  if(!person)return false;
  if(post.authorNumber===person.number)return true;
  return inPostAudience(post,person);
}
function inPostAudience(post,person){
  const audience=post.audience;
  if(!person)return false;
  if(!audience||audience.mode==='全社')return true;
  if(audience.mode==='指定個人')return audience.targets.includes(person.number);
  if(audience.mode==='指定部署')return departmentsFor(person.number).some(o=>audience.targets.includes(o.title));
  return false;
}
function audienceLabel(post){
  const audience=post.audience;
  if(!audience||audience.mode==='全社')return '全社';
  return audience.targets.map(value=>audience.mode==='指定個人'?participantLabel(value):value).join('、');
}
const postBackgrounds={'白':'#ffffff','淡い青':'#edf5ff','淡い紫':'#f2edff','淡い緑':'#ecf8ef','淡い黄':'#fff8db','淡い桃':'#fff0f4'};
const postInk={'標準':'#17233e','青':'#244da0','紫':'#633aac','赤':'#aa294a','緑':'#226044'};
const inlineImageTypes={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp'};
const inlineImagePattern=/^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/]+=*$/;
function sanitizePostBody(html){
  const source=document.createElement('template');
  source.innerHTML=html;
  const clean=document.createElement('div');
  const tags=new Set(['B','STRONG','I','EM','U','S','STRIKE','SPAN','DIV','P','H3','H4','H5','BR','UL','OL','LI','IMG','FONT','TABLE','THEAD','TBODY','TFOOT','TR','TH','TD']);
  const walk=(nodes,target)=>{
    for(const node of nodes){
      if(node.nodeType===3){target.append(document.createTextNode(node.textContent));continue;}
      if(node.nodeType!==1||['SCRIPT','STYLE','IFRAME','OBJECT','SVG','MATH'].includes(node.tagName))continue;
      if(node.tagName==='SPAN'&&node.hasAttribute('data-inline-pdf')){
        const bytes=node.getAttribute('data-inline-pdf');
        if(!/^JVBER[A-Za-z0-9+/]*={0,2}$/.test(bytes)||bytes.length>2000000)continue;
        const marker=document.createElement('span');
        marker.className='inline-pdf';marker.dataset.inlinePdf=bytes;marker.textContent=node.textContent.slice(0,180);
        target.append(marker);continue;
      }
      if(!tags.has(node.tagName)){walk(node.childNodes,target);continue;}
      if(node.tagName==='IMG'){
        const src=node.getAttribute('src')||'';
        if(!inlineImagePattern.test(src))continue;
        const image=document.createElement('img');
        image.src=src;
        image.alt=node.getAttribute('alt')||'本文画像';
        target.append(image);continue;
      }
      const element=document.createElement(node.tagName==='FONT'?'span':node.tagName.toLowerCase());
      const color=(node.style.color||node.getAttribute('color')||'').trim();
      if(/^(#[0-9a-f]{3,8}|rgb\([0-9 ,]+\))$/i.test(color))element.style.color=color;
      if(/^(bold|[6-9]00)$/i.test(node.style.fontWeight))element.style.fontWeight='bold';
      if(node.style.fontStyle==='italic')element.style.fontStyle='italic';
      if(/^(underline|line-through)( (underline|line-through))?$/.test(node.style.textDecorationLine))element.style.textDecorationLine=node.style.textDecorationLine;
      walk(node.childNodes,element);
      target.append(element);
    }
  };
  walk(source.content.childNodes,clean);
  return clean;
}
function postSwatches(id,label,palette){
  const choices=Object.entries(palette);
  return '<div class="swatch-palette" role="group" aria-label="'+label+'" id="'+id+'" data-color="'+choices[0][0]+'"><span>'+label+'</span><div class="swatch-options">'+
    choices.map(([name,color],index)=>'<button type="button" class="color-swatch" data-swatch="'+name+'" style="--swatch:'+color+'" title="'+name+'" aria-label="'+name+'" aria-pressed="'+(index===0)+'"></button>').join('')+
    '</div></div>';
}
function bindPostSwatches(id,palette,remember,apply){
  const group=q(id);
  const buttons=[...group.querySelectorAll('button')];
  for(const button of buttons){
    button.onmousedown=remember;
    button.onclick=()=>{
      const name=button.dataset.swatch;
      group.dataset.color=name;
      for(const option of buttons)option.setAttribute('aria-pressed',String(option===button));
      apply(palette[name]);
    };
  }
}
function bodyGrid(rows,columns){
  const cells='<td><br></td>'.repeat(columns);
  return '<table><tbody>'+('<tr>'+cells+'</tr>').repeat(rows)+'</tbody></table><p><br></p>';
}
function postRichFields(isPost=true){
  const dimensions=options(['2','3','4','5'],'3');
  const grid='<div class="body-grid-controls"><label>行<select id="bodyGridRows" aria-label="表の行数">'+dimensions+'</select></label><label>列<select id="bodyGridCols" aria-label="表の列数">'+dimensions+'</select></label><button type="button" class="ghost" id="insertBodyGrid">表を挿入</button></div>';
  const formatButtons=[['bold','太字'],['italic','斜体'],['underline','下線'],['strikeThrough','取り消し線'],['insertUnorderedList','箇条書き'],['insertOrderedList','番号付き']];
  return '<div class="post-editor"><label id="postBodyLabel">本文</label><div class="post-toolbar" aria-label="本文の書式">'+
    '<label>段落<select id="postHeading" aria-label="見出しスタイル">'+
    options(isPost?['本文','中見出し','小見出し']:['本文','大見出し','中見出し','小見出し'])+'</select></label>'+
    formatButtons.map(([command,label])=>'<button type="button" class="ghost" data-post-format="'+command+'">'+label+'</button>').join('')+
    grid+(isPost?postSwatches('postInk','文字色',postInk)+postSwatches('postBackground','背景色',postBackgrounds):'')+
    '<button class="ghost" type="button" id="postInsertImage">本文に画像・PDFを挿入</button><input type="file" id="postInlineImage" accept=".png,.jpg,.jpeg,.gif,.webp,.pdf" hidden>'+'</div>'+
    '<div id="postBodyEditor" class="post-rich-body" role="textbox" aria-multiline="true" aria-required="true" aria-labelledby="postBodyLabel" contenteditable="true"></div></div>';
}
function bindPostRichEditor(isPost=true){
  const body=q('postBodyEditor');
  let savedRange;
  const remember=()=>{
    const selection=window.getSelection();
    if(selection?.rangeCount&&body.contains(selection.getRangeAt(0).commonAncestorContainer))savedRange=selection.getRangeAt(0).cloneRange();
  };
  body.onmouseup=remember;
  body.onkeyup=remember;
  body.onblur=remember;
  const restore=()=>{
    body.focus();
    const selection=window.getSelection();
    const range=savedRange||document.createRange();
    if(!savedRange){range.selectNodeContents(body);range.collapse(false);}
    selection.removeAllRanges();selection.addRange(range);
  };
  const format=(command,value)=>{
    restore();
    document.execCommand(command,false,value);
    remember();
  };
  for(const button of q('form').querySelectorAll('[data-post-format]')){
    button.onmousedown=remember;
    button.onclick=()=>format(button.dataset.postFormat);
  }
  const headingBlocks={'本文':'p','大見出し':'h3','中見出し':'h4','小見出し':'h5'};
  q('postHeading').onpointerdown=remember;
  q('postHeading').onchange=e=>{
    format('formatBlock',headingBlocks[e.target.value]);
    e.target.value='本文';
  };
  body.onpaste=e=>{
    e.preventDefault();
    document.execCommand('insertText',false,e.clipboardData.getData('text/plain'));
    remember();
  };
  body.ondrop=e=>e.preventDefault();
  q('insertBodyGrid').onmousedown=remember;
  q('insertBodyGrid').onclick=()=>{
    const rows=Number(q('bodyGridRows').value),columns=Number(q('bodyGridCols').value);
    if(![rows,columns].every(n=>Number.isInteger(n)&&n>=2&&n<=5))return;
    format('insertHTML',bodyGrid(rows,columns));
  };
  if(isPost){
  bindPostSwatches('postInk',postInk,remember,color=>format('foreColor',color));
  bindPostSwatches('postBackground',postBackgrounds,remember,color=>{body.style.backgroundColor=color;});
  }
  const imageInput=q('postInlineImage');
  q('postInsertImage').onclick=()=>imageInput.click();
  imageInput.onchange=async()=>{
    const file=imageInput.files[0];
    imageInput.value='';
    if(!file)return;
    try{
      const extension=file.name.split('.').pop().toLowerCase();
      const type=extension==='pdf'?'application/pdf':inlineImageTypes[extension];
      if(!type||file.size>1500000)throw Error('PDFまたはPNG・JPEG・GIF・WebP（1.5 MB以下）を選択してください。');
      const content=await new Promise((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(reader.result.split(',')[1]);
        reader.onerror=()=>reject(Error('画像を読み込めませんでした。'));
        reader.readAsDataURL(file);
      });
      if(!q('dialog').open||q('postBodyEditor')!==body)return;
      restore();
      const range=window.getSelection().getRangeAt(0);
      const pdf=type==='application/pdf';
      if(pdf&&!content.startsWith('JVBER'))throw Error('PDF形式を確認してください。');
      const image=document.createElement(pdf?'span':'img');
      if(pdf){image.dataset.inlinePdf=content;image.className='inline-pdf';image.textContent=file.name;}
      else{image.src='data:'+type+';base64,'+content;image.alt=file.name;}
      range.deleteContents();range.insertNode(image);range.setStartAfter(image);range.collapse(true);
      const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
      remember();
      q('error').textContent='';
    }catch(error){q('error').textContent=error.message;}
  };
}
function bodyMediaBytes(body){
  return [...body.querySelectorAll('img,[data-inline-pdf]')].reduce((sum,node)=>sum+Math.floor((node.dataset.inlinePdf||node.src.split(',')[1]).length*3/4),0);
}
function mountInlinePdfs(body,urls){
  for(const marker of body.querySelectorAll('[data-inline-pdf]')){
    const frame=attachmentElement({name:marker.textContent,type:'application/pdf',base64:marker.dataset.inlinePdf},urls);
    marker.replaceChildren(frame);
  }
}
function postEditor(previous,repost=false){
  if(previous&&!canManagePost(previous))return;
  const departments=['全社',...data.org.map(o=>o.title)].filter(name=>registrationAllowed('post',name));
  const modes=['全社','指定部署','指定個人'];
  const audience=previous?.audience;
  const chosenPeople=new Set(audience?.mode==='指定個人'?audience.targets:[]);
  const oldAttachments=previous?attachmentsFor(previous):[];
  const retainedState=previous&&!repost&&['取り下げ済','公開終了'].includes(postState(previous));
  const defaultScheduled=!repost&&previous&&postState(previous)==='予約中';
  const timeMode=defaultScheduled?'予約公開':'即時公開';
  const departmentChecks=data.org.map(o=>'<label class="member"><input type="checkbox" name="audienceDepartment" value="'+esc(o.title)+'" '+(audience?.mode==='指定部署'&&audience.targets.includes(o.title)?'checked':'')+'>'+esc(o.title)+'</label>').join('');
  editor(repost?'お知らせを再投稿':previous?'お知らせを修正':'お知らせを投稿',input('件名','title',previous?.title)+'<div class="form-inline">'+select('投稿部署','department',departments,previous?.department||boardDepartment)+select('公開範囲','audienceMode',modes,audience?.mode)+select('要回答','responseMode',['不要','要回答'],previous?.responseRequired?'要回答':'不要')+'</div>'+
    '<fieldset id="audienceDepartments" hidden><legend>公開する部署</legend><div class="member-list">'+departmentChecks+'</div></fieldset>'+
    '<fieldset id="audiencePeople" hidden><legend>公開する個人</legend>'+searchField('audiencePersonSearch','氏名・社内番号で検索','')+
      '<p id="audiencePersonCount" class="muted" role="status"></p><div id="audiencePersonResults" class="member-list"></div></fieldset>'+
    (retainedState?'<p class="muted">現在の状態を保ったまま修正します。もう一度公開するには再投稿を選択してください。</p>':'<div class="form-inline">'+select('公開方法','publishMode',['即時公開','予約公開'],timeMode)+
    '<label id="publishStartField" hidden>公開開始（日本時間）<input type="datetime-local" name="publishStart" value="'+(defaultScheduled?localDateTime(previous.publishStart):'')+'"></label>'+
    '<label>公開終了（任意・日本時間）<input type="datetime-local" name="publishEnd" value="'+(previous?.publishEnd&&!repost?localDateTime(previous.publishEnd):'')+'"></label></div>')+
    postRichFields()+(oldAttachments.length?'<p class="muted">登録済み添付：'+esc(oldAttachments.map(file=>file.name).join('、'))+'</p>':'')+attachmentField,async(r,formData)=>{
    requireRegistration('post',r.department);
    if(!departments.includes(r.department)||!modes.includes(r.audienceMode))throw Error('投稿部署と公開範囲を選択してください。');
    const targets=r.audienceMode==='指定部署'?formData.getAll('audienceDepartment').filter(name=>data.org.some(o=>o.title===name))
      :r.audienceMode==='指定個人'?[...chosenPeople]:[];
    if(r.audienceMode!=='全社'&&!targets.length)throw Error('公開先を1件以上選択してください。');
    const now=Date.now();
    const scheduled=r.publishMode==='予約公開';
    const start=retainedState?(previous.publishStart??0):scheduled?postTime(r.publishStart):previous&&!repost&&postState(previous)==='公開中'?(previous.publishStart??0):now;
    const end=retainedState?previous.publishEnd:postTime(r.publishEnd);
    if(scheduled&&(!Number.isFinite(start)||start<=now))throw Error('予約公開には現在より後の公開開始日時を指定してください。');
    if(!retainedState&&end!==undefined&&(!Number.isFinite(end)||end<=Math.max(start,now)))throw Error('公開終了には公開開始と現在より後の日時を指定してください。');
    const clean=sanitizePostBody(q('postBodyEditor').innerHTML);
    const body=clean.textContent.trim();
    if(!body&&!clean.querySelector('img,table,[data-inline-pdf]'))throw Error('本文、表、または本文画像を入力してください。');
    const inlineBytes=bodyMediaBytes(clean);
    const attachmentBytes=formData.getAll('attachment').reduce((sum,file)=>sum+file.size,0)+oldAttachments.reduce((sum,file)=>sum+Math.floor(file.base64.length*3/4),0);
    if(inlineBytes+attachmentBytes>2000000)throw Error('本文画像と添付資料は合計2 MBまでです。');
    const fresh=await readAttachments(formData);
    const samePublication=previous&&!repost&&!scheduled&&postState(previous)==='公開中';
    const post={title:r.title,body,bodyHtml:clean.innerHTML,background:q('postBackground').dataset.color,department:r.department,audience:{mode:r.audienceMode,targets:[...new Set(targets)]},
      authorNumber:previous?.authorNumber||currentPerson()?.number,date:samePublication||retainedState?previous.date:localDateTime(start).slice(0,10),
      responseRequired:r.responseMode==='要回答',responses:r.responseMode==='要回答'&&!repost?(previous?.responses||[]):[],
      createdAt:samePublication||retainedState?previous.createdAt:new Date(start).toISOString(),publishStart:start,publishEnd:end,attachments:[...oldAttachments,...fresh],read:samePublication?previous.read:true};
    // Fix a withdrawn notice without making it public again.
    if(previous?.withdrawnAt&&!repost)post.withdrawnAt=previous.withdrawnAt;
    if(previous&&data.posts.includes(previous))data.posts[data.posts.indexOf(previous)]=post;
    else data.posts.unshift(post);
    selectedPost=post;
    boardMode=postState(post)==='公開中'?'published':'managed';
    boardReadFilter='すべて';boardDepartment='すべて';boardQuery='';
  },'wide post-compose');
  const schedule=q('form').elements.publishMode;
  if(schedule){
    schedule.onchange=()=>{
      const scheduled=schedule.value==='予約公開';
      q('publishStartField').hidden=!scheduled;
      q('form').elements.publishStart.required=scheduled;
      q('form').elements.publishStart.disabled=!scheduled;
    };
    schedule.onchange();
  }
  if(previous){
    const body=q('postBodyEditor');
    if(previous.bodyHtml)body.append(...sanitizePostBody(previous.bodyHtml).childNodes);
    else body.textContent=previous.body||'';
    const background=q('postBackground');
    if(Object.hasOwn(postBackgrounds,previous.background)){
      background.dataset.color=previous.background;
      body.style.backgroundColor=postBackgrounds[previous.background];
      for(const button of background.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.swatch===previous.background));
    }
  }
  const mode=q('form').elements.audienceMode;
  const search=q('audiencePersonSearch');
  const results=q('audiencePersonResults');
  const status=q('audiencePersonCount');
  let resultLabel='氏名または社内番号を入力してください。';
  const updateStatus=()=>{status.textContent=resultLabel+' · '+chosenPeople.size+'名選択中';};
  search.oninput=()=>{
    const query=search.value.trim();
    const matches=query?data.people.filter(p=>matchesQuery(query,personLabel(p))):[];
    results.innerHTML=matches.map(p=>'<label class="member"><input type="checkbox" value="'+esc(p.number)+'" '+(chosenPeople.has(p.number)?'checked':'')+'>'+esc(personLabel(p))+'</label>').join('');
    resultLabel=query?(matches.length?matches.length+'件表示':'一致する個人がいません。'):'氏名または社内番号を入力してください。';
    updateStatus();
  };
  results.onchange=e=>{
    const checkbox=e.target;
    if(checkbox.checked)chosenPeople.add(checkbox.value);else chosenPeople.delete(checkbox.value);
    updateStatus();
  };
  updateStatus();
  mode.onchange=()=>{
    q('audienceDepartments').hidden=mode.value!=='指定部署';
    q('audiencePeople').hidden=mode.value!=='指定個人';
  };
  mode.onchange();
  bindPostRichEditor();
}
function boardResults(){
  const records=data.posts.filter(r=>canOpenPost(r)&&(boardMode==='managed'||r===selectedPost||boardReadFilter==='すべて'||(r.read?'既読':'未読')===boardReadFilter)&&(boardDepartment==='すべて'||departmentOf(r)===boardDepartment)&&matchesQuery(boardQuery,r.title+' '+r.body));
  records.sort((a,b)=>{
    const newest=(b.createdAt||b.date).localeCompare(a.createdAt||a.date)||data.posts.indexOf(a)-data.posts.indexOf(b);
    return boardSort==='古い順' ? -newest : newest;
  });
  if(!records.includes(selectedPost))selectedPost=undefined;
  return list(records,r=>'<button type="button" class="board-post '+(r===selectedPost?'selected':'')+'" aria-pressed="'+(r===selectedPost)+'" data-action="board-post:'+data.posts.indexOf(r)+'"><strong>'+esc(r.title)+' '+tag(boardMode==='managed'?postState(r):r.read?'既読':'未読')+'</strong><span>'+esc(r.date+'　'+departmentOf(r))+(attachmentsFor(r).length?'　添付 '+attachmentsFor(r).length+'件':'')+'</span></button>');
}
function boardView(){
  const departments=[...new Set(['全社',...data.org.map(r=>r.title),...data.posts.filter(r=>canOpenPost(r)).map(departmentOf)])];
  const controls='<div class="search-controls">'+(boardMode==='managed'?'':filter('boardReadFilter','既読状態',['すべて','未読','既読'],boardReadFilter))+searchField('boardQuery','件名・本文を検索',boardQuery)+filter('boardDepartment','投稿部署',['すべて',...departments],boardDepartment)+'<select id="boardSort" class="filter" aria-label="日付順">'+options(['新しい順','古い順'],boardSort)+'</select></div>';
  return section('お知らせ',btn('公開中','board-mode:published',boardMode==='published'?'primary':'ghost')+btn('投稿管理','board-mode:managed',boardMode==='managed'?'primary':'ghost')+(registrationAllowed('post')?btn('投稿する','new:post','primary'):''),controls+'<div class="board-layout"><div id="boardResults" tabindex="0" aria-label="投稿一覧">'+boardResults()+'</div><article id="boardDetail" tabindex="0" aria-label="投稿内容"></article></div>');
}
function clearBoardPreviews(){
  for(const url of boardPreviewUrls)URL.revokeObjectURL(url);
  boardPreviewUrls.length=0;
}
function renderBoardDetail(){
  clearBoardPreviews();
  const detail=q('boardDetail');
  if(!detail)return;
  if(!canOpenPost(selectedPost)){detail.innerHTML='<p class="empty">一覧から投稿を選択してください。</p>';return;}
  const post=selectedPost;
  const state=postState(post);
  const index=data.posts.indexOf(post);
  const management=canManagePost(post)?btn('修正','edit-post:'+index)+(['取り下げ済','公開終了'].includes(state)?btn('再投稿','repost:'+index):btn('取り下げ','withdraw-post:'+index,'danger')):'';
  const period=post.publishStart||post.publishEnd?'<p class="muted">'+esc('公開期間　'+(post.publishStart?displayPostTime(post.publishStart):post.date)+' ～ '+(post.publishEnd?displayPostTime(post.publishEnd):'期限なし'))+'</p>':'';
  detail.innerHTML='<div class="row"><p class="muted">'+esc(post.date+'　'+departmentOf(post)+'　公開範囲：'+audienceLabel(post))+'</p><div class="actions">'+
    (boardMode==='published'?btn(post.read?'未読に戻す':'既読にする','toggle-read'):tag(state))+management+'</div></div>'+period+'<h2 class="post-subject">'+esc(post.title)+'</h2>';

  if(post.bodyHtml){
    const content=sanitizePostBody(post.bodyHtml);
    content.className='post-rich-body post-article-body';
    content.style.backgroundColor=Object.hasOwn(postBackgrounds,post.background)?postBackgrounds[post.background]:postBackgrounds['白'];
    mountInlinePdfs(content,boardPreviewUrls);
    detail.append(content);
  }else{
    const content=document.createElement('p');
    content.className='board-body';
    content.textContent=post.body;
    detail.append(content);
  }
  appendAttachments(detail,post,boardPreviewUrls);
  if(post.responseRequired)renderPostResponses(detail,post);
}
const responseOptions={reading:['既読','保留'],attendance:['参加','不参加']};
function renderPostResponses(detail,post){
  const section=document.createElement('section');
  const person=currentPerson(), index=data.posts.indexOf(post);
  const eligible=canSeePost(post,person)&&inPostAudience(post,person);
  const response=post.responses?.find(r=>r.number===person?.number);
  const controls=eligible?Object.entries(responseOptions).map(([key,values])=>'<div class="actions">'+values.map(value=>
    btn(value,'post-response:'+index+':'+key+':'+value,response?.[key]===value?'primary':'ghost')).join('')+'</div>').join(''):'';
  const shared=(post.responses||[]).filter(r=>inPostAudience(post,data.people.find(p=>p.number===r.number)));
  section.className='request-workflow';
  section.innerHTML='<h3>回答状況</h3><div class="actions">'+controls+'</div>'+list(shared,r=>item(participantLabel(r.number),[r.reading,r.attendance].filter(Boolean).join(' ・ ')));
  detail.append(section);
}
function recordPostResponse(post,key,value){
  const person=currentPerson();
  if(!post?.responseRequired||!canSeePost(post,person)||!inPostAudience(post,person)||!responseOptions[key]?.includes(value))return false;
  post.responses ??= [];
  let response=post.responses.find(r=>r.number===person.number);
  if(!response){response={number:person.number};post.responses.push(response);}
  response[key]=value;
  if(key==='reading')post.read=value==='既読';
  return true;
}
function attachmentsFor(record){
  return record.attachments||data.requests.find(r=>record.noticeId&&r.noticeId===record.noticeId)?.attachments||[];
}
function appendAttachments(detail,record,urls){
  const files=attachmentsFor(record);
  if(!files.length)return;
  const heading=document.createElement('h3');
  heading.textContent='添付資料';
  detail.append(heading);
  const collection=data.posts.includes(record)?'posts':'requests';
  const links=document.createElement('div');
  links.className='actions attachment-actions';
  links.innerHTML=attachmentLinks(record,collection);
  detail.append(links);
}
function requestKind(r){
  return r.attendance ? '勤怠・'+r.attendance.type : (r.notice?'お知らせ投稿 / ':'')+(r.department?r.department+' / ':'')+(r.kind ? r.kind.category+'・'+r.kind.name : '未分類');
}
function personForRoute(reference){
  const matches=data.people.filter(p=>p.name===reference);
  return data.people.find(p=>p.number===reference)||(matches.length===1?matches[0]:undefined);
}
function participantMatches(reference,person){
  return !!person&&personForRoute(reference)?.number===person.number;
}
function canSeeRequest(r,person=currentPerson()){
  if(!r||!person)return false;
  if(r.status==='保存中')return r.applicantNumber===person.number;
  const applicant=r.applicantNumber??r.attendance?.number??data.legacyAttendanceNumber;
  return applicant===person.number||r.subjectNumber===person.number||r.attendance?.number===person.number||[...r.route,...(r.viewers||[])].some(reference=>participantMatches(reference,person));
}
function canActOnRequest(r){
  if(r?.status!=='承認待ち')return false;
  const current=currentPerson();
  if(!r.routeGroups)return participantMatches(r.route[r.step],current);
  return !!current&&r.routeGroups[r.step]?.members.includes(current.number)&&!(r.stepVotes||[]).includes(current.number);
}
function approveRequest(r){
  if(!canActOnRequest(r))return;
  appendRequestLog(r,r.step===r.decisionStep?'決裁':'承認');
  if(r.routeGroups){
    r.stepVotes ??= [];
    r.stepVotes.push(currentPerson().number);
    if(r.stepVotes.length<r.routeGroups[r.step].members.length)return;
    r.stepVotes=[];
  }
  if(++r.step!==(r.routeGroups?.length??r.route.length))return;
  r.status='承認済み';
  if(r.notice){
    const now=new Date();
    const published={title:r.title,body:r.body,department:r.department,date:date(),createdAt:now.toISOString()};
    if(r.noticeId)published.noticeId=r.noticeId;
    else published.attachments=r.attachments||[];
    data.posts.unshift(published);
  }
}
const routePurposes=[['approve','承認'],['decide','決裁'],['view','閲覧']];
const routeTargetKinds=[['localRole','申請部署の役職'],['departmentRole','指定部署の役職'],['person','個人'],['unit','係・組織'],['team','登録した係']];
const isRoleTarget = entry => entry.target==='localRole'||entry.target==='departmentRole';
function routeEntries(preset){
  if(preset?.entries)return preset.entries;
  if(!preset?.roles)return [];
  const roles=(purpose,values)=>values.filter(Boolean).map(role=>({purpose,target:'localRole',role}));
  return [...roles('approve',preset.roles.approvers),...roles('decide',[preset.roles.decision]),...roles('view',preset.roles.viewers)];
}
const hasRouteEntries = preset => routeEntries(preset).some(entry=>entry.purpose!=='view');
function routeTargetLabel(entry){
  if(entry.target==='person')return participantLabel(entry.number);
  if(entry.target==='team')return entry.team+'（登録係）';
  if(entry.target==='unit')return entry.department+'（係・組織）';
  return (entry.target==='departmentRole'?entry.department:'申請部署')+' / '+entry.role;
}
function orderedRouteEntries(entries,manual){
  if(manual)return [...entries];
  const roles=entries.filter(isRoleTarget).sort((a,b)=>rankOf(b.role)-rankOf(a.role));
  let roleIndex=0;
  return entries.map(entry=>isRoleTarget(entry)?roles[roleIndex++]:entry);
}
function roleWorkflow(preset,department){
  if(!hasRouteEntries(preset))throw Error('区分・ルート設定で承認対象を登録してください。');
  if(!data.org.some(o=>o.title===department))throw Error('申請部署を選択してください。');
  const skipped=[];
  const resolved=entry=>{
    const org=data.org.find(o=>o.title===(entry.target==='localRole'?department:entry.department));
    const numbers=entry.target==='person'?[entry.number]:entry.target==='team'?(data.routeTeams.find(t=>t.name===entry.team)?.members||[]):(org?.assignments||[]).filter(a=>entry.target==='unit'||a.role===entry.role).map(a=>a.number);
    const members=[...new Set(numbers.filter(number=>data.people.some(p=>p.number===number)))];
    if(!members.length)skipped.push(routeTargetLabel(entry));
    return members;
  };
  const entries=routeEntries(preset);
  const groups=[];
  for(const entry of orderedRouteEntries(entries.filter(e=>e.purpose==='approve'),preset.manualOrder)){
    const members=resolved(entry);
    if(!members.length)continue;
    const rank=isRoleTarget(entry)?rankOf(entry.role):undefined;
    const label=routeTargetLabel(entry);
    const last=groups.at(-1);
    if(rank!==undefined&&last?.rank===rank&&!preset.manualOrder){
      last.role+='・'+label;
      last.members=[...new Set([...last.members,...members])];
    }else groups.push({role:label,rank,members});
  }
  const decisions=entries.filter(e=>e.purpose==='decide').map(entry=>({label:routeTargetLabel(entry),members:resolved(entry)})).filter(group=>group.members.length);
  const decisionStep=decisions.length?groups.length:undefined;
  if(decisions.length)groups.push({role:decisions.map(g=>g.label).join('・'),members:[...new Set(decisions.flatMap(g=>g.members))]});
  const viewers=[...new Set(entries.filter(e=>e.purpose==='view').flatMap(resolved))];
  if(!groups.length)throw Error('この申請部署では承認・決裁の担当者が一人もいません。ルートを確認してください。');
  return {groups,decisionStep,viewers,skipped};
}
const participantLabel = reference => personForRoute(reference)?.name||reference;
const applicantOf = r => r.applicantNumber??r.attendance?.number??data.legacyAttendanceNumber;
const statusesForApplications=['申請中','決裁済','却下','保存中'];
const applicationState = r => r.status==='承認済み'?'決裁済':['却下','保存中'].includes(r.status)?r.status:'申請中';
const requestCategoryOf = r => r.attendance?'勤怠':r.kind?.category||'未分類';
const bulkEnabled = () => data.bulkApprovalSettings.some(entry=>entry.number===currentPerson()?.number);
const bulkEligible = r => canActOnRequest(r)&&r.decisionStep!==r.step;
function requestListRows(){
  const person=currentPerson();
  if(!person)return [];
  return data.requests.filter(r=>{
    if(!canSeeRequest(r,person))return false;
    if(requestListMode==='applications'){
      const own=applicantOf(r)===person.number||r.subjectNumber===person.number||r.attendance?.number===person.number;
      return own&&applicationState(r)===applicationStatus;
    }
    return r.status!=='保存中'&&[...r.route,...(r.viewers||[])].some(reference=>participantMatches(reference,person))
      &&(approvalCategory==='すべて'||requestCategoryOf(r)===approvalCategory);
  });
}
function requestResults(){
  const visible=requestListRows();
  if(!visible.includes(selectedRequest))selectedRequest=visible[0];
  return list(visible,r=>{
    const index=data.requests.indexOf(r);
    const checkbox=requestListMode==='approvals'&&bulkEnabled()&&bulkEligible(r)?
      '<input type="checkbox" class="bulk-request-check" data-bulk-index="'+index+'" aria-label="'+esc(r.title+'を一括承認の対象にする')+'" '+(bulkRequestSelection.has(r)?'checked':'')+'>':'';
    const status=r.status==='承認済み'?'決裁済':r.status;
    const entry='<button type="button" class="board-post '+(r===selectedRequest?'selected':'')+'" aria-pressed="'+(r===selectedRequest)+'" data-action="request-item:'+index+'"><strong>'+esc(r.title||'無題の下書き')+'</strong><span>'+esc(requestKind(r))+'</span>'+tag(status)+'</button>';
    return '<div class="request-list-entry">'+checkbox+entry+'</div>';
  });
}
function requestView(){
  const tabs='<div class="actions request-list-tabs">'+btn('申請一覧','request-list:applications',requestListMode==='applications'?'primary':'ghost')+btn('承認一覧','request-list:approvals',requestListMode==='approvals'?'primary':'ghost')+'</div>';
  const acting=requestListMode==='approvals';
  const categories=[...new Set(['すべて',...data.requestCategories,...data.requests.filter(r=>canSeeRequest(r)).map(requestCategoryOf)])];
  const controls=acting?filter('approvalCategory','起案カテゴリ',categories,approvalCategory)+btn('一括承認設定','bulk-settings')+
    (bulkEnabled()?btn('選択分を一括承認','bulk-approve','primary',![...bulkRequestSelection].some(r=>requestListRows().includes(r)&&bulkEligible(r))):'')
    :statusesForApplications.map(status=>btn(status,'application-status:'+status,applicationStatus===status?'primary':'ghost')).join('');
  return section(acting?'承認一覧':'申請一覧',
    tabs+(isAdmin?btn('区分・ルート設定','page:9')+btn('勤怠用の既定ルート','new:route'):'')+(registrationAllowed('request')?btn('新規起案','new:request','primary'):'')+btn('CSV出力','export:requests'),
    '<div class="actions request-list-controls">'+controls+'</div><div class="board-layout"><div id="requestResults" tabindex="0" aria-label="起案一覧">'+requestResults()+'</div><article class="split-detail" id="requestDetail" tabindex="0" aria-label="起案内容"></article></div>');
}
function bulkApprovalEditor(){
  const person=currentPerson();
  if(!person)return;
  editor('一括承認設定',select('一括承認','enabled',['無効','有効'],bulkEnabled()?'有効':'無効')+
    '<p class="muted">現在の承認担当分をまとめて承認できます。決裁は個別に操作します。</p>',r=>{
    data.bulkApprovalSettings=data.bulkApprovalSettings.filter(entry=>entry.number!==person.number);
    if(r.enabled==='有効')data.bulkApprovalSettings.push({number:person.number});
    bulkRequestSelection.clear();
  });
}
function clearRequestPreviews(){
  for(const url of requestPreviewUrls)URL.revokeObjectURL(url);
  requestPreviewUrls.length=0;
}
function appendRequestLog(request,action,details=''){
  const person=currentPerson();
  request.history ??= [];
  request.history.push({name:person?.name||'不明',action,details,at:Date.now()});
}
function canReviseRequest(r){
  return r?.status==='承認待ち'&&!r.attendance&&!r.notice&&applicantOf(r)===currentPerson()?.number&&registrationAllowed('request',r.department);
}
function reviseRequest(r){
  if(!canReviseRequest(r))return;
  const existing=attachmentsFor(r);
  const files=existing.map((file,i)=>'<label class="member"><input type="checkbox" name="keepRequestFile" value="'+i+'" checked>'+esc(file.name)+'</label>').join('');
  editor('承認中の起案を修正',input('件名','title',r.title)+postRichFields(false)+(files?'<fieldset><legend>残す添付資料</legend>'+files+'</fieldset>':'')+attachmentField+
    '<label>修正理由<textarea name="revisionReason" required></textarea></label><p class="muted">保存すると承認を最初からやり直します。</p>',async(values,formData)=>{
    if(!canReviseRequest(r))throw Error('この起案は修正できません。');
    const body=sanitizePostBody(q('postBodyEditor').innerHTML);
    if(!body.textContent.trim()&&!body.querySelector('img,table,[data-inline-pdf]'))throw Error('本文を入力してください。');
    const attachments=[...formData.getAll('keepRequestFile').map(i=>existing[Number(i)]).filter(Boolean),...await readAttachments(formData)];
    if(!canReviseRequest(r))throw Error('この起案は修正できません。');
    if(bodyMediaBytes(body)+attachments.reduce((sum,file)=>sum+Math.floor(file.base64.length*3/4),0)>2000000)throw Error('本文内のファイルと添付は合計2 MBまでです。');
    const stages=r.routeGroups||r.route.map(number=>({members:[number]}));
    const previousApprovers=[...stages.slice(0,r.step).flatMap(g=>g.members),...(r.stepVotes||[])].map(participantLabel).join('、');
    appendRequestLog(r,'修正',values.revisionReason+'\n修正前の件名：'+r.title+'\n修正前の本文：'+r.body+'\n修正前の添付：'+existing.map(f=>f.name).join('、')+(previousApprovers?'\n修正前に承認・決裁済み：'+previousApprovers:''));
    Object.assign(r,{title:values.title,body:body.textContent.trim(),bodyHtml:body.innerHTML,attachments,step:0,stepVotes:[]});
    selectedRequest=r;
  },'wide');
  const body=q('postBodyEditor');
  if(r.bodyHtml)body.append(...sanitizePostBody(r.bodyHtml).childNodes);
  else body.textContent=r.body;
  bindPostRichEditor(false);
}
function exportRequestPdf(r){
  if(!canSeeRequest(r)||r!==selectedRequest)return;
  const detail=q('requestDetail');
  if(!detail)return;
  const sheet=detail.cloneNode(true);
  sheet.id='requestPrint';
  for(const element of sheet.querySelectorAll('button,input,iframe'))element.remove();
  const files=attachmentsFor(r);
  if(files.length){
    const attachmentList=document.createElement('p');
    attachmentList.textContent=files.map(f=>f.name).join('、');
    sheet.querySelector('.attachment-actions')?.append(attachmentList);
  }
  for(const marker of sheet.querySelectorAll('[data-inline-pdf]'))marker.textContent='［本文内PDF］';
  document.body.append(sheet);
  try{window.print();}finally{sheet.remove();}
}
function renderRequestDetail(){
  clearRequestPreviews();
  const detail=q('requestDetail');
  if(!detail)return;
  const r=selectedRequest;
  if(!canSeeRequest(r)){detail.innerHTML='<p class="empty">閲覧できる起案はありません。</p>';return;}
  detail.innerHTML='<div class="row"><p class="muted">'+esc(requestKind(r)+(r.applicantName?' ・ 申請者 '+r.applicantName:'')+(r.subjectNumber&&r.subjectNumber!==r.applicantNumber?' ・ 本人 '+participantLabel(r.subjectNumber):''))+'</p>'+tag(r.status==='承認済み'?'決裁済':r.status)+'</div><h2>'+esc(r.title||'無題の下書き')+'</h2>';
  const content=r.bodyHtml?sanitizePostBody(r.bodyHtml):document.createElement('p');
  content.className=r.bodyHtml?'post-rich-body':'board-body';
  if(!r.bodyHtml)content.textContent=r.body;
  mountInlinePdfs(content,requestPreviewUrls);
  detail.append(content);
  appendAttachments(detail,r,requestPreviewUrls);
  if(r.status==='保存中'){
    const controls=document.createElement('div');
    controls.className='actions request-draft-actions';
    controls.innerHTML=registrationAllowed('request')?btn('下書きを編集','edit-request-draft:'+data.requests.indexOf(r),'primary'):'';
    detail.append(controls);
    return;
  }
  const actions=document.createElement('div');
  actions.className='actions request-detail-actions';
  const i=data.requests.indexOf(r);
  actions.innerHTML=(canReviseRequest(r)?btn('起案を修正','revise-request:'+i):'')+btn('PDF出力','request-pdf:'+i);
  detail.append(actions);
  const workflow=document.createElement('section');
  workflow.className='request-workflow';
  const stages=r.routeGroups||r.route.map(name=>({members:[name]}));
  const steps=stages.map((group,step)=>{
    const decision=r.decisionStep===step;
    const labels=group.members.map(name=>{
      const done=step<r.step||(step===r.step&&r.stepVotes?.includes(name));
      const status=done?tag(decision?'決裁済み':'承認済み'):step===r.step&&r.status==='承認待ち'?tag(decision?'決裁待ち':'承認待ち'):'';
      return '<span class="route-member">'+esc(participantLabel(name))+' '+status+'</span>';
    }).join('');
    return '<li><span class="muted">'+(decision?'決裁者':'承認者')+(group.role?' · '+esc(group.role):'')+'</span> '+labels+'</li>';
  }).join('');
  workflow.innerHTML='<h3>承認ルート'+(r.routeName?' · '+esc(r.routeName):'')+'</h3><ol>'+steps+'</ol>'+
    (r.viewers?.length?'<p class="muted">閲覧者　'+esc(r.viewers.map(participantLabel).join('、'))+'</p>':'')+
    (canActOnRequest(r)?'<div class="actions">'+btn(r.step===r.decisionStep?'決裁':'承認','approve:'+i,'primary')+btn('差戻','reject:'+i)+btn('却下','deny:'+i,'danger')+'</div>':'');
  detail.append(workflow);
  if(r.history?.length){
    const history=document.createElement('section');
    history.className='request-workflow request-history';
    history.innerHTML='<h3>操作履歴</h3><ol>'+[...r.history].reverse().map(entry=>
      '<li>'+esc(displayPostTime(entry.at)+'　'+entry.name+'　'+entry.action)+(entry.details?'<p>'+esc(entry.details)+'</p>':'')+'</li>').join('')+'</ol>';
    detail.append(history);
  }
}
function requestSettings(){
  if(!isAdmin)return '';
  const categories=list(data.requestCategories,category=>{
    const kinds=data.requestTypes.filter(t=>t.category===category);
    return '<div class="item"><div class="row"><strong>'+esc(category)+'</strong>'+btn('起案種類を追加','kind:'+data.requestCategories.indexOf(category))+'</div>'+
      list(kinds,t=>item(t.name,t.routes.map(r=>r.name).join('、'),'<div class="actions">'+btn('ルートを追加','add-route:'+data.requestTypes.indexOf(t))+t.routes.map((r,i)=>btn(r.name+'を編集','edit-route:'+data.requestTypes.indexOf(t)+':'+i)).join('')+'</div>'))+'</div>';
  });
  return section('カテゴリと起案種類',go('起案一覧へ',2)+go('役割登録',10)+btn('カテゴリを追加','new:request-category','primary'),categories);
}
function teamView(){
  return section('係と担当者',btn('係を追加','team-editor','primary'),list(data.routeTeams,(team,i)=>item(team.name,team.members.map(participantLabel).join('、'),btn('編集','team-editor:'+i))));
}
function teamEditor(index){
  if(!isAdmin)return;
  const previous=data.routeTeams[index];
  const members=data.people.map(p=>'<label class="member"><input type="checkbox" name="member" value="'+esc(p.number)+'" '+(previous?.members.includes(p.number)?'checked':'')+'>'+esc(personLabel(p))+'</label>').join('');
  editor(previous?'係を編集':'係を登録',input('係名','name',previous?.name)+'<fieldset><legend>担当者</legend><div class="member-list">'+members+'</div></fieldset>',(r,formData)=>{
    if(data.routeTeams.some((team,i)=>team.name===r.name&&i!==index))throw Error('同じ係名が登録されています。');
    const team={name:r.name,members:formData.getAll('member')};
    if(!team.members.length)throw Error('担当者を選択してください。');
    if(previous){
      for(const kind of data.requestTypes)for(const route of kind.routes)for(const entry of route.entries||[])if(entry.team===previous.name)entry.team=r.name;
      data.routeTeams[index]=team;
    }else data.routeTeams.push(team);
  });
}
function requestCategory(){
  if(!isAdmin)return;
  editor('カテゴリを追加',input('カテゴリ名','name'),r=>{
    if(data.requestCategories.includes(r.name))throw Error('同じカテゴリ名が登録されています。');
    data.requestCategories.push(r.name);
  });
}
function workflowFields(route){
  const legacy=route&&!hasRouteEntries(route)?'<p class="muted">旧ルートです。対象を追加すると新規申請で使用できます。</p>':'';
  const dropdown=(id,label,values,display)=>'<label>'+label+'<select id="'+id+'">'+options(values,undefined,display)+'</select></label>';
  return legacy+'<div class="route-builder"><div class="form-inline">'+
    dropdown('routePurpose','区分',routePurposes.map(e=>e[0]),key=>routePurposes.find(e=>e[0]===key)[1])+
    dropdown('routeTarget','指定方法',routeTargetKinds.map(e=>e[0]),key=>routeTargetKinds.find(e=>e[0]===key)[1])+
    '<div id="routeTargetFields" class="form-inline route-target-fields"></div></div>'+
    '<div class="actions route-builder-actions"><button type="button" class="ghost" id="routeAdd">ルートに追加</button><button type="button" class="ghost" id="routeSort">役職順位で並べる</button><span id="routeOrderStatus" class="muted"></span></div>'+
    '<div id="routeEntries"></div></div>';
}
function bindWorkflowEditor(route){
  let entries=routeEntries(route).map(entry=>({...entry}));
  let manual=!!route?.manualOrder;
  const target=q('routeTarget'), purpose=q('routePurpose'), fields=q('routeTargetFields'), display=q('routeEntries');
  const multiLocalRoles=()=>purpose.value==='approve'&&target.value==='localRole';
  const dropdown=(id,label,values,render=v=>v)=>'<label>'+label+'<select id="'+id+'">'+options(['',...values],undefined,v=>v?render(v):'選択してください')+'</select></label>';
  const fill=()=>{
    const localRoleCheckboxes='<fieldset class="route-role-picker"><legend>承認に追加する役職</legend><div class="member-list">'+orderedRoles().map(role=>
      '<label class="member"><input type="checkbox" data-route-local-role value="'+esc(role)+'">'+esc(role)+'（順位 '+esc(rankOf(role))+'）</label>').join('')+
      (data.roles.length?'':'<span class="muted">先に役職を登録してください。</span>')+'</div></fieldset>';
    fields.innerHTML=(['departmentRole','unit'].includes(target.value)?dropdown('routeDepartment',target.value==='unit'?'係・組織':'指定部署',data.org.map(o=>o.title)):'')+
      (multiLocalRoles()?localRoleCheckboxes:['localRole','departmentRole'].includes(target.value)?dropdown('routeRole','役職',orderedRoles(),role=>role+'（順位 '+rankOf(role)+'）'):'')+
      (target.value==='team'?dropdown('routeTeam','登録した係',data.routeTeams.map(t=>t.name)):'')+
      (target.value==='person'?dropdown('routePerson','個人',data.people.map(p=>p.number),number=>personLabel(data.people.find(p=>p.number===number))):'');
  };
  let dragged;
  const render=()=>{
    if(!manual){
      const approvals=orderedRouteEntries(entries.filter(e=>e.purpose==='approve'),false);
      let index=0;
      entries=entries.map(e=>e.purpose==='approve'?approvals[index++]:e);
    }
    q('routeOrderStatus').textContent=manual?'手動順':'役職順位順（下位から上位）';
    display.innerHTML=routePurposes.map(([purpose,label])=>{
      const group=entries.flatMap((entry,index)=>entry.purpose===purpose?[[entry,index]]:[]);
      return '<section class="route-target-group"><h3>'+label+'</h3>'+
        (group.length?'<ol>'+group.map(([entry,index],position)=>'<li data-route-index="'+index+'" '+(purpose==='approve'?'draggable="true"':'')+'>'+
          (purpose==='approve'?'<span class="route-drag" aria-hidden="true">⠿</span>':'')+'<span>'+esc(routeTargetLabel(entry))+(isRoleTarget(entry)?' <small>順位 '+esc(rankOf(entry.role))+'</small>':'')+'</span><div class="actions">'+
          (purpose==='approve'?'<button type="button" class="ghost" data-route-move="-1" aria-label="上に移動" '+(!position?'disabled':'')+'>上へ</button><button type="button" class="ghost" data-route-move="1" aria-label="下に移動" '+(position===group.length-1?'disabled':'')+'>下へ</button>':'')+
          '<button type="button" class="ghost" data-route-remove>削除</button></div></li>').join('')+'</ol>':'<p class="muted">設定なし</p>')+'</section>';
    }).join('');
  };
  const move=(from,to)=>{
    if(!entries[from]||!entries[to]||from===to||entries[from].purpose!=='approve'||entries[to].purpose!=='approve')return;
    const approvals=entries.filter(e=>e.purpose==='approve');
    const item=entries[from];
    const toIndex=approvals.indexOf(entries[to]);
    approvals.splice(approvals.indexOf(item),1);
    approvals.splice(toIndex,0,item);
    let index=0;
    entries=entries.map(e=>e.purpose==='approve'?approvals[index++]:e);
    manual=true;
    render();
  };
  const rowIndex=event=>event.target.closest('[data-route-index]')?.dataset.routeIndex;
  display.ondragstart=e=>{
    const index=rowIndex(e);
    if(index===undefined||entries[index]?.purpose!=='approve')return;
    dragged=Number(index);
    e.dataTransfer.setData('text/plain',index);
    e.dataTransfer.effectAllowed='move';
  };
  display.ondragover=e=>{
    const index=rowIndex(e);
    if(dragged!==undefined&&entries[index]?.purpose==='approve')e.preventDefault();
  };
  display.ondrop=e=>{
    const index=rowIndex(e);
    if(dragged===undefined||entries[index]?.purpose!=='approve')return;
    e.preventDefault();
    move(dragged,Number(index));
    dragged=undefined;
  };
  display.ondragend=()=>{dragged=undefined;};
  display.onclick=e=>{
    const row=rowIndex(e);
    if(row===undefined)return;
    const index=Number(row);
    if(e.target.closest('[data-route-remove]')){entries.splice(index,1);render();return;}
    const direction=Number(e.target.closest('[data-route-move]')?.dataset.routeMove);
    if(!direction)return;
    const peers=entries.flatMap((entry,i)=>entry.purpose==='approve'?[i]:[]);
    move(index,peers[peers.indexOf(index)+direction]);
  };
  target.onchange=fill;
  purpose.onchange=fill;
  q('routeSort').onclick=()=>{manual=false;render();};
  q('routeAdd').onclick=()=>{
    const entry={purpose:purpose.value,target:target.value};
    if(multiLocalRoles()){
      const checked=[...fields.querySelectorAll('[data-route-local-role]:checked')];
      if(!checked.length){q('error').textContent='役職を1件以上チェックしてください。';return;}
      const fresh=checked.filter(choice=>!entries.some(e=>e.purpose===entry.purpose&&e.target===entry.target&&e.role===choice.value));
      if(!fresh.length){q('error').textContent='選択した役職はすでに追加されています。';return;}
      for(const choice of fresh)entries.push({...entry,role:choice.value});
      for(const choice of checked)choice.checked=false;
      q('error').textContent='';
      render();
      return;
    }
    if(isRoleTarget(entry))entry.role=q('routeRole').value;
    if(['departmentRole','unit'].includes(entry.target))entry.department=q('routeDepartment').value;
    if(entry.target==='team')entry.team=q('routeTeam').value;
    if(entry.target==='person')entry.number=q('routePerson').value;
    if(Object.values(entry).some(v=>!v)){q('error').textContent='ルートの対象を選択してください。';return;}
    if(entries.some(e=>JSON.stringify(e)===JSON.stringify(entry))){q('error').textContent='同じ対象が登録されています。';return;}
    entries.push(entry);q('error').textContent='';render();
  };
  fill();render();
  return ()=>{
    if(!entries.some(e=>e.purpose!=='view'))throw Error('承認または決裁の対象を1件以上追加してください。');
    return {entries,manualOrder:manual};
  };
}
function requestType(index){
  if(!isAdmin)return;
  const category=data.requestCategories[index];
  editor('起案種類を追加',input('起案種類名','name')+input('基本ルート名','routeName','基本ルート')+workflowFields(),r=>{
    if(data.requestTypes.some(t=>t.category===category&&t.name===r.name))throw Error('同じ起案種類が登録されています。');
    data.requestTypes.push({category,name:r.name,routes:[{name:r.routeName,...workflowValues()}]});
  },'wide');
  const workflowValues=bindWorkflowEditor();
}
function typeRoute(typeIndex,routeIndex){
  if(!isAdmin)return;
  const kind=data.requestTypes[typeIndex];
  const route=kind.routes[routeIndex];
  editor(route?'承認ルートを編集':'承認ルートを追加',input('ルート名','name',route?.name)+workflowFields(route),r=>{
    if(kind.routes.some((other,i)=>other.name===r.name&&i!==routeIndex))throw Error('同じルート名が登録されています。');
    const saved={name:r.name,...workflowValues()};
    if(route)kind.routes[routeIndex]=saved;else kind.routes.push(saved);
  },'wide');
  const workflowValues=bindWorkflowEditor(route);
}
function requestEditor(draft){
  const applicant=currentPerson();
  if(draft&&(!canSeeRequest(draft)||draft.status!=='保存中'||!registrationAllowed('request')))return;
  const draftInput=draft?.draftInput||{};
  const departments=departmentsFor(applicant?.number).filter(o=>registrationAllowed('request',o.title));
  const subjectField=suggestInput('対象本人','subjectNumber',draftInput.subjectNumber||applicant?.number,personSuggestions());
  const categories=data.requestCategories.filter(c=>data.requestTypes.some(t=>t.category===c));
  const viewers='<details><summary>閲覧者を追加</summary><div class="member-list">'+data.people.map(p=>'<label class="member"><input type="checkbox" name="extraViewer" value="'+esc(p.number)+'" '+(draft?.viewers?.includes(p.number)?'checked':'')+'>'+esc(personLabel(p))+'</label>').join('')+'</div></details>';
  editor(draft?'下書きを編集':'新規起案','<div class="form-inline">'+input('件名','title',draft?.title)+subjectField+'</div><div class="form-inline">'+select('申請部署','requestDepartment',['',...departments.map(o=>o.title)],draftInput.requestDepartment||departments[0]?.title,v=>v||'申請部署を選択')+
    select('カテゴリ','kindCategory',categories,draftInput.kindCategory)+'<label>起案種類<select required name="kindIndex"></select></label><label>承認ルート<select required name="routeIndex"></select></label></div>'+
    '<p id="routeSummary" class="muted"></p>'+viewers+postRichFields(false)+(draft?.attachments?.length?'<p class="muted">保存済み添付：'+esc(draft.attachments.map(file=>file.name).join('、'))+'</p>':'')+attachmentField+
    '<button type="button" class="ghost" id="saveRequestDraft">下書き保存</button>',async(r,formData)=>{
    const kind=data.requestTypes[Number(r.kindIndex)];
    const preset=kind?.routes[Number(r.routeIndex)];
    const subject=personForRoute(r.subjectNumber);
    if(!applicant||!preset||!subject)throw Error('申請者と承認ルートを確認してください。');
    if(!departments.some(o=>o.title===r.requestDepartment))throw Error('所属部署から申請部署を選択してください。');
    requireRegistration('request',r.requestDepartment);
    const workflow=roleWorkflow(preset,r.requestDepartment);
    const clean=sanitizePostBody(q('postBodyEditor').innerHTML);
    const body=clean.textContent.trim();
    if(!body&&!clean.querySelector('img,table,[data-inline-pdf]'))throw Error('本文、表、画像、PDFのいずれかを入力してください。');
    const attachments=await mergedDraftAttachments(formData);
    if(bodyMediaBytes(clean)+attachments.reduce((sum,file)=>sum+Math.floor(file.base64.length*3/4),0)>2000000)throw Error('本文内の画像・PDFと添付は合計2 MBまでです。');
    const extra=formData.getAll('extraViewer').filter(number=>data.people.some(p=>p.number===number));
    selectedRequest={title:r.title,body,bodyHtml:clean.innerHTML,attachments,applicantNumber:applicant.number,applicantName:applicant.name,subjectNumber:subject.number,
      department:r.requestDepartment,kind:{category:kind.category,name:kind.name},routeName:preset.name,
      route:workflow.groups.flatMap(group=>group.members),routeGroups:workflow.groups,stepVotes:[],decisionStep:workflow.decisionStep,viewers:[...new Set([...workflow.viewers,...extra])],step:0,status:'承認待ち'};
    replaceDraft(selectedRequest);
    applicationStatus='申請中';
  },'wide');
  const mergedDraftAttachments=async formData=>{
    const attachments=[...(draft?.attachments||[]),...await readAttachments(formData)];
    if(attachments.reduce((sum,file)=>sum+Math.floor(file.base64.length*3/4),0)>2000000)throw Error('添付は合計2 MB以内にしてください。');
    return attachments;
  };
  const replaceDraft=record=>{
    const index=draft?data.requests.indexOf(draft):-1;
    if(index!==-1)data.requests.splice(index,1);
    data.requests.unshift(record);
    selectedRequest=record;
    page=2;
    requestListMode='applications';
  };
  q('form').querySelector('button.primary').textContent='申請する';
  const form=q('form').elements;
  if(draft?.bodyHtml)q('postBodyEditor').append(...sanitizePostBody(draft.bodyHtml).childNodes);
  else if(draft)q('postBodyEditor').textContent=draft.body||'';
  const draftButton=q('saveRequestDraft');
  draftButton.onclick=async()=>{
    const snapshot=JSON.stringify(data);
    draftButton.disabled=true;
    try{
      if(!applicant||!registrationAllowed('request'))throw Error('起案の登録権限がありません。');
      const values=new FormData(q('form'));
      const attachments=await mergedDraftAttachments(values);
      const clean=sanitizePostBody(q('postBodyEditor').innerHTML);
      const fields=Object.fromEntries(['subjectNumber','requestDepartment','kindCategory','kindIndex','routeIndex'].map(key=>[key,String(values.get(key)||'')]));
      replaceDraft({title:String(values.get('title')||'').trim(),body:clean.textContent.trim(),bodyHtml:clean.innerHTML,attachments,
        applicantNumber:applicant.number,applicantName:applicant.name,department:fields.requestDepartment,route:[],viewers:values.getAll('extraViewer'),step:0,status:'保存中',draftInput:fields});
      applicationStatus='保存中';
      save();q('dialog').close();
    }catch(error){
      data=JSON.parse(snapshot);
      q('error').textContent=error.name==='QuotaExceededError'?'ブラウザの保存容量を超えました。':error.message;
    }finally{draftButton.disabled=false;}
  };
  let restoring=!!draft;
  const showRoute=()=>{
    const route=data.requestTypes[form.kindIndex.value]?.routes[form.routeIndex.value];
    if(!route){q('routeSummary').textContent='この種類の承認ルートが未設定です。区分・ルート設定で登録してください。';q('form').querySelector('button.primary').disabled=true;return;}
    try{
      const w=roleWorkflow(route,form.requestDepartment.value);
      q('routeSummary').textContent=w.groups.map(g=>g.role+'（'+g.members.map(participantLabel).join('、')+'）').join(' → ')+(w.viewers.length?' / 閲覧者 '+w.viewers.map(participantLabel).join('、'):'')+(w.skipped.length?' / 対象者なしで省略：'+w.skipped.join('、'):'');
      q('form').querySelector('button.primary').disabled=false;
    }catch(error){
      q('routeSummary').textContent=error.message;
      q('form').querySelector('button.primary').disabled=true;
    }
  };
  const syncRoute=()=>{
    const routes=data.requestTypes[form.kindIndex.value]?.routes||[];
    const eligible=routes.flatMap((r,i)=>hasRouteEntries(r)?[String(i)]:[]);
    form.routeIndex.innerHTML=options(eligible.length?eligible:[''],restoring?draftInput.routeIndex:undefined,i=>i===''?'設定なし':routes[i].name);
    showRoute();
  };
  const syncType=()=>{
    const kinds=data.requestTypes.flatMap((t,i)=>t.category===form.kindCategory.value?[String(i)]:[]);
    form.kindIndex.innerHTML=options(kinds,restoring?draftInput.kindIndex:undefined,i=>data.requestTypes[i].name);
    syncRoute();
  };
  form.requestDepartment.onchange=showRoute;
  form.kindCategory.onchange=syncType;
  form.kindIndex.onchange=syncRoute;
  form.routeIndex.onchange=showRoute;
  syncType();
  restoring=false;
  bindPostRichEditor(false);
}
function facilityApplications(){
  const person=currentPerson();
  const applications=data.bookings.filter(b=>b.status&&(isAdmin||b.applicantNumber===person?.number));
  const groups=new Map();
  for(const b of applications){
    const key=b.applicationId||b;
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(b);
  }
  const records=[...groups.values()].reverse();
  const summaries=list(records,group=>{
    const b=group[0], i=data.bookings.indexOf(b);
    const controls='<div class="actions">'+tag(bookingStatus(b))+(isAdmin&&bookingStatus(b)==='申請中'?btn('決裁','booking-decision:'+i,'primary')+btn('却下','booking-reject:'+i,'danger'):'')+'</div>';
    return item(b.title,b.room+'　'+b.date+'　'+b.start+'–'+b.end+(group.length>1?'　全'+group.length+'回':'')+(b.registrant?'　申請者 '+b.registrant:''),controls);
  });
  return section('施設の申請一覧','',summaries);
}
function decideBooking(index,status){
  if(!isAdmin)return false;
  const record=data.bookings[index];
  if(!record||bookingStatus(record)!=='申請中')return false;
  const group=data.bookings.filter(b=>b===record||record.applicationId&&b.applicationId===record.applicationId);
  if(status==='確定'&&group.some(b=>data.bookings.some(other=>!group.includes(other)&&blocksBooking(other)&&other.room===b.room&&other.date===b.date&&b.start<other.end&&b.end>other.start))){
    window.alert('他の予約と重複しているため決裁できません。');return false;
  }
  for(const b of group)if(bookingStatus(b)==='申請中'){b.status=status;b.decidedBy=currentPerson()?.name||me;}
  return true;
}
function timetableSettings(){
  return Object.entries(data.timetables).map(([school,periods])=>section(school+'の時間割',btn('時限を追加','period-edit:'+school,'primary'),list(periods,(period,i)=>
    item(period.label,period.start+'–'+period.end,btn('編集','period-edit:'+school+':'+i))))).join('');
}
function timetableEditor(school,index){
  if(!isAdmin||!Object.hasOwn(data.timetables,school))return;
  const periods=data.timetables[school];
  const previous=periods[index];
  editor(school+'の時間割を設定','<div class="form-inline">'+input('時限名','label',previous?.label)+input('開始時刻','start',previous?.start,'time')+input('終了時刻','end',previous?.end,'time')+'</div>',r=>{
    recordPeriod(r);
    if(periods.some((p,i)=>i!==index&&(p.label===r.label||r.start<p.end&&r.end>p.start)))throw Error('同じ時限名または重なる時間帯があります。');
    if(previous)periods[index]=r;else periods.push(r);
    periods.sort((a,b)=>a.start.localeCompare(b.start));
  });
}
function facilitySettings(){
  if(!isAdmin)return '';
  return section('登録施設',btn('CSV出力','export:facilities')+btn('施設を追加','new:facility','primary'),list(data.facilities,(f,i)=>
      item(f.name,f.building+'　'+f.capacity+'名',btn('編集','edit-facility:'+i))))+
    section('区分',btn('区分を追加','new:facility-group'),list(data.facilityGroups,(group,i)=>
      item(group,data.facilities.filter(f=>f.building===group).length+'施設',btn('編集','facility-group:'+i))));
}
function facilityGroupEditor(index){
  if(!isAdmin)return;
  const previous=data.facilityGroups[index];
  editor(previous?'区分を編集':'区分を登録',input('区分名','name',previous),r=>{
    if(r.name==='すべて'||data.facilityGroups.some((g,i)=>g===r.name&&i!==index))throw Error('別の区分名を入力してください。');
    if(previous){
      for(const facility of data.facilities)if(facility.building===previous)facility.building=r.name;
      data.facilityGroups[index]=r.name;
      if(buildingFilter===previous)buildingFilter=r.name;
      for(const p of data.registrationPermissions)if(p.features.booking)p.features.booking.departments=p.features.booking.departments.map(b=>b===previous?r.name:b);
    }else data.facilityGroups.push(r.name);
  });
}
function csvCell(value){
  let string=String(value??'');
  if(/^[\s\uFEFF]*[=+\-@＝＋－＠]|^[\t\r\n]/u.test(string))string="'"+string;
  return '"'+string.replaceAll('"','""')+'"';
}
function downloadCsvFile(name,rows){
  const csv='\uFEFF'+rows.map(row=>row.map(csvCell).join(',')).join('\r\n')+'\r\n';
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=url;link.download=name+'-'+date()+'.csv';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function exportCsv(dataset){
  if(dataset==='people-template'&&isAdmin)return downloadCsvFile('個人登録ひな型',[['氏名','ふりがな','社内番号','部署','役職']]);
  if(dataset==='facilities'){
    if(!isAdmin)return;
    return downloadCsvFile('施設台帳',[['施設名','区分','定員'],...data.facilities.map(f=>[f.name,f.building,f.capacity])]);
  }
  if(dataset==='requests'){
    const rows=data.requests.filter(r=>canSeeRequest(r)).map(r=>[
      r.title,r.department||'',r.kind?.category||'',(r.notice?'お知らせ投稿 / ':'')+(r.kind?.name||r.attendance?.type||''),r.applicantName||participantLabel(r.applicantNumber??r.attendance?.number??data.legacyAttendanceNumber),
      r.subjectNumber?participantLabel(r.subjectNumber):'',r.status,r.routeName||'',
      (r.routeGroups?r.routeGroups.filter((_,i)=>i!==r.decisionStep).flatMap(g=>g.members):r.route.filter((_,i)=>i!==r.decisionStep)).map(participantLabel).join('、'),
      r.decisionStep===undefined?'':(r.routeGroups?r.routeGroups[r.decisionStep].members.map(participantLabel).join('、'):participantLabel(r.route[r.decisionStep])),(r.viewers||[]).map(participantLabel).join('、'),r.body,
      (r.attachments||[]).map(file=>file.name).join('、')
    ]);
    downloadCsvFile('起案一覧',[['件名','申請部署','カテゴリ','起案種類','申請者','対象本人','状態','ルート名','承認者','決裁者','閲覧者','内容','添付ファイル名'],...rows]);
  }
}
function facilityEditor(index){
  if(!isAdmin)return;
  const previous=data.facilities[index];
  editor(previous?'施設を編集':'施設を登録',suggestInput('施設名','name',previous?.name,facilityNames().map(name=>({value:name})))+select('区分','building',data.facilityGroups,previous?.building)+input('定員','capacity',previous?.capacity,'number'),r=>{
    if([r.name,r.building].includes('すべて'))throw Error('「すべて」以外の名称を入力してください。');
    if(data.facilities.some((f,i)=>f.name===r.name&&i!==index))throw Error('同じ施設名が登録されています。');
    if(!data.facilityGroups.includes(r.building))throw Error('登録済みの区分を選択してください。');
    const capacity=Number(r.capacity);
    if(!Number.isInteger(capacity)||capacity<1)throw Error('定員は1以上の整数で入力してください。');
    if(previous){
      for(const booking of data.bookings)if(booking.room===previous.name)booking.room=r.name;
      data.facilities[index]={...r,capacity};
      if(facilityFilter===previous.name)facilityFilter=r.name;
      if(!data.facilities.some(f=>f.building===buildingFilter))buildingFilter='すべて';
      if(!data.facilities.some(f=>f.name===facilityFilter))facilityFilter='すべて';
    }else data.facilities.push({...r,capacity});
  });
}
function personResults(){
  const phoneText=p=>[p.extension?'内線 '+p.extension:'',p.externalPhone?'外線 '+p.externalPhone:''].filter(Boolean).join('　');
  return list(data.people.filter(r=>matchesQuery(personQuery,[r.name,r.furigana,r.number,r.extension,r.externalPhone].filter(Boolean).join(' '))),r=>{
    const affiliations=departmentsFor(r.number).map(o=>o.title+' / '+(affiliation(o,r.number).role||'役職未設定')).join('、');
    return item(r.name,[r.furigana,'社内番号 '+r.number,phoneText(r),affiliations].filter(Boolean).join('　'),isAdmin?btn('編集','person:'+data.people.indexOf(r)):'');
  });
}
let peopleImportMessage='';
function peopleView(){
  return section('個人一覧',(currentPerson()?btn('自分の内線・外線を編集','own-phones'):'')+(isAdmin?btn('CSV一括登録','new:people-csv')+btn('個人を登録','new:person','primary'):''),'<p id="importStatus" role="status">'+esc(peopleImportMessage)+'</p>'+searchField('personQuery','氏名・ふりがな・番号を検索',personQuery)+'<div id="personResults">'+personResults()+'</div>');
}
function parsePersonCsv(source){
  const rows=[];
  let row=[],field='',quoted=false,closed=false;
  const finish=()=>{row.push(field);field='';closed=false;};
  for(let i=0;i<source.length;i++){
    const c=source[i];
    if(quoted){
      if(c==='"'){
        if(source[i+1]==='"'){field+='"';i++;}
        else{quoted=false;closed=true;}
      }else field+=c;
      continue;
    }
    if(c===','){finish();continue;}
    if(c==='\r'||c==='\n'){
      if(c==='\r'&&source[i+1]==='\n')i++;
      finish();rows.push(row);row=[];continue;
    }
    if(closed)throw Error('CSVの引用符の直後に区切り文字がありません。');
    if(c==='"'){
      if(field)throw Error('CSVの引用符の位置を確認してください。');
      quoted=true;
    }else field+=c;
  }
  if(quoted)throw Error('CSVの引用符が閉じていません。');
  finish();rows.push(row);
  return rows.filter(r=>r.some(v=>v.trim()));
}
async function importPeopleCsv(file){
  if(!file?.size)throw Error('CSVファイルを選択してください。');
  const bytes=await file.arrayBuffer();
  let source;
  try{source=new TextDecoder('utf-8',{fatal:true}).decode(bytes);}
  catch{source=new TextDecoder('shift_jis',{fatal:true}).decode(bytes);}
  const rows=parsePersonCsv(source);
  const headers=rows.shift()?.map(v=>v.trim())||[];
  const columns=['氏名','社内番号','部署','役職','ふりがな','内線番号','外線番号'].map(name=>headers.indexOf(name));
  if(columns[0]<0||columns[1]<0||!rows.length)throw Error('氏名・社内番号の見出しと、登録する行が必要です。');
  const additions=new Map();
  rows.forEach((row,i)=>{
    const [name,number,department,role,furigana,extension,externalPhone]=columns.map(index=>row[index]?.trim()||'');
    const fail=message=>{throw Error((i+2)+'行目：'+message);};
    if(!name||!number)fail('氏名・社内番号を入力してください。');
    if(data.people.some(p=>p.number===number))fail('既存の社内番号は一括登録できません。');
    let entry=additions.get(number);
    if(entry&&entry.name!==name)fail('同じ社内番号に異なる氏名が指定されています。');
    if(extension||externalPhone)fail('内線番号・外線番号は本人が画面から登録してください。');
    if(!entry){entry={name,number,furigana:'',assignments:new Map()};additions.set(number,entry);}
    if(furigana&&entry.furigana&&entry.furigana!==furigana)fail('同じ社内番号に異なるふりがなが指定されています。');
    if(furigana)entry.furigana=furigana;
    if(role&&!department)fail('役職を指定する場合は部署も入力してください。');
    if(!department)return;
    if(!data.org.some(o=>o.title===department))fail('登録済みの部署を指定してください。');
    if(role&&!data.roles.includes(role))fail('登録済みの役職を指定してください。');
    if(entry.assignments.has(department)&&entry.assignments.get(department)!==role)fail('同じ部署に異なる役職が指定されています。');
    entry.assignments.set(department,role);
  });
  for(const {assignments,...person} of additions.values()){
    data.people.push(person);
    const {number}=person;
    for(const [department,role] of assignments)data.org.find(o=>o.title===department).assignments.push({number,role});
  }
  return additions.size;
}
const registrationFeatures=[
  ['request','起案申請'],['attendance','勤怠申請'],['event','スケジュール登録'],['post','掲示板投稿'],['booking','施設予約']
];
const permissionModes=['全社','所属・兼務部署','指定部署','登録不可'];
function registrationAllowed(feature,department){
  const number=currentPerson()?.number;
  if(!number&&profileMode==='blank')return false;
  const affiliations=departmentsFor(number);
  const own=data.registrationPermissions.find(p=>!p.targetType&&p.number===number)?.features[feature];
  const inherited=data.registrationPermissions.filter(p=>
    (p.targetType==='department'&&affiliations.some(o=>o.title===p.target))||
    (p.targetType==='role'&&affiliations.some(o=>affiliation(o,number)?.role===p.target))
  ).map(p=>p.features[feature]).filter(Boolean);
  const rules=own?[own]:inherited;
  if(rules.some(rule=>rule.mode==='登録不可'))return false;
  const restrictive=rules.filter(rule=>rule.mode!=='全社');
  if(!restrictive.length)return true;
  const matches=target=>restrictive.every(rule=>rule.mode==='所属・兼務部署'?affiliations.some(o=>o.title===target):rule.departments.includes(target));
  if(!department)return (feature==='booking'?data.facilityGroups:data.org.map(o=>o.title)).some(matches);
  const person=feature!=='booking'&&data.people.find(p=>peopleKey(p)===department);
  return person?departmentsFor(person.number).some(o=>matches(o.title)):matches(department);
}
function requireRegistration(feature,department){
  if(!registrationAllowed(feature,department))throw Error('設定された登録範囲に含まれていません。');
}
function permissionView(){
  if(!isAdmin)return '';
  const settings=(title,type,targets,label,action)=>section(title,'',list(targets,(target,i)=>{
    const value=type==='person'?target.number:target;
    const rule=data.registrationPermissions.find(p=>type==='person'?!p.targetType&&p.number===value:p.targetType===type&&p.target===value);
    return item(label(target),rule?'設定あり':'設定なし',btn('設定',action+':'+i));
  }));
  return '<p class="muted permission-note">個人設定を優先し、部署と役職の設定が重なる場合は、両方が許可する範囲を適用します。</p>'+
    settings('部署別の登録権限','department',data.org.map(o=>o.title),v=>v,'department-permissions')+
    settings('役職別の登録権限','role',orderedRoles(),v=>v,'role-permissions')+
    settings('個人別の登録権限','person',data.people,personLabel,'permissions')+
    section('管理者のみの操作','',item('マスタ・権限管理','個人・組織・役職・施設・起案ルート・権限設定'));
}
function permissionEditor(index,type='person'){
  if(!isAdmin)return;
  const person=type==='person'?data.people[index]:undefined;
  const target=type==='department'?data.org[index]?.title:type==='role'?orderedRoles()[index]:person?.number;
  if(!target)return;
  const isTarget=p=>type==='person'?!p.targetType&&p.number===target:p.targetType===type&&p.target===target;
  const saved=data.registrationPermissions.find(isTarget);
  const targetLabel=person?personLabel(person):target;
  const rows=registrationFeatures.map(([key,label])=>{
    const feature=saved?.features[key];
    const booking=key==='booking';
    const scopes=booking?data.facilityGroups:data.org.map(o=>o.title);
    const modes=['継承',...(booking?['全社','指定区分','登録不可']:permissionModes)];
    return '<fieldset><legend>'+label+'</legend>'+select('登録範囲','permission-'+key,modes,(feature?.mode==='指定の棟'?'指定区分':feature?.mode))+
      '<div class="member-list">'+scopes.map(scope=>'<label class="member"><input type="checkbox" name="permission-scope-'+key+'" value="'+esc(scope)+'" '+(feature?.departments.includes(scope)?'checked':'')+'>'+esc(scope)+'</label>').join('')+'</div></fieldset>';
  }).join('');
  editor(targetLabel+'の登録権限','<p class="muted">「継承」はこの対象で個別のルールを設定しません。指定部署・施設区分を選ぶ場合は、許可する項目にチェックを入れてください。</p><div class="permission-grid">'+rows+'</div>',(r,formData)=>{
    const features=Object.fromEntries(registrationFeatures.map(([key])=>{
      const mode=r['permission-'+key];
      const departments=formData.getAll('permission-scope-'+key);
      if((mode==='指定部署'||mode==='指定区分')&&!departments.length)throw Error('許可する部署または施設区分を選択してください。');
      return [key,{mode,departments}];
    }));
    for(const key of Object.keys(features))if(features[key].mode==='継承')delete features[key];
    data.registrationPermissions=data.registrationPermissions.filter(p=>!isTarget(p));
    if(Object.keys(features).length)data.registrationPermissions.push(type==='person'?{number:target,features}:{targetType:type,target,features});
  },'wide');
}
function peopleCsvEditor(){
  if(!isAdmin)return;
  editor('個人をCSVで一括登録','<label>CSVファイル<input type="file" name="peopleCsv" accept=".csv,text/csv" required></label><p class="muted">氏名・社内番号は必須です。ふりがな・部署・役職は任意です。内線・外線は本人が登録します。兼務は同じ社内番号で行を追加してください。</p>'+'<button type="button" class="ghost" data-action="export:people-template">ひな型CSV</button>',async(_,formData)=>{
    const count=await importPeopleCsv(formData.get('peopleCsv'));
    peopleImportMessage=count+'名を登録しました。';
  });
}
const ownsTodo = todo => !!todo&&todo.ownerNumber===currentPerson()?.number;
const todoPriorities=['高','中','低'];
const todoRepeats=['単発','毎日','毎週','毎月'];
const recurringTodo = task => todoRepeats.slice(1).includes(task.repeat);
function nextTodoDue(task){
  if(!recurringTodo(task)||!task.due)return '';
  if(task.repeat==='毎日'||task.repeat==='毎週')return shiftDay(task.due,task.repeat==='毎日'?1:7);
  const [year,month,day]=task.due.split('-').map(Number);
  const last=new Date(Date.UTC(year,month+1,0)).getUTCDate();
  return new Date(Date.UTC(year,month,Math.min(task.repeatDay||day,last))).toISOString().slice(0,10);
}
function toggleTodo(task){
  if(!ownsTodo(task))return;
  if(task.done&&recurringTodo(task))return;
  task.done=!task.done;
  if(!task.done)return;
  const due=nextTodoDue(task);
  if(due&&(!task.repeatUntil||due<=task.repeatUntil)){
    data.todos.push({...task,due,done:false,createdAt:Date.now()});
  }
}
function todoView(){
  const tasks=data.todos.filter(ownsTodo).filter(task=>todoFilter==='すべて'||(task.done?'完了':'未完了')===todoFilter);
  const priority=task=>todoPriorities.indexOf(task.priority||'中');
  tasks.sort((a,b)=>Number(a.done)-Number(b.done)||priority(a)-priority(b)||(a.due||'9999').localeCompare(b.due||'9999')||b.createdAt-a.createdAt);
  const controls=filter('todoFilter','状態',['すべて','未完了','完了'],todoFilter)+btn('ToDoを追加','new:todo','primary');
  return section('自分のToDo',controls,list(tasks,task=>{
    const i=data.todos.indexOf(task);
    const canToggle=!task.done||!recurringTodo(task);
    const actions='<div class="actions">'+tag('優先 '+(task.priority||'中'))+
      (canToggle?btn(task.done?'未完了に戻す':'完了にする','todo-toggle:'+i):'')+
      btn('編集','todo-edit:'+i)+btn('削除','todo-delete:'+i,'danger')+'</div>';
    return item(task.title,[task.due?'期限 '+task.due:'',task.repeat||'単発',task.done?'完了':'未完了'].filter(Boolean).join('　'),actions);
  }));
}
function todoEditor(task){
  const person=currentPerson();
  if(!person||task&&!ownsTodo(task))return;
  const repeating=task?recurringTodo(task):false;
  const completedRecurring=!!(task?.done&&repeating);
  const timing=completedRecurring?'<p class="muted">完了済みの繰り返し履歴です。次回の設定は未完了のToDoで編集できます。</p>':
    '<div class="form-inline">'+select('登録方法','todoRepeat',todoRepeats,task?.repeat||'単発')+
    '<label>期限・初回期限<input name="todoDue" type="date" value="'+esc(task?.due)+'"></label>'+
    '<label id="todoRepeatEnd" '+(repeating?'':'hidden')+'>繰り返し終了日（任意）<input name="todoRepeatUntil" type="date" value="'+esc(task?.repeatUntil)+'"></label></div>';
  editor(task?'ToDoを編集':'ToDoを追加',input('件名','title',task?.title)+'<div class="form-inline">'+select('優先順位','todoPriority',todoPriorities,task?.priority||'中')+'</div>'+timing,r=>{
    const priority=r.todoPriority||'中';
    if(!todoPriorities.includes(priority))throw Error('優先順位を選択してください。');
    if(completedRecurring){task.title=r.title;task.priority=priority;return;}
    const repeat=r.todoRepeat||'単発';
    const due=r.todoDue||'';
    const repeatUntil=repeat==='単発'?'':r.todoRepeatUntil||'';
    if(!todoRepeats.includes(repeat))throw Error('登録方法を選択してください。');
    if(repeat!=='単発'&&!due)throw Error('繰り返しToDoには初回期限を指定してください。');
    if(repeatUntil&&repeatUntil<due)throw Error('繰り返し終了日は初回期限以降にしてください。');
    const repeatDay=repeat==='毎月'?(task?.repeat==='毎月'&&task.due===due?task.repeatDay:Number(due.slice(8,10))):undefined;
    const details={title:r.title,due,priority,repeat,repeatUntil,repeatDay};
    if(task)Object.assign(task,details);
    else{data.todos.push({...details,done:false,ownerNumber:person.number,createdAt:Date.now()});if(todoFilter==='完了')todoFilter='未完了';}
  });
  const repeat=q('form').elements.todoRepeat;
  if(repeat){
    repeat.onchange=()=>{
      const recurring=repeat.value!=='単発';
      q('todoRepeatEnd').hidden=!recurring;
      q('form').elements.todoDue.required=recurring;
      q('form').elements.todoRepeatUntil.disabled=!recurring;
    };
    repeat.onchange();
  }
}
const sortEvents = records => [...records].sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start));
const eventRow = r => item(r.title,r.date+'　'+r.start+'–'+r.end,tag(scopeLabel(r.scope))+'<span class="tag schedule-category"'+scheduleColorStyle(r.category||'その他')+'>'+esc(r.category||'その他')+'</span>');
const bookingRow = r => item(r.title,r.date+'　'+r.start+'–'+r.end+'　'+(facilityBuilding(r.room)||'')+'　'+r.room+'　'+bookingStatus(r)+(r.timetable?'　'+r.timetable:'')+(r.weekly?'　毎週予約':'')+(r.registrant?'　登録者 '+r.registrant:'')+(r.user?'　使用者 '+r.user:''),(isAdmin||r.applicantNumber===currentPerson()?.number?btn(r.weekly?'この日を取消':'取消','cancel:'+data.bookings.indexOf(r)):''));
function dashboardView(){
  const workspaceLinks='<p class="demo-disclosure">デモ用 · 架空データ · 操作内容はこのブラウザにのみ保存されます</p>';
  const setup=profileMode==='blank'&&isAdmin&&!data.people.length?section('初期設定','', '<div class="actions">'+go('個人を登録',7)+go('組織を登録',3)+btn('施設を設定','open-facility-settings')+'</div>'):'';
  const events=sortEvents(data.events.filter(r=>r.date===date()));
  const bookings=data.bookings.filter(r=>r.date===date()&&blocksBooking(r));
  const posts=data.posts.filter(r=>canSeePost(r)).slice(0,3);
  const metric=(label,value,icon,tone,action)=>'<button class="overview-card overview-'+tone+'" data-action="'+action+'"><span class="overview-icon" aria-hidden="true">'+icon+'</span><span>'+label+'</span><strong>'+value+'<small>件</small></strong></button>';
  const shortcuts=[
    ['起案する','request','new:request',2],
    ['予定を追加','event','new:event',4],
    ['施設を申請','booking','new:booking',6],
    ['お知らせを投稿','post','new:post',5],
    ['ToDoを開く','','page:12',12]
  ].filter(([,feature])=>!feature||registrationAllowed(feature));
  const quick='<div class="shortcut-grid">'+shortcuts.map(([label,,action,icon])=>'<button type="button" class="dashboard-shortcut" data-action="'+action+'"><span aria-hidden="true">'+icons[icon]+'</span>'+label+'</button>').join('')+'</div>';
  const agenda=events.length?list(events,event=>item(event.start+'–'+event.end,event.title,tag(scopeLabel(event.scope)))):'<p class="empty">今日の予定はありません。</p>';
  const news=posts.length?list(posts,post=>item(post.title,post.date+'　'+departmentOf(post),'','home-post:'+data.posts.indexOf(post))):'<p class="empty">表示するお知らせはありません。</p>';
  return workspaceLinks+setup+'<div class="dashboard-overview">'+metric('今日の予定',events.length,icons[4],'blue','page:4')+
    metric('自分の承認・決裁待ち',data.requests.filter(r=>canActOnRequest(r)).length,icons[2],'sky','home-approvals')+
    metric('今日の施設予約',bookings.length,icons[6],'teal','page:6')+'</div>'+
    '<div class="dashboard-columns"><div>'+section('今日のスケジュール','',agenda,4)+section('掲示板','',news,5)+
    '</div><div>'+section('クイック操作','',quick)+attendanceSummary()+'</div></div>';
}
function render() {
  const profile=currentPerson();
  q('profileName').textContent=profile?.name||'未登録';
  q('profileIcon').textContent=profile?.name.slice(0,1)||'✳';
  q('profileMode').textContent=profileMode==='demo'?'デモ用':profileMode==='blank'?'空の初期状態':'既存ワークスペース';
  q('nav').innerHTML = navigationOrder.map(i=>{const label=nav[i];return '<button class="nav '+(i===page?'active':'')+'" aria-label="'+label+'" '+(i===page?'aria-current="page"':'')+' data-action="page:'+i+'"><b aria-hidden="true">'+icons[i]+'</b><span>'+label+'</span></button>';}).join('');
  q('crumb').textContent = nav[page] || '起案区分・承認ルート';
  q('pageActions').innerHTML=page===6&&registrationAllowed('booking')?btn('施設を申請','new:booking','primary'):'';
  q('today').textContent = new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',dateStyle:'full'}).format(new Date());
  const pages = [
    dashboardView,
    attendanceView,
    requestView,
    organizationView,
    () => scheduleView(),
    () => boardView(),
    facilityWorkspace,
    () => peopleView(),
    facilityApplications,
    requestSettings,
    roleSettings,
    permissionView,
    todoView
  ];
  q('view').classList.toggle('split-workspace',page===2||page===5);
  q('view').innerHTML=pages[page]();
  if(page===5)renderBoardDetail();else clearBoardPreviews();
  if(page===2)renderRequestDetail();else clearRequestPreviews();
}
function scopes(){return [...new Set(['全社',...data.org.map(r=>r.title),...data.people.map(peopleKey),...data.events.map(r=>r.scope).filter(scope=>!data.people.some(p=>p.name===scope))])];}
function options(values,selected,label=v=>v){return values.map(v=>'<option value="'+esc(v)+'" '+(v===selected?'selected':'')+'>'+esc(label(v))+'</option>').join('');}
function filter(id,label,values,current,display){
  return '<select class="filter" id="'+id+'" aria-label="'+label+'">'+options(values,current,v=>v==='すべて'?label+'：すべて':display?display(v):v)+'</select>';
}
function modeButtons(){
  return btn('一覧','mode:list',displayModes[page]==='list'?'primary':'ghost')+btn('カレンダー','mode:calendar',displayModes[page]==='calendar'?'primary':'ghost');
}
function scheduleView(){
  const organization=data.org.find(o=>o.title===scheduleFilter);
  const targetPeople=organization?data.people.filter(p=>affiliation(organization,p.number)):data.people.filter(p=>peopleKey(p)===scheduleFilter);
  const records=sortEvents(data.events.filter(r=>(scheduleFilter==='すべて'||r.scope===scheduleFilter||targetPeople.some(p=>r.scope===peopleKey(p)||r.scope===p.name))&&(categoryFilter==='すべて'||(r.category||'その他')===categoryFilter)));
  return scheduleCategorySettings()+section('予定',filter('scopeFilter','対象',['すべて',...scopes()],scheduleFilter,scopeLabel)+filter('categoryFilter','予定区分',['すべて',...data.scheduleCategories],categoryFilter)+(isAdmin?btn('区分・色設定','schedule-colors',showScheduleSettings?'primary':'ghost'):'')+modeButtons()+(registrationAllowed('event')?btn('予定を追加','new:event','primary'):''),displayModes[4]==='calendar'?calendar(records,eventRow):list(records,eventRow));
}
function visibleFacilities(){
  return data.facilities.filter(f=>(buildingFilter==='すべて'||f.building===buildingFilter)&&(facilityFilter==='すべて'||f.name===facilityFilter));
}
function facilityWorkspace(){
  const tabs=[['schedule','予約状況'],['applications','申請一覧'],...(isAdmin?[['settings','施設・時間割設定']]:[])];
  const controls='<nav class="actions facility-tabs" aria-label="施設予約の表示">'+tabs.map(([key,label])=>btn(label,'facility-tab:'+key,facilityTab===key?'primary':'ghost')).join('')+'</nav>';
  const content=facilityTab==='applications'?facilityApplications():facilityTab==='settings'&&isAdmin?facilitySettings()+timetableSettings():facilityView();
  return controls+content;
}
function facilityView(){
  const scopedRooms=visibleFacilities();
  const rooms=availability?scopedRooms.filter(f=>roomIsFree(f.name,availability.day,availability.start,availability.end)):scopedRooms;
  const records=sortEvents(data.bookings.filter(r=>blocksBooking(r)&&rooms.some(f=>f.name===r.room)));
  const modes=[['timeline','タイムスケジュール'],['calendar','月間カレンダー'],['list','予約一覧']].map(([mode,label])=>btn(label,'mode:'+mode,displayModes[6]===mode?'primary':'ghost')).join('');
  const buildings=[...new Set(data.facilities.map(f=>f.building))];
  const roomNames=data.facilities.filter(f=>buildingFilter==='すべて'||f.building===buildingFilter).map(f=>f.name);
  const controls=filter('buildingFilter','区分',['すべて',...buildings],buildingFilter)+filter('facilityFilter','施設',['すべて',...roomNames],facilityFilter)+modes;
  const mode=displayModes[6];
  const content=mode==='timeline'?facilityTimeline(rooms,records):mode==='calendar'?calendar(records,bookingRow):list(records,bookingRow);
  const search='<div class="actions calendar-toolbar"><label>日付 <input class="filter" id="availableDay" type="date" value="'+esc(availability?.day||bookingDay||date())+'"></label>'+
    '<label>開始 <input class="filter" id="availableStart" type="time" value="'+esc(availability?.start||'09:00')+'"></label>'+
    '<label>終了 <input class="filter" id="availableEnd" type="time" value="'+esc(availability?.end||'10:00')+'"></label>'+
    btn('空き施設を検索','find-rooms','primary')+(availability?btn('検索を解除','clear-rooms'):'')+'<span id="availableError" role="alert"></span></div>';
  const results=availability?'<div class="actions calendar-details">'+(rooms.length?rooms.map(f=>registrationAllowed('booking',f.building)?btn(f.name,'apply-available:'+data.facilities.indexOf(f)):tag(f.name)).join(''):'<p class="empty">指定の時間帯に空いている施設はありません。</p>')+'</div>':'';
  return section('予約状況',controls,search+results+content);
}
const minutesOf = time => Number(time.slice(0,2))*60+Number(time.slice(3,5));
const hourText = hour => String(hour).padStart(2,'0')+':00';
const shiftDay = (day,delta) => {
  const d=new Date(day+'T00:00:00Z');
  d.setUTCDate(d.getUTCDate()+delta);
  return d.toISOString().slice(0,10);
};
function facilityTimeline(rooms,records){
  const day=bookingDay||date();
  const todayBookings=records.filter(r=>r.date===day);
  const first=Math.min(8,...todayBookings.map(r=>Math.floor(minutesOf(r.start)/60)));
  const end=Math.max(20,...todayBookings.map(r=>Math.ceil(minutesOf(r.end)/60)));
  const hours=Array.from({length:end-first},(_,i)=>first+i);
  const span=(end-first)*60;
  const header='<div class="timeline-label">施設</div><div class="timeline-hours">'+hours.map(h=>'<span>'+hourText(h)+'</span>').join('')+'</div>';
  const rows=rooms.map(f=>{
    const roomIndex=data.facilities.indexOf(f);
    const slots=registrationAllowed('booking',f.building)?hours.map(h=>'<button type="button" title="'+hourText(h)+' に予約" aria-label="'+esc(f.name)+' '+hourText(h)+' に予約" data-action="slot:'+roomIndex+':'+h+'"></button>').join(''):hours.map(()=>'<span></span>').join('');
    const bookings=todayBookings.filter(r=>r.room===f.name).map(r=>{
      const left=(minutesOf(r.start)-first*60)/span*100;
      const width=(minutesOf(r.end)-minutesOf(r.start))/span*100;
      return '<div class="timeline-booking '+(bookingStatus(r)==='申請中'?'booking-pending':'')+'" style="left:'+left+'%;width:'+width+'%" title="'+esc(r.start+'–'+r.end+' '+r.title+(r.user?' · 使用者 '+r.user:''))+'">'+esc(r.start+' '+r.title+(bookingStatus(r)==='申請中'?'（申請中）':''))+'</div>';
    }).join('');
    return '<div class="timeline-label"><strong>'+esc(f.name)+'</strong><small>'+esc(f.building)+' · '+esc(f.capacity)+'名</small></div><div class="timeline-track"><div class="timeline-slots">'+slots+'</div>'+bookings+'</div>';
  }).join('');
  const controls='<div class="row calendar-toolbar"><div class="actions">'+btn('前日','book-day:-1')+btn('今日','book-day:0')+btn('翌日','book-day:1')+'</div><input class="filter" type="date" id="bookingDay" aria-label="予約日" value="'+esc(day)+'"></div>';
  const schedule=rooms.length?'<div class="timeline-scroll"><div class="timeline" style="--hours:'+hours.length+'">'+header+rows+'</div></div>':'<p class="empty">表示する施設がありません。</p>';
  return controls+schedule+(todayBookings.length?'<div class="calendar-details">'+list(todayBookings,bookingRow)+'</div>':'');
}
function calendar(records,renderRow){
  const [year,month]=months[page].split('-').map(Number);
  const offset=(new Date(Date.UTC(year,month-1,1)).getUTCDay()+6)%7;
  const count=new Date(Date.UTC(year,month,0)).getUTCDate();
  const cells=Array.from({length:Math.ceil((offset+count)/7)*7},(_,index)=>{
    const day=index-offset+1;
    if(day<1||day>count)return '<div class="calendar-blank"></div>';
    const key=months[page]+'-'+String(day).padStart(2,'0');
    const matches=records.filter(r=>r.date===key);
    return '<div class="calendar-day '+(key===date()?'is-today':'')+'"><span class="day-number">'+day+'</span>'+matches.map(r=>'<div class="calendar-entry '+(r.status==='申請中'?'booking-pending':page===4?'schedule-category':'')+'"'+(page===4?scheduleColorStyle(r.category||'その他'):'')+'>'+esc(r.start+' '+r.title+(r.status==='申請中'?'（申請中）':''))+'</div>').join('')+'</div>';
  }).join('');
  return monthControls()+'<div class="calendar-grid">'+['月','火','水','木','金','土','日'].map(d=>'<div class="calendar-weekday">'+d+'</div>').join('')+cells+'</div><div class="calendar-details">'+list(records.filter(r=>r.date.startsWith(months[page])),renderRow)+'</div>';
}
function input(label,name,value='',type='text'){return '<label>'+label+'<input required name="'+name+'" type="'+type+'" value="'+esc(value)+'"></label>';}
function personSuggestions(useNames=false){
  return data.people.map(p=>({value:useNames?p.name:p.number,label:personLabel(p)}));
}
function suggestInput(label,name,value,choices,required=true,multiple=false){
  const id='suggest-'+name;
  const optionList=choices.map(o=>'<option value="'+esc(o.value)+'" label="'+esc(o.label||o.value)+'"></option>').join('');
  return '<label>'+label+'<input name="'+name+'" value="'+esc(value)+'" list="'+id+'" autocomplete="off" '+(required?'required':'')+(multiple?' data-multiple-suggestions':'')+'></label><datalist id="'+id+'">'+optionList+'</datalist>';
}
function area(label,name,value='',rows=3){return '<label>'+label+'<textarea required name="'+name+'" rows="'+rows+'">'+esc(value)+'</textarea></label>';}
function select(label,name,values,selected,display){return '<label>'+label+'<select required name="'+name+'">'+options(values,selected,display)+'</select></label>';}
function editor(title,fields,callback,size=''){
  q('dialog').className=size;
  q('form').querySelector('button.primary').disabled=false;
  q('form').querySelector('button.primary').textContent='保存する';
  q('formTitle').textContent=title;
  q('fields').innerHTML=fields;
  q('error').textContent='';
  submit=callback;
  q('dialog').showModal();
}
const titleField = input('件名','title');
const period = () => input('日付','date',date(),'date')+input('開始時刻','start','09:00','time')+input('終了時刻','end','10:00','time');
const routeField = () => area('承認者（「、」または改行で順に入力）','route',data.route);
function recordPeriod(r){
  if(r.end<=r.start) throw Error('終了時刻は開始時刻より後にしてください。');
}
function bookingDates(from,to){
  if(to<from)throw Error('終了日は開始日以降にしてください。');
  const dates=[];
  const cursor=new Date(from+'T00:00:00Z');
  const last=new Date(to+'T00:00:00Z');
  while(cursor<=last){
    dates.push(cursor.toISOString().slice(0,10));
    cursor.setUTCDate(cursor.getUTCDate()+7);
  }
  return dates;
}
function booking(room,hour,slot){
  if(!registrationAllowed('booking'))return;
  if(room&&!registrationAllowed('booking',facilityBuilding(room)))return;
  const chosen=room||(facilityFilter==='すべて'?'':facilityFilter);
  const building=chosen?facilityBuilding(chosen):buildingFilter==='すべて'?'':buildingFilter;
  const buildings=[...new Set(data.facilities.map(f=>f.building))].filter(b=>registrationAllowed('booking',b));
  const day=slot?.day||(displayModes[6]==='timeline'&&bookingDay?bookingDay:date());
  const start=slot?.start||(hour===undefined?'09:00':hourText(hour));
  const end=slot?.end||(hour===undefined?'10:00':hour===23?'23:59':hourText(hour+1));
  editor('施設を申請',titleField+'<div class="form-inline">'+suggestInput('登録者','registrant',currentPerson()?.name||me,personSuggestions(true))+suggestInput('使用者','user',currentPerson()?.name||me,personSuggestions(true))+'</div>'+select('区分','bookingBuilding',['',...buildings],building,v=>v||'区分を選択')
    +'<label>施設<select required name="room"></select></label>'
    +select('繰り返し','repeat',['単発','毎週'])+input('予約日・開始日','date',day,'date')
    +'<div id="weeklyUntil" hidden>'+input('繰り返し終了日','until',day,'date')+'<p class="muted">開始日と同じ曜日に、終了日まで毎週予約します。</p></div>'
    +select('時間の指定方法','slotMode',['時刻指定','高校','大学'],undefined,v=>v==='時刻指定'?v:v+'の時間割')
    +'<div class="form-inline" id="bookingClock">'+input('開始時刻','start',start,'time')+input('終了時刻','end',end,'time')+'</div>'+
    '<label hidden id="bookingPeriodLabel">時限<select name="period"></select></label>',r=>{
    if(!r.room||facilityBuilding(r.room)!==r.bookingBuilding)throw Error('区分と施設を選択してください。');
    requireRegistration('booking',r.bookingBuilding);
    const timetable=r.slotMode==='高校'||r.slotMode==='大学'?data.timetables[r.slotMode][r.period]:null;
    if(r.slotMode!=='時刻指定'&&!timetable)throw Error('時間割の時限を選択してください。');
    if(timetable){r.start=timetable.start;r.end=timetable.end;}
    recordPeriod(r);
    const weekly=r.repeat==='毎週';
    const dates=weekly?bookingDates(r.date,r.until):[r.date];
    const conflict=dates.find(day=>!roomIsFree(r.room,day,r.start,r.end));
    if(conflict)throw Error(conflict+' の指定の時間帯に予約があります。');
    const applicationId=crypto.randomUUID();
    for(const day of dates)data.bookings.push({title:r.title,room:r.room,date:day,start:r.start,end:r.end,registrant:r.registrant,user:r.user,weekly,status:'申請中',applicationId,
      applicantNumber:currentPerson()?.number,timetable:timetable?r.slotMode+' '+timetable.label:''});
    months[6]=r.date.slice(0,7);
    bookingDay=r.date;
  });
  const form=q('form').elements;
  const syncRooms=selected=>{
    const rooms=facilityNames().filter(name=>facilityBuilding(name)===form.bookingBuilding.value);
    form.room.innerHTML=options(['',...rooms],selected||'',v=>v||(rooms.length?'部屋を選択':'先に区分を選択'));
    form.room.disabled=!rooms.length;
  };
  form.bookingBuilding.onchange=()=>syncRooms();
  syncRooms(chosen);
  form.slotMode.onchange=()=>{
    const periods=data.timetables[form.slotMode.value];
    q('bookingClock').hidden=!!periods;
    q('bookingPeriodLabel').hidden=!periods;
    form.start.disabled=!!periods;form.end.disabled=!!periods;
    form.period.disabled=!periods;form.period.required=!!periods;
    form.period.innerHTML=periods?options(['',...periods.map((_,i)=>String(i))],undefined,i=>i===''?'時限を選択':periods[i].label+'　'+periods[i].start+'–'+periods[i].end):'';
  };
  form.slotMode.onchange();
  const until=q('weeklyUntil').querySelector('input');
  until.disabled=true;
  form.repeat.onchange=e=>{
    const weekly=e.target.value==='毎週';
    q('weeklyUntil').hidden=!weekly;
    until.disabled=!weekly;
    if(weekly&&until.value<form.date.value)until.value=form.date.value;
  };
}
function phoneFields(person){
  return '<div class="form-inline"><label>内線番号（任意）<input type="tel" name="extension" value="'+esc(person?.extension)+'"></label>'+
    '<label>外線番号（任意）<input type="tel" name="externalPhone" value="'+esc(person?.externalPhone)+'"></label></div>';
}
function ownPhoneEditor(){
  const person=currentPerson();
  if(!person)return;
  editor('自分の内線・外線を編集','<p class="muted">'+esc(personLabel(person))+'</p>'+phoneFields(person),r=>{
    if(currentPerson()?.number!==person.number)throw Error('自分の連絡先だけを編集できます。');
    person.extension=r.extension||'';
    person.externalPhone=r.externalPhone||'';
  });
}
function person(index){
  if(!isAdmin)return;
  const previous=data.people[index];
  const rows=data.org.map((o,i)=>{
    const assigned=previous&&affiliation(o,previous.number);
    return '<div class="assignment-row"><label class="member"><input type="checkbox" name="member" value="'+i+'" '+(assigned?'checked':'')+'>'+esc(o.title)+'</label>'+select('役職','assignment-'+i,['役職なし',...orderedRoles()],assigned?.role||'役職なし')+'</div>';
  }).join('');
  editor(previous?'個人を編集':'個人を登録','<div class="form-inline">'+input('氏名','name',previous?.name)+
    '<label>ふりがな（任意）<input name="furigana" value="'+esc(previous?.furigana)+'"></label>'+input('社内番号','number',previous?.number)+'</div>'+
    '<fieldset><legend>所属・兼務と部署別の役職</legend>'+rows+'</fieldset>',(r,formData)=>{
    if(data.people.some((p,i)=>p.number===r.number&&i!==index)) throw Error('その社内番号はすでに登録されています。');
    const assignments=new Set(formData.getAll('member'));
    data.org.forEach((o,i)=>{
      o.assignments=o.assignments.filter(a=>a.number!==r.number&&a.number!==previous?.number);
      if(assignments.has(String(i))){
        const role=r['assignment-'+i];
        o.assignments.push({number:r.number,role:role==='役職なし'?'':role});
      }
    });
    const record={...previous,name:r.name,number:r.number,furigana:r.furigana||''};

    if(previous){
      for(const event of data.events) if(event.scope===peopleKey(previous)||event.scope===previous.name) event.scope=peopleKey(r);
      if(scheduleFilter===peopleKey(previous))scheduleFilter=peopleKey(r);
      for(const request of data.requests) if(request.attendance?.number===previous.number) request.attendance.number=r.number;
      if(attendancePerson===previous.number)attendancePerson=r.number;
      if(data.legacyAttendanceNumber===previous.number)data.legacyAttendanceNumber=r.number;
      for(const entry of data.bulkApprovalSettings)if(entry.number===previous.number)entry.number=r.number;
      for(const team of data.routeTeams)team.members=team.members.map(n=>n===previous.number?r.number:n);
      for(const booking of data.bookings)if(booking.applicantNumber===previous.number)booking.applicantNumber=r.number;
      for(const task of data.todos)if(task.ownerNumber===previous.number)task.ownerNumber=r.number;
      for(const post of data.posts){
        if(post.authorNumber===previous.number)post.authorNumber=r.number;
        for(const response of post.responses||[])if(response.number===previous.number)response.number=r.number;
        if(post.audience?.mode==='指定個人')post.audience.targets=post.audience.targets.map(number=>number===previous.number?r.number:number);
      }
      for(const p of data.registrationPermissions)if(p.number===previous.number)p.number=r.number;
      for(const kind of data.requestTypes)for(const preset of kind.routes){
        for(const key of ['approvers','viewers'])if(preset[key])preset[key]=splitNames(preset[key]).map(n=>n===previous.number?r.number:n).join('、');
        if(preset.decision===previous.number)preset.decision=r.number;
        for(const entry of preset.entries||[])if(entry.number===previous.number)entry.number=r.number;
      }
      for(const request of data.requests){
        if(request.applicantNumber===previous.number)request.applicantNumber=r.number;
        if(request.subjectNumber===previous.number)request.subjectNumber=r.number;
        if(request.draftInput?.subjectNumber===previous.number)request.draftInput.subjectNumber=r.number;
        request.route=request.route.map(n=>n===previous.number?r.number:n);
        for(const group of request.routeGroups||[])group.members=group.members.map(n=>n===previous.number?r.number:n);
        if(request.stepVotes)request.stepVotes=request.stepVotes.map(n=>n===previous.number?r.number:n);
        if(request.viewers)request.viewers=request.viewers.map(n=>n===previous.number?r.number:n);
      }
      data.people[index]=record;
    }else data.people.push(record);
  });
}
function organizationView(){
  const branch=parent=>data.org.filter(o=>(o.parent||'')===parent).map(o=>{
    const members=[...o.assignments].sort((a,b)=>rankOf(a.role)-rankOf(b.role)).flatMap(a=>{
      const person=data.people.find(p=>p.number===a.number);
      return person?[person.name+(a.role?'（'+a.role+'）':'')]:[];
    });
    const children=branch(o.title);
    const manage=isAdmin?btn('編集','org:'+data.org.indexOf(o)):'';
    return '<li><div class="org-node"><div class="org-node-heading"><strong>'+esc(o.title)+'</strong>'+manage+'</div>'+
      (members.length?'<details><summary>'+members.length+'名</summary><ul class="org-members">'+members.map(name=>'<li>'+esc(name)+'</li>').join('')+'</ul></details>':'<span class="muted">0名</span>')+
      '</div>'+(children?'<ul class="org-level">'+children+'</ul>':'')+'</li>';
  }).join('');
  const roots=branch('');
  const chart=roots?'<div class="org-chart-scroll" tabindex="0" role="region" aria-label="組織図・横スクロール"><ul class="org-level org-root"><li><div class="org-node org-company"><strong>全社</strong></div><ul class="org-level">'+roots+'</ul></li></ul></div>':'<p class="empty">組織を追加してください。</p>';
  return section('組織図',isAdmin?go('役割登録',10)+btn('組織を追加','new:org','primary'):'',chart);
}
function roleSettings(){
  if(!isAdmin)return '';
  return section('役職と順位',btn('役職を追加','new:role','primary'),list(orderedRoles(),role=>item(role,'順位 '+rankOf(role),btn('編集','role:'+data.roles.indexOf(role)))))+teamView();
}
function roleEditor(index){
  if(!isAdmin)return;
  const previous=data.roles[index];
  editor(previous?'役職を編集':'役職を登録','<div class="form-inline">'+input('役職名','name',previous)+input('順位（1が最上位）','rank',previous?rankOf(previous):Math.max(0,...data.roleRanks.map(r=>r.rank))+1,'number')+'</div>',r=>{
    const rank=Number(r.rank);
    if(!Number.isInteger(rank)||rank<1)throw Error('順位は1以上の整数で入力してください。');
    if(r.name==='役職なし'||data.roles.some((role,i)=>role===r.name&&i!==index))throw Error('別の役職名を入力してください。');
    if(previous){
      for(const o of data.org) for(const a of o.assignments) if(a.role===previous)a.role=r.name;
      for(const kind of data.requestTypes)for(const preset of kind.routes){
        for(const entry of preset.entries||[])if(entry.role===previous)entry.role=r.name;
        if(!preset.roles)continue;
        for(const key of ['approvers','viewers'])preset.roles[key]=preset.roles[key].map(role=>role===previous?r.name:role);
        if(preset.roles.decision===previous)preset.roles.decision=r.name;
      }
      for(const p of data.registrationPermissions)if(p.targetType==='role'&&p.target===previous)p.target=r.name;
      data.roles[index]=r.name;
    }else data.roles.push(r.name);
    data.roleRanks=data.roleRanks.filter(entry=>entry.role!==previous);
    data.roleRanks.push({role:r.name,rank});
  });
}
function org(index){
  if(!isAdmin)return;
  const previous=data.org[index];
  const excluded=new Set(previous?[previous.title]:[]);
  for(let i=0;i<data.org.length;i++) for(const o of data.org) if(excluded.has(o.parent))excluded.add(o.title);
  const parents=data.org.filter(o=>!excluded.has(o.title)).map(o=>o.title);
  const assigned=previous?.assignments||[];
  const members='<fieldset><legend>所属メンバー</legend><div class="member-list">'+data.people.map(p=>'<label class="member"><input type="checkbox" name="member" value="'+esc(p.number)+'" '+(assigned.some(a=>a.number===p.number)?'checked':'')+'>'+esc(personLabel(p))+'</label>').join('')+'</div></fieldset>';
  editor(previous?'組織を編集':'組織を登録','<div class="form-inline">'+input('組織名','title',previous?.title)+select('上位組織','parent',['上位なし',...parents],previous?.parent||'上位なし')+'</div>'+members,(r,formData)=>{
    if(['全社','上位なし'].includes(r.title)||data.org.some((o,i)=>o.title===r.title&&i!==index))throw Error('別の組織名を入力してください。');
    if(r.parent!=='上位なし'&&!parents.includes(r.parent))throw Error('上位組織を選び直してください。');
    const record={title:r.title,parent:r.parent==='上位なし'?'':r.parent,assignments:formData.getAll('member').map(number=>({number,role:assigned.find(a=>a.number===number)?.role||''}))};
    if(!previous){data.org.push(record);return;}
    for(const o of data.org)if(o.parent===previous.title)o.parent=r.title;
    for(const kind of data.requestTypes)for(const route of kind.routes){
      if(route.department===previous.title)route.department=r.title;
      for(const entry of route.entries||[])if(entry.department===previous.title)entry.department=r.title;
    }
    for(const event of data.events)if(event.scope===previous.title)event.scope=r.title;
    for(const request of data.requests)if(request.draftInput?.requestDepartment===previous.title)request.draftInput.requestDepartment=r.title;
    if(scheduleFilter===previous.title)scheduleFilter=r.title;
    for(const post of data.posts){
      if(post.department===previous.title)post.department=r.title;
      if(post.audience?.mode==='指定部署')post.audience.targets=post.audience.targets.map(name=>name===previous.title?r.title:name);
    }
    if(boardDepartment===previous.title)boardDepartment=r.title;
    for(const p of data.registrationPermissions)for(const [key,rule] of Object.entries(p.features))if(key!=='booking')rule.departments=rule.departments.map(o=>o===previous.title?r.title:o);
    for(const p of data.registrationPermissions)if(p.targetType==='department'&&p.target===previous.title)p.target=r.title;
    data.org[index]=record;
  });
}
const attachmentField='<label>添付資料（任意）<input type="file" name="attachment" multiple accept=".pdf,.png,.jpg,.jpeg,.gif,.webp,.txt,.csv,image/png,image/jpeg,image/gif,image/webp,application/pdf,text/plain,text/csv"></label><p class="muted">PDF・画像・テキスト・CSV。1回の添付は合計2 MBまで。</p>';
function attachmentLinks(record,collection){
  return attachmentsFor(record).map((file,i)=>btn('添付をプレビュー · '+file.name,'preview:'+collection+':'+data[collection].indexOf(record)+':'+i)).join('');
}
const allowedTypes={pdf:'application/pdf',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',txt:'text/plain',csv:'text/plain'};
async function readAttachments(formData){
  const files=formData.getAll('attachment').filter(file=>file.name);
  if(files.reduce((total,file)=>total+file.size,0)>2000000)throw Error('添付資料の合計を2 MB以内にしてください。');
  return Promise.all(files.map(async file=>{
    const ext=file.name.split('.').pop().toLowerCase();
    if(!Object.hasOwn(allowedTypes,ext))throw Error('プレビュー対応形式のファイルを選択してください。');
    const type=allowedTypes[ext];
    const url=await new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>resolve(reader.result);
      reader.onerror=()=>reject(Error('添付資料を読み込めませんでした。'));
      reader.readAsDataURL(file);
    });
    return {name:file.name,type,base64:url.split(',')[1]};
  }));
}
const previewUrls=[];
function attachmentElement(file,urls){
  const bytes=Uint8Array.from(atob(file.base64),c=>c.charCodeAt(0));
  if(file.type==='text/plain'){
    const pre=document.createElement('pre');
    pre.textContent=new TextDecoder().decode(bytes);
    return pre;
  }
  const url=URL.createObjectURL(new Blob([bytes],{type:file.type}));
  urls.push(url);
  const element=document.createElement(file.type==='application/pdf'?'iframe':'img');
  element.src=url;
  element.title=file.name;
  if(element.tagName==='IMG')element.alt=file.name;
  return element;
}
function showAttachment(collection,index,fileIndex){
  closePreview();
  const record=data[collection]?.[index];
  if(!record||(collection==='posts'&&!canSeePost(record)&&!(page===5&&canOpenPost(record)))||(collection==='requests'&&!canSeeRequest(record)))return;
  const file=attachmentsFor(record)[fileIndex];
  if(!file)return;
  q('previewTitle').textContent=file.name;
  q('previewBody').append(attachmentElement(file,previewUrls));
  q('preview').hidden=false;
  document.body.classList.add('preview-open');
  q('previewClose').focus();
}
function closePreview(){
  q('preview').hidden=true;
  document.body.classList.remove('preview-open');
  q('previewBody').replaceChildren();
  for(const url of previewUrls)URL.revokeObjectURL(url);
  previewUrls.length=0;
}
q('previewClose').onclick=closePreview;
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!q('preview').hidden&&!q('dialog').open)closePreview();
});
function newRecord(type){
  if(registrationFeatures.some(([key])=>key===type)&&!registrationAllowed(type))return;
  switch(type){
    case 'org': return org();
    case 'person': return person();
    case 'people-csv': return peopleCsvEditor();
    case 'booking': return booking();
    case 'route': if(!isAdmin)return;return editor('既定の承認ルート',routeField(),r=>{
      const route=splitNames(r.route);
      if(!route.length) throw Error('承認者を入力してください。');
      data.route=route.join('、');
    });
    case 'facility': return facilityEditor();
    case 'facility-group': return facilityGroupEditor();
    case 'role': return roleEditor();
    case 'request-category': return requestCategory();
    case 'request': return requestEditor();
    case 'event': return editor('予定を追加',titleField+select('対象','scope',scopes().filter(scope=>registrationAllowed('event',scope)),scheduleFilter==='すべて'?peopleKey(data.people.find(p=>p.name===me)||data.people[0]):scheduleFilter,scopeLabel)+select('予定区分','category',data.scheduleCategories,categoryFilter)+period(),r=>{
      requireRegistration('event',r.scope);
      recordPeriod(r);
      data.events.push(r);
    });
    case 'post': return postEditor();
    case 'todo': return todoEditor();
  }
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-action]');
  if(!button)return;
  const [action,value,index,fileIndex]=button.dataset.action.split(':');
  switch(action){
    case 'page': if([9,10,11,13].includes(Number(value))&&!isAdmin)return;closePreview();page=Number(value)===8?6:Number(value);if(page===6)facilityTab=Number(value)===8?'applications':'schedule';render();window.scrollTo(0,0);return;
    case 'new': return newRecord(value);
    case 'org': return org(Number(value));
    case 'person': return person(Number(value));
    case 'team-editor': return teamEditor(value===undefined?undefined:Number(value));
    case 'own-phones': return ownPhoneEditor();
    case 'role': return roleEditor(Number(value));
    case 'permissions': return permissionEditor(Number(value));
    case 'department-permissions': return permissionEditor(Number(value),'department');
    case 'role-permissions': return permissionEditor(Number(value),'role');
    case 'attendance': return attendanceForm(Number(value));
    case 'preview': return showAttachment(value,index,fileIndex);
    case 'home-approvals':
      page=2;requestListMode='approvals';approvalCategory='すべて';selectedRequest=undefined;bulkRequestSelection.clear();render();window.scrollTo(0,0);return;
    case 'home-post': {
      const post=data.posts[Number(value)];
      if(!canSeePost(post))return;
      page=5;boardMode='published';boardReadFilter='すべて';boardDepartment='すべて';boardQuery='';
      post.read=true;selectedPost=post;save();window.scrollTo(0,0);return;
    }
    case 'board-mode':
      boardMode=value;selectedPost=undefined;boardReadFilter='すべて';boardDepartment='すべて';boardQuery='';render();return;
    case 'edit-post': return postEditor(data.posts[Number(value)]);
    case 'repost': return postEditor(data.posts[Number(value)],true);
    case 'withdraw-post': {
      const post=data.posts[Number(value)];
      if(!canManagePost(post)||!['公開中','予約中'].includes(postState(post)))return;
      if(!window.confirm('このお知らせを取り下げますか？'))return;
      post.withdrawnAt=Date.now();boardMode='managed';selectedPost=post;
      break;
    }
    case 'board-post':
      closePreview();
      if(!canOpenPost(data.posts[Number(value)]))return;
      selectedPost=data.posts[Number(value)];
      if(boardMode==='published')selectedPost.read=true;
      localStorage.setItem(dbKey,JSON.stringify(data));
      q('boardResults').innerHTML=boardResults();
      renderBoardDetail();
      q('boardResults').querySelector('[aria-pressed="true"]')?.focus();
      return;
    case 'mode': displayModes[page]=value;render();return;
    case 'month': {
      if(value==='0')months[page]=date().slice(0,7);
      else{
        const [year,month]=months[page].split('-').map(Number);
        months[page]=new Date(Date.UTC(year,month-1+Number(value),1)).toISOString().slice(0,7);
      }
      render();return;
    }
    case 'schedule-colors': if(!isAdmin)return;showScheduleSettings=!showScheduleSettings;render();return;
    case 'schedule-category': return scheduleCategoryEditor(value===undefined?undefined:Number(value));
    case 'open-facility-settings': if(!isAdmin)return;page=6;facilityTab='settings';render();return;
    case 'facility-tab': if(!['schedule','applications'].includes(value)&&!(value==='settings'&&isAdmin))return;facilityTab=value;render();return;
    case 'booking-decision': if(!decideBooking(Number(value),'確定'))return;break;
    case 'booking-reject': if(!decideBooking(Number(value),'却下'))return;break;
    case 'period-edit': return timetableEditor(value,index===undefined?undefined:Number(index));
    case 'find-rooms': {
      const day=q('availableDay').value,start=q('availableStart').value,end=q('availableEnd').value;
      if(!day||!start||!end||end<=start){q('availableError').textContent='日付・開始・終了を正しく入力してください。';return;}
      availability={day,start,end};bookingDay=day;months[6]=day.slice(0,7);render();return;
    }
    case 'clear-rooms': availability=undefined;render();return;
    case 'apply-available': return booking(data.facilities[Number(value)]?.name,undefined,availability);
    case 'slot': return booking(data.facilities[Number(value)].name,Number(index));
    case 'book-day': availability=undefined;bookingDay=value==='0'?date():shiftDay(bookingDay||date(),Number(value));render();return;
    case 'edit-facility': return facilityEditor(Number(value));
    case 'facility-group': return facilityGroupEditor(Number(value));
    case 'export': return exportCsv(value);
    case 'kind': return requestType(Number(value));
    case 'add-route': return typeRoute(Number(value));
    case 'edit-route': return typeRoute(Number(value),Number(index));
    case 'request-list':
      requestListMode=value;bulkRequestSelection.clear();selectedRequest=undefined;render();return;
    case 'application-status':
      applicationStatus=value;selectedRequest=undefined;render();return;
    case 'edit-request-draft': return requestEditor(data.requests[Number(value)]);
    case 'bulk-settings': return bulkApprovalEditor();
    case 'bulk-approve': {
      if(!bulkEnabled()||requestListMode!=='approvals')return;
      const targets=requestListRows().filter(r=>bulkRequestSelection.has(r)&&bulkEligible(r));
      if(!targets.length||!window.confirm(targets.length+'件を一括承認しますか？'))return;
      for(const r of targets)approveRequest(r);
      bulkRequestSelection.clear();
      break;
    }
    case 'request-item':
      closePreview();
      if(!requestListRows().includes(data.requests[Number(value)]))return;
      selectedRequest=data.requests[Number(value)];
      q('requestResults').innerHTML=requestResults();
      renderRequestDetail();
      q('requestResults').querySelector('[aria-pressed="true"]')?.focus();
      return;
    case 'revise-request': return reviseRequest(data.requests[Number(value)]);
    case 'request-pdf': return exportRequestPdf(data.requests[Number(value)]);
    case 'post-response': if(!recordPostResponse(data.posts[Number(value)],index,fileIndex))return;break;
    case 'approve': {
      approveRequest(data.requests[value]);
      break;
    }
    case 'reject': if(canActOnRequest(data.requests[value])){appendRequestLog(data.requests[value],'差し戻し');data.requests[value].status='差し戻し';}break;
    case 'deny': if(canActOnRequest(data.requests[value])){appendRequestLog(data.requests[value],'却下');data.requests[value].status='却下';}break;
    case 'toggle-read': if(canSeePost(selectedPost))selectedPost.read=!selectedPost.read;break;
    case 'todo-edit': return todoEditor(data.todos[Number(value)]);
    case 'todo-toggle': {
      const task=data.todos[Number(value)];
      if(!ownsTodo(task))return;
      toggleTodo(task);
      break;
    }
    case 'todo-delete':
      if(!ownsTodo(data.todos[Number(value)])||!window.confirm('このToDoを削除しますか？'))return;
      data.todos.splice(Number(value),1);
      break;
    case 'cancel': {
      const reservation=data.bookings[Number(value)];
      if(!reservation||(!isAdmin&&reservation.applicantNumber!==currentPerson()?.number))return;
      if(window.confirm('この予約を取り消しますか？'))data.bookings.splice(Number(value),1);
      break;
    }
  }
  save();
});
document.addEventListener('change',e=>{
  const {id,value}=e.target;
  if(e.target.dataset?.bulkIndex!==undefined){
    const r=data.requests[Number(e.target.dataset.bulkIndex)];
    if(!bulkEnabled()||!requestListRows().includes(r)||!bulkEligible(r))return;
    if(e.target.checked)bulkRequestSelection.add(r);else bulkRequestSelection.delete(r);
    const button=q('view').querySelector('[data-action="bulk-approve"]');
    if(button)button.disabled=bulkRequestSelection.size===0;
    return;
  }
  if(id==='approvalCategory'){
    approvalCategory=value;bulkRequestSelection.clear();selectedRequest=undefined;
  }
  else if(id==='scopeFilter')scheduleFilter=value;
  else if(id==='categoryFilter')categoryFilter=value;
  else if(id==='facilityFilter')facilityFilter=value;
  else if(id==='buildingFilter'){
    buildingFilter=value;
    if(value!=='すべて'&&facilityFilter!=='すべて'&&facilityBuilding(facilityFilter)!==value)facilityFilter='すべて';
  }
  else if(id==='bookingDay'){if(!value)return;availability=undefined;bookingDay=value;}
  else if(id==='todoFilter')todoFilter=value;
  else if(id==='boardReadFilter'){boardReadFilter=value;selectedPost=undefined;}
  else if(id==='boardDepartment')boardDepartment=value;
  else if(id==='boardSort')boardSort=value;
  else if(id==='attendancePerson')attendancePerson=value;
  else return;
  render();q(id).focus();
});
document.addEventListener('input',e=>{
  if(e.target.hasAttribute('data-multiple-suggestions')){
    const prefix=e.target.value.match(/^.*[、,，]\s*/)?.[0]||'';
    e.target.list.innerHTML=personSuggestions().map(o=>'<option value="'+esc(prefix+o.value)+'" label="'+esc(o.label)+'"></option>').join('');
  }
  if(e.target.id==='boardQuery'){
    boardQuery=e.target.value;
    q('boardResults').innerHTML=boardResults();
    renderBoardDetail();
  }
  if(e.target.id==='personQuery'){
    personQuery=e.target.value;
    q('personResults').innerHTML=personResults();
  }
});
q('close').onclick=()=>q('dialog').close();
q('form').onsubmit=async e=>{
  e.preventDefault();
  const formData=new FormData(e.currentTarget);
  const values=Object.fromEntries([...formData].filter(([name])=>!['member','attachment','extraViewer','approvalRole','viewerRole','peopleCsv','audienceDepartment','audiencePerson','keepRequestFile'].includes(name)&&!name.startsWith('permission-scope-')).map(([name,value])=>[name,value.trim()]));
  const snapshot=JSON.stringify(data);
  const submitButton=e.submitter;
  submitButton.disabled=true;
  try{
    if(Object.entries(values).some(([key,value])=>!value&&!['workflowApprovers','workflowViewers','publishEnd','todoDue','todoRepeatUntil','extension','externalPhone','furigana'].includes(key)))throw Error('すべての項目を入力してください。');
    await submit(values,formData);save();q('dialog').close();
  }catch(error){
    data=JSON.parse(snapshot);
    q('error').textContent=error.name==='QuotaExceededError'?'ブラウザの保存容量を超えました。添付資料のサイズを減らしてください。':error.message;
  }finally{submitButton.disabled=false;}
};
render();
let boardStateSnapshot=data.posts.map(post=>postState(post)).join('|');
setInterval(()=>{
  if((page!==0&&page!==5)||q('dialog').open)return;
  const next=data.posts.map(post=>postState(post)).join('|');
  if(next!==boardStateSnapshot){boardStateSnapshot=next;render();}
},1000);
