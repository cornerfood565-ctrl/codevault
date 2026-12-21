'use client';

import { useMemo, useRef, useState } from 'react';
import { Activity, Archive, Bell, Check, ChevronDown, Clock3, Code2, Database, FileCode2, Folder, FolderPlus, HardDrive, LayoutDashboard, LockKeyhole, MoreHorizontal, Pin, Plus, Search, Sparkles, Star, UploadCloud, X } from 'lucide-react';

type Project = {
  id: number; name: string; description: string; status: 'Complete' | 'Incomplete';
  versions: number; size: string; updated: string; language: string; color: string;
  cover?: string; pinned?: boolean; favorite?: boolean;
};
const initialProjects: Project[] = [
  { id: 1, name: 'Godelin', description: 'Android browser · Kotlin and Jetpack Compose', status: 'Complete', versions: 3, size: '148 MB', updated: 'Today', language: 'Kotlin', color: 'lime', pinned: true, favorite: true },
  { id: 2, name: 'BORON', description: 'Fabric performance mod for Minecraft', status: 'Incomplete', versions: 2, size: '26 MB', updated: 'Yesterday', language: 'Java', color: 'blue' },
  { id: 3, name: 'REDLINE', description: 'Isometric multiplayer survival game', status: 'Incomplete', versions: 1, size: '312 MB', updated: '2 days ago', language: 'C#', color: 'amber' },
];

