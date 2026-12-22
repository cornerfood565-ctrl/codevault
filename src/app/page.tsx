'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Activity, Archive, Bell, Check, Clock3, Code2, Database, FileCode2, Folder, FolderPlus, HardDrive, LayoutDashboard, LockKeyhole, LogOut, MoreHorizontal, Pin, Search, Settings, Star, UploadCloud, UserRound, Save, X } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

type Project = {
  id: string; name: string; description: string; status: 'Complete'|'Incomplete';
  language: string; category: string; tags: string[]; icon: string; cover_url: string|null;
  is_pinned: boolean; is_favorite: boolean; created_at: string; updated_at: string;
  latest_version_id: string|null; versions?: { count: number }[];
};
type SelectedFile = File & { webkitRelativePath?: string };
type VersionRow = { id:string; version_number:number; description:string; total_bytes:number; file_count:number; created_at:string; projects?:{name:string}|null };
type ActivityRow = { id:string; action:string; details:Record<string,unknown>; created_at:string; projects?:{name:string}|null };

export default function Home() {
  const supabase = useMemo(() => createClient(), []);
  const [user,setUser] = useState<{id:string;email?:string;created_at?:string;user_metadata?:Record<string,unknown>}|null>(null);
  const [profileName,setProfileName] = useState('');
  const [profileDraft,setProfileDraft] = useState('');
  const [profileSaving,setProfileSaving] = useState(false);
  const [profileLoading,setProfileLoading] = useState(false);
  const [lastLogin,setLastLogin] = useState<string|null>(null);
  const [loginRows,setLoginRows] = useState<{id:string;logged_in_at:string}[]>([]);
  const [authReady,setAuthReady] = useState(false);
  const [authBusy,setAuthBusy] = useState(false);
  const [projects,setProjects] = useState<Project[]>([]);
  const [orgId,setOrgId] = useState<string|null>(null);
  const [query,setQuery] = useState('');
  const [filter,setFilter] = useState('All projects');
  const [sort,setSort] = useState('Recently updated');
  const [view,setView] = useState<'grid'|'list'>('grid');
  const [modal,setModal] = useState(false);
  const [name,setName] = useState('');
  const [description,setDescription] = useState('');
  const [status,setStatus] = useState<'Complete'|'Incomplete'>('Incomplete');
  const [language,setLanguage] = useState('Unknown');
  const [category,setCategory] = useState('Other');
  const [tags,setTags] = useState('');
  const [versionNotes,setVersionNotes] = useState('Initial upload');
  const [files,setFiles] = useState<SelectedFile[]>([]);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState('');
  const [menuProject,setMenuProject] = useState<string|null>(null);
  const [sidebarPanel,setSidebarPanel] = useState<'dashboard'|'projects'|'versions'|'activity'|'trash'|'settings'>('dashboard');
  const [panelLoading,setPanelLoading] = useState(false);
  const [versionRows,setVersionRows] = useState<VersionRow[]>([]);
  const [activityRows,setActivityRows] = useState<ActivityRow[]>([]);
  const [trashProjects,setTrashProjects] = useState<Project[]>([]);
  const [selectedProject,setSelectedProject] = useState<Project|null>(null);
  const [projectFileRows,setProjectFileRows] = useState<{id:string;name:string;path:string;byte_size:number;content_type:string}[]>([]);
  const fileInput=useRef<HTMLInputElement>(null);
  const folderInput=useRef<HTMLInputElement>(null);

  const loadProjects=useCallback(async (uid:string) => {
    if(!supabase) return;
    const {data:membership,error:memberError}=await supabase.from('memberships').select('organization_id').eq('user_id',uid).limit(1).maybeSingle();
    if(memberError) { setMessage(memberError.message); return; }
    if(!membership?.organization_id) { setProjects([]); setOrgId(null); return; }
    setOrgId(membership.organization_id);
    const {data,error}=await supabase.from('projects').select('id,name,description,status,language,category,tags,icon,cover_url,is_pinned,is_favorite,created_at,updated_at,latest_version_id,project_versions(count)').eq('organization_id',membership.organization_id).is('deleted_at',null).order('updated_at',{ascending:false});
    if(error) setMessage(error.message); else setProjects((data??[]) as unknown as Project[]);
  },[supabase]);

  useEffect(()=>{
    if(!supabase){setAuthReady(true);return;}
    supabase.auth.getSession().then(({data})=>{const u=data.session?.user;setUser(u?{id:u.id,email:u.email,created_at:u.created_at,user_metadata:u.user_metadata}:null);setAuthReady(true);});
    const {data:{subscription}}=supabase.auth.onAuthStateChange((event,session)=>{const u=session?.user;setUser(u?{id:u.id,email:u.email,created_at:u.created_at,user_metadata:u.user_metadata}:null);if(event==='SIGNED_IN'&&u){const loggedAt=new Date().toISOString();setLastLogin(loggedAt);window.setTimeout(()=>{void supabase.from('profiles').upsert({id:u.id,last_login_at:loggedAt},{onConflict:'id'});void supabase.from('developer_login_events').insert({user_id:u.id});},0);}});
    return ()=>subscription.unsubscribe();
  },[supabase]);

  useEffect(()=>{if(user) void loadProjects(user.id); else {setProjects([]);setOrgId(null);setProfileName('');setProfileDraft('');}},[user,loadProjects]);

  useEffect(()=>{if(!supabase||!user)return;let active=true;setProfileLoading(true);supabase.from('profiles').select('display_name,last_login_at').eq('id',user.id).maybeSingle().then(({data})=>{if(!active)return;const fallback=String(user.user_metadata?.full_name||user.user_metadata?.name||user.email?.split('@')[0]||'Developer');const display=data?.display_name||fallback;setProfileName(display);setProfileDraft(display);setLastLogin(data?.last_login_at||null);setProfileLoading(false);});supabase.from('developer_login_events').select('id,logged_in_at').eq('user_id',user.id).order('logged_in_at',{ascending:false}).limit(5).then(({data})=>{if(active)setLoginRows(data??[]);});return()=>{active=false;};},[supabase,user]);

  async function saveProfile(){if(!supabase||!user||!profileDraft.trim())return;setProfileSaving(true);const {error}=await supabase.from('profiles').upsert({id:user.id,display_name:profileDraft.trim(),avatar_url:typeof user.user_metadata?.avatar_url==='string'?user.user_metadata.avatar_url:null},{onConflict:'id'});setProfileSaving(false);if(error){setMessage(error.message);return;}setProfileName(profileDraft.trim());setMessage('Developer profile updated.');}


  async function signInWithGoogle(){
    if(!supabase)return;
    setAuthBusy(true);setMessage('');
    const {error}=await supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:window.location.origin+'/auth/callback'}});
    if(error){setAuthBusy(false);setMessage(error.message);}
  }

  async function createProject(e:FormEvent){
    e.preventDefault(); if(!supabase||!user||!orgId||!name.trim())return;
    setBusy(true);setMessage('');
    const slug=name.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,55)+'-'+crypto.randomUUID().slice(0,6);
    const {data:project,error}=await supabase.from('projects').insert({organization_id:orgId,created_by:user.id,name:name.trim(),slug,description:description.trim(),status,language,category,tags:tags.split(',').map(t=>t.trim()).filter(Boolean)}).select('*').single();
    if(error||!project){setBusy(false);setMessage(error?.message??'Could not create project.');return;}
    await supabase.from('activity_logs').insert({organization_id:orgId,project_id:project.id,actor_id:user.id,action:'project_created',details:{project_name:project.name}});
    if(files.length){
      const totalBytes=files.reduce((n,f)=>n+f.size,0);
      const {data:version,error:versionError}=await supabase.from('project_versions').insert({project_id:project.id,version_number:1,description:versionNotes.trim(),uploaded_by:user.id,total_bytes:totalBytes,file_count:files.length}).select('*').single();
      if(versionError||!version){setBusy(false);setMessage('Project created, but version setup failed: '+(versionError?.message??'Unknown error'));await loadProjects(user.id);return;}
      const fileRows=[];
      for(const file of files){
        const relative=(file.webkitRelativePath||file.name).replace(/\\/g,'/').replace(/^\/+/, '');
        if(relative.split('/').some(part=>part==='..'||part==='.'||!part)){setBusy(false);setMessage('Unsafe file path rejected: '+file.name);return;}
        const objectPath=project.id+'/'+version.id+'/'+relative;
        const {error:uploadError}=await supabase.storage.from('codevault-projects').upload(objectPath,file,{upsert:false,contentType:file.type||'application/octet-stream'});
        if(uploadError){setBusy(false);setMessage('Project and version were created, but upload failed for '+file.name+': '+uploadError.message);await loadProjects(user.id);return;}
        fileRows.push({version_id:version.id,path:relative,name:relative.split('/').pop()||file.name,is_directory:false,content_type:file.type||'application/octet-stream',byte_size:file.size,storage_path:objectPath});
      }
      const {error:filesError}=await supabase.from('files').insert(fileRows);
      if(filesError){setBusy(false);setMessage('Files uploaded, but indexing metadata failed: '+filesError.message);await loadProjects(user.id);return;}
      await supabase.from('projects').update({latest_version_id:version.id}).eq('id',project.id);
    }
    setBusy(false);setModal(false);setName('');setDescription('');setFiles([]);setTags('');await loadProjects(user.id);
    setMessage(files.length?'Project created and source files uploaded.':'Project created successfully.');
  }

  async function toggleProject(project:Project,field:'is_pinned'|'is_favorite'){
    if(!supabase)return;
    const {error}=await supabase.from('projects').update({[field]:!project[field]}).eq('id',project.id);
    if(error)setMessage(error.message);else if(user)await loadProjects(user.id);
    setMenuProject(null);
  }

  async function openSidebarPanel(panel:'dashboard'|'projects'|'versions'|'activity'|'trash'|'settings'){
    setSidebarPanel(panel);setMessage('');
    if(panel==='dashboard'||panel==='projects'||panel==='settings'||!supabase||!orgId)return;
    setPanelLoading(true);
    if(panel==='versions'){
      const projectIds=projects.map(project=>project.id);
      if(!projectIds.length){setVersionRows([]);}else{
        const {data,error}=await supabase.from('project_versions').select('id,version_number,description,total_bytes,file_count,created_at,projects(name)').in('project_id',projectIds).order('created_at',{ascending:false}).limit(100);
        if(error)setMessage(error.message);else setVersionRows((data??[]) as unknown as VersionRow[]);
      }
    } else if(panel==='activity'){
      const {data,error}=await supabase.from('activity_logs').select('id,action,details,created_at,projects(name)').eq('organization_id',orgId).order('created_at',{ascending:false}).limit(100);
      if(error)setMessage(error.message);else setActivityRows((data??[]) as unknown as ActivityRow[]);
    } else {
      const {data,error}=await supabase.from('projects').select('id,name,description,status,language,category,tags,icon,cover_url,is_pinned,is_favorite,created_at,updated_at,latest_version_id,project_versions(count)').eq('organization_id',orgId).not('deleted_at','is',null).order('updated_at',{ascending:false});
      if(error)setMessage(error.message);else setTrashProjects((data??[]) as unknown as Project[]);
    }
    setPanelLoading(false);
  }
  async function moveToTrash(project:Project){
    if(!supabase||!user||!orgId)return;
    const {error}=await supabase.from('projects').update({deleted_at:new Date().toISOString()}).eq('id',project.id);
    if(error){setMessage(error.message);return;}
    await supabase.from('activity_logs').insert({organization_id:orgId,project_id:project.id,actor_id:user.id,action:'project_trashed',details:{project_name:project.name}});
    await loadProjects(user.id);setMessage('Project moved to Trash.');setMenuProject(null);
  }
  async function restoreProject(project:Project){
    if(!supabase||!user||!orgId)return;
    const {error}=await supabase.from('projects').update({deleted_at:null}).eq('id',project.id);
    if(error){setMessage(error.message);return;}
    await supabase.from('activity_logs').insert({organization_id:orgId,project_id:project.id,actor_id:user.id,action:'project_restored',details:{project_name:project.name}});
    setTrashProjects(rows=>rows.filter(row=>row.id!==project.id));await loadProjects(user.id);setMessage('Project restored.');
  }
  async function openProject(project:Project){
    if(!supabase)return;
    setSelectedProject(project);setProjectFileRows([]);setPanelLoading(true);setSidebarPanel('projects');
    if(project.latest_version_id){const {data,error}=await supabase.from('files').select('id,name,path,byte_size,content_type').eq('version_id',project.latest_version_id).order('path');if(error)setMessage(error.message);else setProjectFileRows((data??[]) as typeof projectFileRows);}
    setPanelLoading(false);
  }
  async function signOut(){if(supabase)await supabase.auth.signOut();setMessage('Signed out.');}
  const visible=projects.filter(p=>(filter==='All projects'||p.status===filter)&&[p.name,p.description,p.language,p.category,...p.tags].join(' ').toLowerCase().includes(query.toLowerCase())).sort((a,b)=>sort==='Name'?a.name.localeCompare(b.name):sort==='Most versions'?(b.versions?.[0]?.count??0)-(a.versions?.[0]?.count??0):Number(b.is_pinned)-Number(a.is_pinned));
  const versionCount=projects.reduce((n,p)=>n+(p.versions?.[0]?.count??0),0);
  const fileSize=(bytes:number)=>bytes<1048576?(bytes/1024).toFixed(0)+' KB':(bytes/1048576).toFixed(1)+' MB';

  if(!authReady)return <div className="auth-screen"><div className="auth-card">Loading CodeVault…</div></div>;
  if(!supabase)return <div className="auth-screen"><div className="auth-card"><div className="brand"><div className="brand-mark"><Database size={18}/></div>CodeVault</div><h1>Connect your workspace</h1><p>Supabase environment variables are missing. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to your Vercel project, then redeploy.</p><div className="notice"><LockKeyhole size={15}/> Never put a service-role key in browser environment variables.</div></div></div>;
  if(!user)return <div className="auth-screen auth-globe-screen">
    <div className="auth-showcase">
      <div className="showcase-topline"><div className="brand"><div className="brand-mark"><Database size={18}/></div><span>CodeVault</span></div></div>
      <div className="globe-stage" aria-label="Decorative globe with illuminated continents and floating project cards">
        <div className="globe-halo"/>
        <div className="globe-orbit globe-orbit-one"/>
        <div className="globe-orbit globe-orbit-two"/>
        <div className="developer-globe"><div className="globe-grid"/><svg className="globe-continents" viewBox="0 0 600 360" aria-hidden="true"><defs><linearGradient id="landGlow" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f3f5f7"/><stop offset=".48" stopColor="#aeb8c4"/><stop offset="1" stopColor="#65717e"/></linearGradient></defs><g fill="url(#landGlow)" stroke="#f3f6fa" strokeOpacity=".28" strokeWidth="2"><path d="M70 86 102 54 151 42 184 57 211 49 238 75 228 104 205 119 198 150 174 171 159 203 132 210 119 185 94 174 83 145 60 128Z"/><path d="m187 211 31 12 24 36-8 42-23 42-22-22-9-42-16-34Z"/><path d="m270 68 36-21 48 8 22 23 42-2 37 23 46 5 28 28-18 25-41-8-21 19-38-8-27 21-32-11-21 22-31-12-16-34-28-12-14-35Z"/><path d="m318 177 35-10 36 18 21 39-12 47-25 39-30-17-17-39-23-34Z"/><path d="m492 239 28-9 24 17-9 26-28 8-21-17Z"/></g></svg><div className="globe-shine"/></div>
        <div className="float-card float-project"><div className="float-card-icon"><Folder size={14}/></div><div><strong>Projects</strong><small>Everything in one place</small></div><span className="float-count">08</span></div>
        <div className="float-card float-code"><div className="float-card-icon"><Code2 size={14}/></div><div><strong>source.ts</strong><small>TypeScript · 2.4 KB</small></div><span className="live-dot"/></div>
        <div className="float-card float-version"><div className="float-card-icon"><Clock3 size={14}/></div><div><strong>Version 04</strong><small>Latest upload saved</small></div><Check size={14} className="float-check"/></div>
        <div className="float-card float-storage"><div className="float-card-icon"><LockKeyhole size={14}/></div><div><strong>Private storage</strong><small>Your workspace, protected</small></div></div>
        <div className="globe-caption"><span>01 / YOUR WORKSPACE</span><span>BUILT FOR WHAT YOU BUILD.</span></div>
      </div>
      <div className="showcase-footer"><span>Organize. Preserve. Build.</span><span>CODEVAULT © 2026</span></div>
    </div>
    <div className="auth-panel-wrap"><div className="auth-card google-only-card auth-panel">
      <div className="eyebrow"><span className="eyebrow-dot"/> INVITE-ONLY ACCESS</div>
      <h1>Your work deserves a vault.</h1><p>One private home for your source code, project files and every important version.</p>
      <button type="button" className="google-auth-button" disabled={authBusy} onClick={signInWithGoogle}><span aria-hidden="true">G</span>{authBusy?'Connecting to Google…':'Continue with Google'}</button>
      <div className="auth-trust"><LockKeyhole size={13}/><span>Secure sign-in · Approved accounts only</span></div>
      {message&&<div className="notice" role="status">{message}</div>}
      <div className="auth-panel-foot">By continuing, you enter your private CodeVault workspace.</div>
    </div></div>
  </div>;

  return <div className="app-shell">
    <aside className="sidebar"><div className="brand"><div className="brand-mark"><Database size={18}/></div><span>CodeVault</span></div><div className="workspace-label">Workspace</div><nav className="nav"><button className={sidebarPanel==='dashboard'?'active':''} onClick={()=>openSidebarPanel('dashboard')}><LayoutDashboard size={16}/>Dashboard</button><button className={sidebarPanel==='projects'?'active':''} onClick={()=>{setFilter('All projects');openSidebarPanel('projects')}}><Folder size={16}/>All projects</button><button onClick={()=>setModal(true)}><UploadCloud size={16}/>Upload files</button><button className={sidebarPanel==='versions'?'active':''} onClick={()=>openSidebarPanel('versions')}><Clock3 size={16}/>Version history</button><button className={sidebarPanel==='activity'?'active':''} onClick={()=>openSidebarPanel('activity')}><Activity size={16}/>Activity</button><button className={sidebarPanel==='trash'?'active':''} onClick={()=>openSidebarPanel('trash')}><Archive size={16}/>Trash</button><button className={sidebarPanel==='settings'?'active':''} onClick={()=>openSidebarPanel('settings')}><Settings size={16}/>Settings</button></nav><div className="sidebar-bottom"><div className="storage-card"><div className="storage-top"><span>Storage overview</span><HardDrive size={13}/></div><div className="storage-foot">Storage usage is calculated from your project versions.</div></div><div className="user-card"><button type="button" className="developer-profile-trigger" onClick={()=>openSidebarPanel('settings')}><div className="avatar">{(profileName||user.email||'CV').slice(0,2).toUpperCase()}</div><div className="user-meta"><strong>{profileName||'Developer'}</strong><small>{user.email}</small></div><Settings size={15}/></button><button className="signout-btn" title="Sign out" onClick={signOut}><LogOut size={14}/></button></div></div></aside>
    <main className="main"><header className="topbar"><div className="crumb">Workspace <span className="crumb-slash">/</span> <strong>{selectedProject?selectedProject.name:sidebarPanel==='projects'?'All projects':sidebarPanel==='versions'?'Version history':sidebarPanel==='activity'?'Activity':sidebarPanel==='trash'?'Trash':sidebarPanel==='settings'?'Settings':'Dashboard'}</strong></div><div className="top-actions"><div className="search"><Search size={14}/><input aria-label="Search projects" placeholder="Search projects..." value={query} onChange={e=>setQuery(e.target.value)}/></div><button className="icon-btn" aria-label="Notifications" onClick={()=>setMessage('You are all caught up.')}><Bell size={15}/></button></div></header>
    <div className="content"><div className="eyebrow"><span className="eyebrow-dot"/> Your developer workspace</div><div className="heading-row"><div><h1>{sidebarPanel==='projects'?'All projects':'Good to see you.'}</h1><p className="sub">{sidebarPanel==='projects'?'Browse, search and open every project in your workspace.':"Your team's source code, organized in one secure place."}</p></div><div className="heading-actions"><button className="primary" onClick={()=>setModal(true)}><FolderPlus size={15}/>New project</button></div></div>
    <section className="stats"><div className="stat"><div className="stat-label"><Folder size={14}/>Total projects</div><div className="stat-value">{String(projects.length).padStart(2,'0')}</div><div className="stat-note">Saved in your workspace</div></div><div className="stat"><div className="stat-label"><Clock3 size={14}/>Stored versions</div><div className="stat-value">{String(versionCount).padStart(2,'0')}</div><div className="stat-note">Previous uploads preserved</div></div><div className="stat"><div className="stat-label"><Check size={14}/>Complete projects</div><div className="stat-value">{String(projects.filter(p=>p.status==='Complete').length).padStart(2,'0')}</div><div className="stat-note">Manually marked complete</div></div></section>
    <div className="section-head project-section-head"><div><h2>Projects</h2><p className="section-sub">Your work, all in one place.</p></div><div className="project-tools"><div className="filters">{['All projects','Complete','Incomplete'].map(f=><button key={f} className={`filter ${filter===f?'selected':''}`} onClick={()=>setFilter(f)}>{f}</button>)}</div><select className="sort-select" value={sort} onChange={e=>setSort(e.target.value)}><option>Recently updated</option><option>Name</option><option>Most versions</option></select><div className="view-switch"><button className={view==='grid'?'chosen':''} onClick={()=>setView('grid')}>▦</button><button className={view==='list'?'chosen':''} onClick={()=>setView('list')}>☷</button></div></div></div>
    <section className={`projects ${view==='list'?'list-view':''}`}>{visible.length?visible.map(p=><article className="project project-lime" key={p.id}><div className="project-cover"><div className="cover-noise"/><div className="cover-top"><div className="project-emblem"><Code2 size={22}/></div><div className="cover-actions"><span className={`status-pill ${p.status.toLowerCase()}`}><span/>{p.status}</span><button className="more-btn" onClick={()=>setMenuProject(menuProject===p.id?null:p.id)}><MoreHorizontal size={17}/></button></div></div><div className="cover-bottom"><span className="cover-kicker">{p.category.toUpperCase()} / {p.language.toUpperCase()}</span>{p.is_pinned&&<span className="pinned-label"><Pin size={11}/> PINNED</span>}</div>{menuProject===p.id&&<div className="project-menu"><button onClick={()=>toggleProject(p,'is_pinned')}><Pin size={13}/>{p.is_pinned?'Unpin':'Pin'} project</button><button onClick={()=>toggleProject(p,'is_favorite')}><Star size={13}/>{p.is_favorite?'Unfavorite':'Add favorite'}</button><button onClick={()=>moveToTrash(p)}><Archive size={13}/>Move to Trash</button></div>}</div><div className="project-body"><div className="project-title-row"><div><h3>{p.name}</h3><p>{p.description||'No description added.'}</p></div>{p.is_favorite&&<Star className="favorite-star" size={15} fill="currentColor"/>}</div><div className="project-meta"><span><FileCode2 size={13}/>{p.language}</span><span><Clock3 size={13}/>{p.versions?.[0]?.count??0} versions</span><span><HardDrive size={13}/>{p.tags.length} tags</span></div><div className="project-footer"><span>Updated {new Date(p.updated_at).toLocaleDateString()}</span><button className="open-project" onClick={()=>openProject(p)}>Open project ↗</button></div></div></article>):<div className="empty">{query?'No projects match your search.':'No projects yet. Create your first project to get started.'}</div>}</section>
    <div className="section-head activity-head"><div><h2>Recent workspace activity</h2><p className="section-sub">Your workspace at a glance.</p></div></div><section className="activity"><div className="activity-row"><div className="activity-icon"><LockKeyhole size={14}/></div><div className="activity-text">Signed in to your CodeVault workspace<small>Project data is loaded from Supabase.</small></div><span className="activity-time">Live</span></div><div className="activity-row"><div className="activity-icon"><Database size={14}/></div><div className="activity-text">Cloud database connected<small>Projects and version metadata are persisted.</small></div><span className="activity-time">Connected</span></div></section>
    {message&&<div className="notice" role="status"><span>{message}</span><button className="muted-link" onClick={()=>setMessage('')}>Dismiss</button></div>}</div></main>
    {sidebarPanel!=='dashboard'&&sidebarPanel!=='projects'&&<section className="workspace-page full-workspace-page">
      <button className="muted-link" onClick={()=>setSidebarPanel('dashboard')}>← Back to dashboard</button>
      <div className="eyebrow"><span className="eyebrow-dot"/> WORKSPACE</div>
      <h1>{sidebarPanel==='versions'?'Version history':sidebarPanel==='activity'?'Activity':sidebarPanel==='trash'?'Trash':'Developer settings'}</h1>
      <p className="sub">{sidebarPanel==='versions'?'A timeline of saved source uploads across your projects.':sidebarPanel==='activity'?'Recent changes across your workspace.':sidebarPanel==='trash'?'Recover projects moved out of your workspace.':'Manage your developer profile and account.'}</p>
      {panelLoading?<div className="empty">Loading…</div>:sidebarPanel==='versions'?<div className="workspace-record-list">{versionRows.length?versionRows.map(v=><article className="workspace-record" key={v.id}><div className="record-icon"><Clock3 size={18}/></div><div className="record-main"><strong>{v.projects?.name||'Project'}</strong><span>Version {v.version_number} · {v.file_count} files · {fileSize(Number(v.total_bytes)||0)}</span><small>{v.description||'No version notes'}</small></div><time>{new Date(v.created_at).toLocaleString()}</time></article>):<div className="workspace-empty"><Clock3 size={26}/><h3>No versions yet</h3><p>Each source upload will appear here as a separate saved version.</p></div>}</div>:sidebarPanel==='activity'?<div className="workspace-record-list">{activityRows.length?activityRows.map(a=><article className="workspace-record" key={a.id}><div className="record-icon"><Activity size={18}/></div><div className="record-main"><strong>{a.action.replaceAll('_',' ')}</strong><span>{a.projects?.name||String(a.details?.project_name||'Workspace')}</span></div><time>{new Date(a.created_at).toLocaleString()}</time></article>):<div className="workspace-empty"><Activity size={26}/><h3>No activity yet</h3><p>New workspace actions will appear here.</p></div>}</div>:sidebarPanel==='trash'?<div className="workspace-record-list">{trashProjects.length?trashProjects.map(project=><article className="workspace-record" key={project.id}><div className="record-icon"><Archive size={18}/></div><div className="record-main"><strong>{project.name}</strong><span>{project.description||'No description'}</span></div><button className="secondary" onClick={()=>restoreProject(project)}>Restore</button></article>):<div className="workspace-empty"><Archive size={26}/><h3>Trash is empty</h3><p>Deleted projects will appear here.</p></div>}</div>:<div className="settings-inline"><div className="profile-summary"><div className="profile-avatar">{(profileName||user.email||'CV').slice(0,2).toUpperCase()}</div><div><strong>{profileName||'Developer'}</strong><small>{user.email}</small></div></div><label htmlFor="developer-name">Developer display name</label><input id="developer-name" value={profileDraft} onChange={e=>setProfileDraft(e.target.value)} maxLength={80}/><button className="primary" onClick={saveProfile} disabled={profileSaving||profileLoading||!profileDraft.trim()||profileDraft.trim()===profileName}>{profileSaving?'Saving…':'Save changes'}</button><div className="settings-info"><span>Login method</span><strong>Google</strong></div><div className="settings-info"><span>Last login</span><strong>{lastLogin?new Date(lastLogin).toLocaleString():'Unavailable'}</strong></div></div>}
    </section>}
    {selectedProject&&<section className="workspace-page full-workspace-page"><button className="muted-link" onClick={()=>setSelectedProject(null)}>← Back to all projects</button><h1>{selectedProject.name}</h1><p className="sub">{selectedProject.description||'Project source files'}</p><h2>Latest source files</h2>{panelLoading?<div className="empty">Loading files…</div>:projectFileRows.length?<div className="workspace-file-list">{projectFileRows.map(file=><div className="workspace-file-row" key={file.id}><FileCode2 size={16}/><div><strong>{file.name}</strong><small>{file.path}</small></div><span>{fileSize(Number(file.byte_size)||0)}</span></div>)}</div>:<div className="workspace-empty"><FileCode2 size={26}/><h3>No source files found</h3><p>This project may not have a source upload yet.</p></div>}</section>}
        {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget&&!busy)setModal(false)}}><form className="modal" onSubmit={createProject}><button type="button" className="modal-close" onClick={()=>setModal(false)}><X size={17}/></button><div className="modal-icon"><FolderPlus size={19}/></div><h2>Create a project</h2><p>Set up a dedicated space for your source code.</p><label htmlFor="project-name">Project name</label><input id="project-name" required maxLength={90} placeholder="e.g. My Android App" value={name} onChange={e=>setName(e.target.value)}/><label htmlFor="project-description">Description</label><input id="project-description" maxLength={500} placeholder="What are you building?" value={description} onChange={e=>setDescription(e.target.value)}/><div className="form-two"><div><label htmlFor="project-status">Project status</label><select id="project-status" value={status} onChange={e=>setStatus(e.target.value as 'Complete'|'Incomplete')}><option>Incomplete</option><option>Complete</option></select></div><div><label htmlFor="project-language">Language</label><select id="project-language" value={language} onChange={e=>setLanguage(e.target.value)}>{['Unknown','Kotlin','Java','JavaScript','TypeScript','Python','C++','C#','Rust','Go','Other'].map(v=><option key={v}>{v}</option>)}</select></div></div><label htmlFor="project-category">Category</label><select id="project-category" value={category} onChange={e=>setCategory(e.target.value)}>{['Other','Android app','Website','Game','Library','Desktop app','Tool'].map(v=><option key={v}>{v}</option>)}</select><label htmlFor="project-tags">Tags (comma separated)</label><input id="project-tags" placeholder="android, kotlin, mobile" value={tags} onChange={e=>setTags(e.target.value)}/><label>Source files (optional)</label><div className="dropzone" onClick={()=>fileInput.current?.click()}><UploadCloud size={25}/><strong>Choose ZIP or individual files</strong><span>Or select a folder below. Maximum 100 MB per file.</span><input ref={fileInput} type="file" multiple hidden onChange={e=>setFiles(Array.from(e.target.files??[]) as SelectedFile[])}/></div><input ref={folderInput} type="file" multiple hidden onChange={e=>setFiles(Array.from(e.target.files??[]) as SelectedFile[])}/><button type="button" className="folder-picker" onClick={()=>{folderInput.current?.setAttribute('webkitdirectory','');folderInput.current?.click()}}><Folder size={14}/> Choose a folder</button>{files.length>0&&<div className="selected-files">{files.slice(0,6).map((f,i)=><div key={i}><FileCode2 size={13}/><span>{f.webkitRelativePath||f.name}</span><small>{fileSize(f.size)}</small></div>)}{files.length>6&&<small>+{files.length-6} more files</small>}<div className="upload-total">Total: {fileSize(files.reduce((n,f)=>n+f.size,0))}</div></div>}<label htmlFor="version-notes">Initial version notes</label><input id="version-notes" value={versionNotes} onChange={e=>setVersionNotes(e.target.value)} placeholder="Initial upload"/><div className="upload-note"><LockKeyhole size={13}/> Uploads are stored in a private Supabase bucket. ZIP files are stored as archives; automatic extraction needs the separate worker.</div><div className="modal-actions"><button type="button" className="secondary" disabled={busy} onClick={()=>setModal(false)}>Cancel</button><button className="primary" disabled={busy||!name.trim()}>{busy?'Creating…':'Create project'}</button></div></form></div>}
  </div>;
}
