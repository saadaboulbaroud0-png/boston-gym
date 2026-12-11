import { useEffect, useMemo, useState } from 'react';
import { LayoutDashboard, Users, CreditCard, CalendarDays, ScanLine, BarChart3, Dumbbell, Plus, Search, Pencil, Trash2, X, ArrowUpRight, Menu, AlertCircle, Wallet, LogOut } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, CartesianGrid, XAxis, Tooltip } from 'recharts';

const API = 'http://localhost:5000/api';
const money = n => `${Number(n || 0).toLocaleString('fr-MA')} DH`;
const fmt = s => s ? new Date(s).toLocaleDateString('fr-FR') : '—';
const dateInput = d => { const date = new Date(d); return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`; };
const nextMonth = () => { const d = new Date(); d.setMonth(d.getMonth()+1); return dateInput(d); };
const empty = () => ({ nom:'', prenom:'', telephone:'', email:'', dateExpiration:nextMonth(), tarifMensuel:300 });
const pages = [
  { name:'Vue d’ensemble', icon:LayoutDashboard, active:true },
  { name:'Adhérents', icon:Users, active:true },
  { name:'Abonnements', icon:CreditCard },
  { name:'Paiements', icon:Wallet },
  { name:'Séances', icon:CalendarDays },
  { name:'Présences', icon:ScanLine },
  { name:'Statistiques', icon:BarChart3 },
];
function App(){
  const [page,setPage] = useState('Vue d’ensemble');
  const [members,setMembers] = useState([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const [search,setSearch] = useState('');
  const [modal,setModal] = useState(false);
  const [editId,setEditId] = useState(null);
  const [form,setForm] = useState(empty());
  const [saving,setSaving] = useState(false);
  const [mobileMenu,setMobileMenu] = useState(false);
  async function refresh(){
    try { const r = await fetch(`${API}/adherents`); if(!r.ok) throw Error('Le serveur ne répond pas.'); setMembers(await r.json()); setError(''); }
    catch { setError('Connexion impossible à l’API. Démarre le backend et MongoDB.'); }
    finally { setLoading(false); }
  }
  useEffect(()=>{ refresh(); },[]);
  const active = useMemo(()=>members.filter(m=>new Date(m.dateExpiration).getTime() >= new Date().setHours(0,0,0,0)),[members]);
  const expired = members.length - active.length;
  const estimated = active.reduce((a,m)=>a+Number(m.tarifMensuel||0),0);
  const filtered = members.filter(m=>`${m.nom} ${m.prenom} ${m.telephone} ${m.email}`.toLowerCase().includes(search.toLowerCase()));
  const chart = useMemo(()=>{
    const months = Array.from({length:6},(_,i)=>{ const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 5 + i); return {month:d.toLocaleDateString('fr-FR',{month:'short'}), value:members.filter(m=>{ const created = new Date(m.dateInscription); return created.getMonth()===d.getMonth() && created.getFullYear()===d.getFullYear(); }).length}; });
    return months;
  },[members]);
  function openNew(){ setEditId(null);setForm(empty());setModal(true); }
  function openEdit(m){ setEditId(m._id);setForm({nom:m.nom,prenom:m.prenom,telephone:m.telephone||'',email:m.email||'',dateExpiration:dateInput(m.dateExpiration),tarifMensuel:m.tarifMensuel});setModal(true); }
  async function submit(e){
    e.preventDefault();setSaving(true);
    try { const r=await fetch(`${API}/adherents${editId?`/${editId}`:''}`,{method:editId?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...form,tarifMensuel:Number(form.tarifMensuel)})});if(!r.ok) {const body=await r.json();throw Error(body.message||'Erreur');} setModal(false);await refresh(); }
    catch(e){window.alert(e.message);}
    finally{setSaving(false);}
  }
  async function remove(m){
    if(!window.confirm(`Supprimer ${m.prenom} ${m.nom} ?`)) return;
    try {const r=await fetch(`${API}/adherents/${m._id}`,{method:'DELETE'});if(!r.ok)throw Error();await refresh();}catch{window.alert('Suppression impossible.');}
  }
  function switchPage(name){setPage(name);setMobileMenu(false);}
  return <div className="shell">
    <aside className={`sidebar ${mobileMenu?'open':''}`}>
      <div className="brand"><div className="brand-icon"><Dumbbell size={23} strokeWidth={2.6}/></div><div><strong>BOSTON<span>.</span></strong><small>GYM MANAGEMENT</small></div></div>
      <div className="nav-label">ESPACE DE GESTION</div>
      <nav>{pages.map(({name,icon:Icon,active:enabled})=><button key={name} className={`navitem ${page===name?'selected':''}`} onClick={()=>switchPage(name)} title={!enabled?'Disponible prochainement':''}><Icon size={19}/><span>{name}</span>{!enabled&&<span className="soon-dot"/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="sidebar-line"/><div className="admin-avatar">B</div><div><b>Administration</b><small>BOSTON GYM</small></div><LogOut size={17} className="faded"/></div>
    </aside>
    {mobileMenu&&<button className="overlay" onClick={()=>setMobileMenu(false)} aria-label="Fermer le menu"/>}
    <main className="main">
      <header className="topbar"><button className="mobile-toggle" onClick={()=>setMobileMenu(v=>!v)} aria-label="Menu"><Menu/></button><div className="breadcrumbs">BOSTON <span>/</span> <b>{page}</b></div><div className="top-right"><span className="status"><i/> Système de gestion</span><div className="round-avatar">B</div></div></header>
      <div className="content">
        <div className="intro"><div><div className="eyebrow">BOSTON FITNESS CLUB <span className="eyebrow-line"/></div><h1>{page==='Vue d’ensemble'?'Tableau de bord':page}<span className="accent">.</span></h1><p>{page==='Vue d’ensemble'?'Bienvenue dans votre espace de gestion.':page==='Adhérents'?'Gérez les membres de votre salle en toute simplicité.':'Cette fonctionnalité sera ajoutée à la prochaine étape.'}</p></div>{(page==='Adhérents'||page==='Vue d’ensemble')&&<button className="primary-btn" onClick={openNew}><Plus size={18}/> Nouvel adhérent</button>}</div>
        {error&&<div className="error"><AlertCircle size={17}/>{error}<button onClick={refresh}>Réessayer</button></div>}
        {page==='Vue d’ensemble'?<>
          <div className="stats">
            <Stat title="Total des adhérents" value={members.length} subtitle="Membres enregistrés" icon={Users}/>
            <Stat title="Abonnements actifs" value={active.length} subtitle="Mensuels en cours" icon={CreditCard}/>
            <Stat title="Abonnements expirés" value={expired} subtitle="À renouveler" icon={CalendarDays}/>
            <Stat title="Revenu mensuel estimé" value={money(estimated)} subtitle="Basé sur les abonnements actifs" icon={Wallet}/>
          </div>
          <div className="lower-grid"><section className="panel graph"><div className="panel-head"><div><h2>Nouveaux adhérents</h2><p>Inscriptions sur les 6 derniers mois</p></div><span className="pill">6 derniers mois</span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chart} margin={{top:12,right:8,left:8,bottom:0}}><defs><linearGradient id="yellow" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#f6d43c" stopOpacity={0.23}/><stop offset="95%" stopColor="#f6d43c" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#292a2b" vertical={false} strokeDasharray="3 5"/><XAxis dataKey="month" stroke="#85878b" tickLine={false} axisLine={false} tick={{fontSize:12}}/><Tooltip contentStyle={{background:'#222324',border:'1px solid #444',borderRadius:10,color:'#fff'}}/><Area type="monotone" dataKey="value" name="Inscriptions" stroke="#f6d43c" strokeWidth={2.5} fill="url(#yellow)"/></AreaChart></ResponsiveContainer></div></section>
          <section className="panel summary"><div className="panel-head"><div><h2>État des abonnements</h2><p>Vue rapide de votre activité</p></div></div><div className="donut" style={{'--share':members.length?`${active.length/members.length*100}%`:'0%'}}><div><strong>{members.length?Math.round(active.length/members.length*100):0}%</strong><small>actifs</small></div></div><div className="legend"><span><i className="dot yellow"/> Actifs</span><b>{active.length}</b></div><div className="legend"><span><i className="dot grey"/> Expirés</span><b>{expired}</b></div></section></div>
          <section className="panel members-panel"><div className="panel-head"><div><h2>Derniers adhérents</h2><p>Les membres récemment ajoutés</p></div><button className="text-link" onClick={()=>switchPage('Adhérents')}>Voir tous <ArrowUpRight size={16}/></button></div><MembersTable members={members.slice(0,5)} openEdit={openEdit} remove={remove} loading={loading}/></section>
        </>:page==='Adhérents'?<section className="panel members-panel"><div className="panel-head"><div><h2>Liste des adhérents</h2><p>{filtered.length} résultat(s)</p></div><div className="search"><Search size={17}/><input placeholder="Rechercher un adhérent..." value={search} onChange={e=>setSearch(e.target.value)}/></div></div><MembersTable members={filtered} openEdit={openEdit} remove={remove} loading={loading}/></section>:<section className="panel coming"><div className="coming-icon"><Dumbbell size={32}/></div><h2>Module à venir</h2><p>Nous développerons « {page} » après avoir terminé le module Adhérents.</p><button className="primary-btn" onClick={()=>switchPage('Vue d’ensemble')}>Retour au dashboard</button></section>}
        <footer>BOSTON GYM MANAGEMENT <span>© {new Date().getFullYear()}</span></footer>
      </div>
    </main>
    {modal&&<div className="modal-layer" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(false)}}><form className="modal" onSubmit={submit}><div className="modal-header"><div><div className="eyebrow">GESTION DES MEMBRES</div><h2>{editId?'Modifier un adhérent':'Nouvel adhérent'}</h2></div><button type="button" className="icon-btn" onClick={()=>setModal(false)}><X size={20}/></button></div><div className="fields">{[{key:'prenom',label:'Prénom',required:true},{key:'nom',label:'Nom',required:true},{key:'telephone',label:'Téléphone',type:'tel'},{key:'email',label:'E-mail',type:'email'},{key:'dateExpiration',label:'Expiration mensuelle',type:'date',required:true},{key:'tarifMensuel',label:'Tarif mensuel (DH)',type:'number',required:true}].map(f=><label key={f.key}>{f.label}<input required={f.required||false} type={f.type||'text'} min={f.type==='number'?0:undefined} step={f.type==='number'?'0.01':undefined} value={form[f.key]} onChange={e=>setForm({...form,[f.key]:e.target.value})}/></label>)}</div><div className="modal-actions"><button type="button" className="cancel-btn" onClick={()=>setModal(false)}>Annuler</button><button type="submit" className="primary-btn" disabled={saving}>{saving?'Enregistrement…':editId?'Enregistrer':'Ajouter l’adhérent'}</button></div></form></div>}
  </div>;
}
function Stat({title,value,subtitle,icon:Icon}){return <article className="stat"><div className="stat-top"><span>{title}</span><span className="stat-icon"><Icon size={19}/></span></div><strong>{value}</strong><small>{subtitle}</small></article>}
function MembersTable({members,openEdit,remove,loading}){return <div className="table-scroll"><table><thead><tr><th>ADHÉRENT</th><th>CONTACT</th><th>EXPIRATION</th><th>ABONNEMENT</th><th>ACTIONS</th></tr></thead><tbody>{loading?<tr><td colSpan="5" className="empty-cell">Chargement…</td></tr>:members.length===0?<tr><td colSpan="5" className="empty-cell">Aucun adhérent pour le moment.</td></tr>:members.map(m=>{const ok=new Date(m.dateExpiration).getTime()>=new Date().setHours(0,0,0,0);return <tr key={m._id}><td><div className="member"><div className="member-avatar">{(m.prenom?.[0]||'B').toUpperCase()}</div><div><strong>{m.prenom} {m.nom}</strong><small>Inscrit le {fmt(m.dateInscription)}</small></div></div></td><td><span className="cell-main">{m.telephone||'—'}</span><small className="cell-small">{m.email||''}</small></td><td>{fmt(m.dateExpiration)}</td><td><span className={`member-status ${ok?'active':'expired'}`}><i/>{ok?'Actif':'Expiré'}</span></td><td><div className="actions"><button aria-label="Modifier" title="Modifier" onClick={()=>openEdit(m)}><Pencil size={16}/></button><button aria-label="Supprimer" title="Supprimer" onClick={()=>remove(m)}><Trash2 size={16}/></button></div></td></tr>})}</tbody></table></div>}
export default App;