export default function Home() {
  const [projects, setProjects] = useState(initialProjects);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All projects');
  const [sort, setSort] = useState('Recently updated');
  const [view, setView] = useState<'grid'|'list'>('grid');
  const [modal, setModal] = useState<'project'|'upload'|null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'Complete'|'Incomplete'>('Incomplete');
  const [message, setMessage] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [menuProject, setMenuProject] = useState<number|null>(null);
  const fileRef = useRef<HTMLInputElement>(null);\n  const folderRef = useRef<HTMLInputElement>(null);

  const visibleProjects = useMemo(() => {
    const list = projects.filter(p => (filter === 'All projects' || p.status === filter) && `${p.name} ${p.description} ${p.language}`.toLowerCase().includes(query.toLowerCase()));
    return [...list].sort((a,b) => sort === 'Name' ? a.name.localeCompare(b.name) : sort === 'Most versions' ? b.versions-a.versions : Number(Boolean(b.pinned))-Number(Boolean(a.pinned)));
  }, [projects, filter, query, sort]);

  function createProject() {
    if (!name.trim()) return;
    setProjects(old => [{ id: Date.now(), name: name.trim(), description: description.trim() || 'No description added yet', status, versions: 0, size: '—', updated: 'Just now', language: 'Not detected', color: 'lime' }, ...old]);
    setName(''); setDescription(''); setStatus('Incomplete'); setModal(null);
    setMessage('Project added to this preview. Connect Supabase to save it permanently.');
  }
  function toggleProject(id:number, field:'pinned'|'favorite') {
    setProjects(old=>old.map(p=>p.id===id?{...p,[field]:!p[field]}:p));
    setMenuProject(null);
  }
  function formatSize(bytes:number) { return bytes < 1024*1024 ? (bytes/1024).toFixed(0)+' KB' : (bytes/1024/1024).toFixed(1)+' MB'; }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Database size={18}/></div><span>CodeVault</span></div>
      <div className="workspace-label">Workspace</div>
      <nav className="nav">
        <button className="active"><LayoutDashboard size={16}/>Dashboard</button>
        <button onClick={()=>{setFilter('All projects');setMessage('Showing all projects.')}}><Folder size={16}/>All projects</button>
        <button onClick={()=>setModal('upload')}><UploadCloud size={16}/>Upload files<span className="nav-plus"><Plus size={13}/></span></button>
        <button onClick={()=>setMessage('Version history will be available when the storage backend is connected.')}><Clock3 size={16}/>Version history</button>
        <button onClick={()=>setMessage('Activity history will be available when the database is connected.')}><Activity size={16}/>Activity</button>
        <button onClick={()=>setMessage('Trash and recovery will be enabled with the storage backend.')}><Archive size={16}/>Trash</button>
      </nav>
      <div className="sidebar-bottom">
        <div className="storage-card"><div className="storage-top"><span>Storage overview</span><HardDrive size={13}/></div><div className="storage-bar"><span/></div><div className="storage-foot">Usage available after Supabase setup.</div></div>
        <div className="user-card"><div className="avatar">CV</div><div className="user-meta">Your workspace<small>Preview workspace</small></div><ChevronDown size={14} style={{marginLeft:'auto',color:'#8b9294'}}/></div>
      </div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="crumb">Workspace <span className="crumb-slash">/</span> <strong>Dashboard</strong></div><div className="top-actions"><div className="search"><Search size={14}/><input aria-label="Search projects" placeholder="Search projects..." value={query} onChange={e=>setQuery(e.target.value)}/></div><button className="icon-btn" aria-label="Notifications" onClick={()=>setMessage('You are all caught up.')}><Bell size={15}/></button></div></header>
      <div className="content">
        <div className="eyebrow"><span className="eyebrow-dot"/> Your developer workspace</div>
        <div className="heading-row"><div><h1>Good to see you.</h1><p className="sub">Your team's source code, organized in one secure place.</p></div><div className="heading-actions"><button className="secondary-action" onClick={()=>setModal('upload')}><UploadCloud size={15}/>Upload files</button><button className="primary" onClick={()=>setModal('project')}><FolderPlus size={15}/>New project</button></div></div>
        <section className="stats">
          <div className="stat"><div className="stat-label"><Folder size={14}/>Total projects</div><div className="stat-value">{projects.length.toString().padStart(2,'0')}</div><div className="stat-note">Across this workspace</div></div>
          <div className="stat"><div className="stat-label"><Clock3 size={14}/>Stored versions</div><div className="stat-value">{projects.reduce((n,p)=>n+p.versions,0).toString().padStart(2,'0')}</div><div className="stat-note">Previous uploads preserved</div></div>
          <div className="stat"><div className="stat-label"><Check size={14}/>Complete projects</div><div className="stat-value">{projects.filter(p=>p.status==='Complete').length.toString().padStart(2,'0')}</div><div className="stat-note">Manually marked complete</div></div>
        </section>
        <div className="section-head project-section-head"><div><h2>Projects</h2><p className="section-sub">Your work, all in one place.</p></div><div className="project-tools"><div className="filters">{['All projects','Complete','Incomplete'].map(f=><button key={f} className={`filter ${filter===f?'selected':''}`} onClick={()=>setFilter(f)}>{f}</button>)}</div><select className="sort-select" aria-label="Sort projects" value={sort} onChange={e=>setSort(e.target.value)}><option>Recently updated</option><option>Name</option><option>Most versions</option></select><div className="view-switch"><button className={view==='grid'?'chosen':''} aria-label="Grid view" onClick={()=>setView('grid')}>▦</button><button className={view==='list'?'chosen':''} aria-label="List view" onClick={()=>setView('list')}>☷</button></div></div></div>
        <section className={`projects ${view==='list'?'list-view':''}`}>
          {visibleProjects.length ? visibleProjects.map(p=><article className={`project project-${p.color}`} key={p.id}>
            <div className="project-cover"><div className="cover-noise"/><div className="cover-top"><div className="project-emblem">{p.language==='Kotlin'?<Code2 size={22}/>:p.language==='Java'?<FileCode2 size={22}/>:<Sparkles size={22}/>}</div><div className="cover-actions"><span className={`status-pill ${p.status.toLowerCase()}`}><span/>{p.status}</span><button className="more-btn" aria-label={`More options for ${p.name}`} onClick={()=>setMenuProject(menuProject===p.id?null:p.id)}><MoreHorizontal size={17}/></button></div></div><div className="cover-bottom"><span className="cover-kicker">PROJECT / {String(p.id).padStart(3,'0')}</span>{p.pinned&&<span className="pinned-label"><Pin size={11}/> PINNED</span>}</div>
              {menuProject===p.id&&<div className="project-menu"><button onClick={()=>toggleProject(p.id,'pinned')}><Pin size={13}/>{p.pinned?'Unpin project':'Pin project'}</button><button onClick={()=>toggleProject(p.id,'favorite')}><Star size={13}/>{p.favorite?'Remove favorite':'Add to favorites'}</button><button onClick={()=>{setMenuProject(null);setMessage('Project settings will be available when project editing is implemented.')}}>Project details</button></div>}
            </div>
            <div className="project-body"><div className="project-title-row"><div><h3>{p.name}</h3><p>{p.description}</p></div>{p.favorite&&<Star className="favorite-star" size={15} fill="currentColor"/>}</div>
              <div className="project-meta"><span><FileCode2 size={13}/>{p.language}</span><span><Clock3 size={13}/>{p.versions} versions</span><span><HardDrive size={13}/>{p.size}</span></div>
              <div className="project-footer"><span>Updated {p.updated.toLowerCase()}</span><button className="open-project" onClick={()=>setMessage(`${p.name} workspace view will be available in the project-page milestone.`)}>Open project <span>↗</span></button></div>
            </div>
          </article>) : <div className="empty">No projects match your search.</div>}
        </section>
        <div className="section-head activity-head"><div><h2>Recent workspace activity</h2><p className="section-sub">A quick look at what's happening.</p></div><button className="muted-link" onClick={()=>setMessage('Activity history will be available once the database is connected.')}>View activity ↗</button></div>
        <section className="activity"><div className="activity-row"><div className="activity-icon"><UploadCloud size={14}/></div><div className="activity-text">Your CodeVault workspace is ready<small>Dashboard preview initialized</small></div><span className="activity-time">Just now</span></div><div className="activity-row"><div className="activity-icon"><Code2 size={14}/></div><div className="activity-text">Version-based project storage selected<small>Older uploads will be retained</small></div><span className="activity-time">Setup</span></div><div className="activity-row"><div className="activity-icon"><ZapIcon/></div><div className="activity-text">Cloud storage connection pending<small>Connect Supabase to enable persistent uploads</small></div><span className="activity-time">Pending</span></div></section>
        <div className="notice"><LockKeyhole size={15}/><span><strong>Preview mode.</strong> This dashboard still uses sample data. Accounts, real uploads, team permissions and persistent versions require Supabase and the storage worker.</span></div>
        {message&&<div className="notice" role="status"><span>{message}</span><button className="muted-link" onClick={()=>setMessage('')}>Dismiss</button></div>}
      </div>
    </main>
    {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(null)}}><div className="modal">
      <button className="modal-close" aria-label="Close" onClick={()=>setModal(null)}><X size={17}/></button>
      {modal==='project'?<><div className="modal-icon"><FolderPlus size={19}/></div><h2>Create a project</h2><p>Set up a dedicated space for your source code.</p><label htmlFor="project-name">Project name</label><input id="project-name" placeholder="e.g. My Android App" value={name} onChange={e=>setName(e.target.value)}/><label htmlFor="project-description">Description</label><input id="project-description" placeholder="What are you building?" value={description} onChange={e=>setDescription(e.target.value)}/><label htmlFor="project-status">Project status</label><select id="project-status" value={status} onChange={e=>setStatus(e.target.value as 'Complete'|'Incomplete')}><option>Incomplete</option><option>Complete</option></select><div className="modal-actions"><button className="secondary" onClick={()=>setModal(null)}>Cancel</button><button className="primary" onClick={createProject}>Create project</button></div></>:<><div className="modal-icon"><UploadCloud size={19}/></div><h2>Upload source files</h2><p>Choose a project archive or multiple source files. Upload processing will activate after storage is connected.</p><label className="dropzone" htmlFor="source-files"><UploadCloud size={25}/><strong>Choose ZIP or individual files</strong><span>ZIP archives and multiple source files</span><input ref={fileRef} id="source-files" type="file" multiple onChange={e=>setSelectedFiles(Array.from(e.target.files??[]))}/></label><input ref={folderRef} type="file" multiple hidden onChange={e=>setSelectedFiles(Array.from(e.target.files??[]))}/><button className="folder-picker" type="button" onClick={()=>{folderRef.current?.setAttribute("webkitdirectory","");folderRef.current?.click()}}> <Folder size={14}/> Choose a folder</button>{selectedFiles.length>0&&<div className="selected-files">{selectedFiles.slice(0,5).map(f=><div key={f.name}><FileCode2 size={13}/><span>{f.name}</span><small>{formatSize(f.size)}</small></div>)}{selectedFiles.length>5&&<small>+{selectedFiles.length-5} more files</small>}</div>}<div className="upload-note"><LockKeyhole size={13}/> Files are only selected locally in this preview; they are not uploaded or stored yet.</div><div className="modal-actions"><button className="secondary" onClick={()=>{setModal(null);setSelectedFiles([])}}>Cancel</button><button className="primary" disabled={!selectedFiles.length} onClick={()=>{setModal(null);setMessage(`${selectedFiles.length} file(s) selected. Connect Supabase and the upload worker to enable real uploads.`);setSelectedFiles([])}}>Continue</button></div></>}
    </div></div>}
  </div>;
}
function ZapIcon(){return <span className="zap-glyph">ϟ</span>}
