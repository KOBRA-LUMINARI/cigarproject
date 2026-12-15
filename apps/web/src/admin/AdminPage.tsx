import {useEffect,useMemo,useState,type FormEvent} from "react";

type Source={source_key:string;label:string;authority:string;source_kind:string;source_page_url:string;source_updated_at:string|null;latest_detected_at:string|null;last_checked_at:string|null;last_published_at:string|null;current_version:number;current_record_count:number;public_visible:boolean;pending_review_count:number};
type Diff={added:number;removed:number;changed:number;unchanged:number;samples?:{added?:{name:string;casNumber?:string|null;processNumber?:string|null}[];removed?:{name:string}[];changed?:{name:string}[]}};
type Run={id:string;source_key:string;source_label:string;status:string;fetched_at:string;source_updated_at:string|null;record_count:number;diff:Diff;error?:string|null;published_at?:string|null;base_version?:number};
type Dashboard={username:string;sources:Source[];recentRuns:Run[];totals:{sources:number;published_records:number;pending_reviews:number;imports_30d:number}};

function dateLabel(value:string|null|undefined){
 if(!value)return "—";
 const dateOnly=value.match(/^(\d{4})-(\d{2})-(\d{2})(?:T00:00:00(?:\.000)?Z)?$/);
 if(dateOnly)return dateOnly[3]+"/"+dateOnly[2]+"/"+dateOnly[1];
 const date=new Date(value);
 return Number.isNaN(date.getTime())?String(value):date.toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"});
}
function count(value:number|undefined){return Number(value||0).toLocaleString("pt-BR");}

export default function AdminPage({onExit}:{onExit:()=>void}){
 const [session,setSession]=useState<"checking"|"anonymous"|"ready">("checking");
 const [username,setUsername]=useState("admin");
 const [password,setPassword]=useState("");
 const [error,setError]=useState("");
 const [toast,setToast]=useState("");
 const [dashboard,setDashboard]=useState<Dashboard|null>(null);
 const [tab,setTab]=useState("overview");
 const [busy,setBusy]=useState("");

 async function refresh(){
  try{
   const response=await fetch("/api/admin/status",{credentials:"same-origin"});
   if(response.status===401){setSession("anonymous");setDashboard(null);return false;}
   const payload=await response.json();
   if(!response.ok)throw new Error(payload.error||"Falha ao carregar o painel.");
   setDashboard(payload as Dashboard);setSession("ready");return true;
  }catch(e){setError(e instanceof Error?e.message:"Falha de conexão.");setSession("anonymous");return false;}
 }

 useEffect(()=>{void refresh();},[]);

 async function login(event:FormEvent){
  event.preventDefault();setError("");setBusy("login");
  try{
   const response=await fetch("/api/admin/login",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({username,password})});
   const payload=await response.json();
   if(!response.ok)throw new Error(payload.error||"Não foi possível entrar.");
   setPassword("");await refresh();
  }catch(e){setError(e instanceof Error?e.message:"Falha ao entrar.");}
  finally{setBusy("");}
 }

 async function logout(){
  setBusy("logout");
  try{await fetch("/api/admin/logout",{method:"POST",credentials:"same-origin"});}finally{setDashboard(null);setSession("anonymous");setBusy("");}
 }

 async function syncSource(sourceKey:string){
  setBusy(sourceKey);setToast("");
  try{
   const response=await fetch("/api/admin/sync",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({sourceKey})});
   const payload=await response.json();
   if(!response.ok)throw new Error(payload.error||"Falha na sincronização.");
   setToast("Prévia recebida. Revise as diferenças antes de publicar.");
   await refresh();
  }catch(e){
   const message=e instanceof Error?e.message:"Falha ao consultar a fonte.";
   setToast(message);await refresh();
  }finally{setBusy("");}
 }

 async function syncAll(){
  if(!dashboard)return;
  setBusy("all");setToast("Consultando as fontes oficiais em sequência…");
  let successes=0;
  for(const source of dashboard.sources){
   setBusy(source.source_key);
   try{
    const response=await fetch("/api/admin/sync",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({sourceKey:source.source_key})});
    const payload=await response.json();
    if(response.ok&&payload.run)successes+=1;
    else setToast(source.label+": "+(payload.error||"falha na consulta"));
   }catch{setToast(source.label+": falha de conexão");}
  }
  setBusy("");
  setToast(successes+" prévias preparadas. Revise cada uma antes de publicar.");
  await refresh();
 }

 async function publish(runId:string){
  setBusy("publish");setError("");
  try{
   const response=await fetch("/api/admin/publish",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({runId})});
   const payload=await response.json();
   if(!response.ok)throw new Error(payload.error||"Falha ao publicar.");
   setToast("Versão "+payload.version+" publicada com "+count(payload.recordCount)+" registros.");
   await refresh();
  }catch(e){setToast(e instanceof Error?e.message:"Não foi possível publicar.");}
  finally{setBusy("");}
 }

 async function reject(runId:string){
  setBusy("reject");
  try{
   const response=await fetch("/api/admin/reject",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({runId,reason:"Rejeitada na revisão administrativa."})});
   const payload=await response.json();
   if(!response.ok)throw new Error(payload.error||"Falha ao descartar.");
   setToast("Prévia descartada. A versão publicada não foi alterada.");await refresh();
  }catch(e){setToast(e instanceof Error?e.message:"Não foi possível descartar.");}
  finally{setBusy("");}
 }

 const pending=useMemo(()=>dashboard?.recentRuns.filter(run=>run.status==="pending_review")||[],[dashboard]);
 if(session==="checking")return <div className="admin-login-wrap"><div className="admin-login-card">Verificando acesso administrativo…</div></div>;

 if(session==="anonymous")return <div className="admin-login-wrap">
  <section className="admin-login-card">
   <div className="admin-brand"><span className="admin-brand-mark">F</span><div><strong>FÔLEGO</strong><small>ADMINISTRAÇÃO</small></div></div>
   <span className="admin-eyebrow">ÁREA RESTRITA</span>
   <h1>Central de controle</h1>
   <p>Entre para revisar fontes oficiais, preparar atualizações do catálogo e publicar versões com histórico.</p>
   <form className="admin-login-form" onSubmit={login}>
    <label>Usuário<input autoComplete="username" value={username} onChange={event=>setUsername(event.target.value)} required/></label>
    <label>Senha<input type="password" autoComplete="current-password" value={password} onChange={event=>setPassword(event.target.value)} required/></label>
    {error&&<div className="admin-error">{error}</div>}
    <button className="admin-button" type="submit" disabled={busy==="login"}>{busy==="login"?"Validando…":"Entrar no painel →"}</button>
   </form>
   <div className="admin-login-foot">Acesso monitorado · Sessões expiram após 8 horas · Tentativas de login limitadas</div>
   <button className="text-link" type="button" onClick={onExit}>← Voltar ao FÔLEGO</button>
  </section>
 </div>;

 return <div className="admin-shell">
  <aside className="admin-sidebar">
   <div className="admin-brand"><span className="admin-brand-mark">F</span><div><strong>FÔLEGO</strong><small>ADMINISTRAÇÃO</small></div></div>
   <div className="admin-side-label">CENTRAL DE CONTROLE</div>
   <nav className="admin-side-nav">
    <button className={tab==="overview"?"active":""} onClick={()=>setTab("overview")}><span>◫</span> Visão geral</button>
    <button className={tab==="sources"?"active":""} onClick={()=>setTab("sources")}><span>◎</span> Fontes oficiais</button>
    <button className={tab==="history"?"active":""} onClick={()=>setTab("history")}><span>↺</span> Histórico de importações</button>
   </nav>
   <div className="admin-sidebar-bottom">
    <button onClick={onExit}>↗ Abrir site público</button>
    <button onClick={logout} disabled={busy==="logout"}>⇥ Encerrar sessão</button>
    <small>FÔLEGO · Catálogo científico versionado<br/>Somente dados públicos da ANVISA</small>
   </div>
  </aside>
  <main className="admin-main">
   <div className="admin-topbar"><div className="admin-breadcrumb">FÔLEGO / ADMIN / {tab==="overview"?"VISÃO GERAL":tab==="sources"?"FONTES OFICIAIS":"HISTÓRICO"}</div><div className="admin-top-actions"><span className="admin-avatar">AD</span><span className="muted">Administrador</span></div></div>
   <div className="admin-heading">
    <div><span className="admin-eyebrow">GOVERNANÇA DE DADOS</span><h1>{tab==="overview"?"Visão geral":tab==="sources"?"Fontes oficiais":"Histórico de importações"}</h1><p>Consulte, compare e publique versões do catálogo brasileiro. Nenhuma importação é publicada automaticamente.</p></div>
    <button className="admin-button" onClick={syncAll} disabled={Boolean(busy)}>{busy==="all"?"Consultando fontes…":"↻ Atualizar todas as fontes"}</button>
   </div>
   <div className="admin-stats">
    <div className="admin-stat"><span>Fontes monitoradas</span><strong>{count(dashboard?.totals.sources)}</strong><small>Documentos oficiais cadastrados</small></div>
    <div className="admin-stat"><span>Registros publicados</span><strong>{count(dashboard?.totals.published_records)}</strong><small>Somente versões aprovadas</small></div>
    <div className="admin-stat"><span>Revisões pendentes</span><strong>{count(dashboard?.totals.pending_reviews)}</strong><small>Aguardando sua aprovação</small></div>
    <div className="admin-stat"><span>Importações em 30 dias</span><strong>{count(dashboard?.totals.imports_30d)}</strong><small>Consultas e prévias geradas</small></div>
   </div>

   {tab!=="history"&&<section className="admin-section">
    <div className="admin-section-head"><div><h2>Fontes conectadas</h2><p>Consulta direta aos documentos oficiais, com data, versão e trilha de auditoria.</p></div><button className="admin-button admin-button-soft" onClick={()=>setTab("sources")}>Ver todas ↗</button></div>
    <div className="admin-source-grid">
     {(dashboard?.sources||[]).map(source=><article className="admin-source-card" key={source.source_key}>
      <div className="admin-source-top"><h3>{source.label}</h3><span className={source.current_version?"admin-status-pill ready":"admin-status-pill"}>{source.current_version?"V"+source.current_version+" PUBLICADA":"SEM PUBLICAÇÃO"}</span></div>
      <p>{source.source_kind==="products_pdf"?"Relação cadastral de produtos fumígenos":source.source_kind==="additives_pdf"?"Aditivos incluídos no Sistema Solicita":"Parâmetros e compostos definidos em norma"}</p>
      <div className="admin-source-metrics"><span><strong>{count(source.current_record_count)}</strong> registros</span><span>Publicada: {dateLabel(source.source_updated_at)}</span><span>Detectada: {dateLabel(source.latest_detected_at)}</span></div>
      <div className="admin-source-actions"><button className="admin-button admin-button-soft" onClick={()=>syncSource(source.source_key)} disabled={Boolean(busy)}>{busy===source.source_key?"Consultando…":"↻ Verificar atualizações"}</button><a href={source.source_page_url} target="_blank" rel="noreferrer">Abrir fonte ↗</a></div>
     </article>)}
    </div>
   </section>}

   {tab!=="history"&&<section className="admin-section">
    <div className="admin-section-head"><div><h2>Fila de revisão</h2><p>Compare as diferenças antes de substituir a versão publicada.</p></div><span className="admin-status-pill">{pending.length} pendentes</span></div>
    {pending.length===0?<div className="admin-empty">Nenhuma importação aguardando aprovação. Use “Verificar atualizações” para consultar uma fonte.</div>:<div className="admin-pending-list">
     {pending.map(run=><article className="admin-pending-card" key={run.id}>
      <div className="admin-pending-head"><div><strong>{run.source_label}</strong><small>Importada em {dateLabel(run.fetched_at)} · Documento de {dateLabel(run.source_updated_at)}</small></div><span className="admin-status-pill">REVISÃO PENDENTE</span></div>
      <div className="admin-diff"><span><b>+{count(run.diff?.added)}</b> novos</span><span><b>{count(run.diff?.changed)}</b> alterados</span><span><b>−{count(run.diff?.removed)}</b> removidos</span><span><b>{count(run.diff?.unchanged)}</b> sem alteração</span></div>
      {(run.diff?.samples?.added??[]).length>0&&<p className="admin-review-sample">Novos exemplos: {(run.diff?.samples?.added??[]).slice(0,4).map(item=>item.name).join(" · ")}</p>}
      <div className="admin-pending-actions"><button className="admin-button" onClick={()=>publish(run.id)} disabled={Boolean(busy)}>Publicar versão</button><button className="admin-button admin-button-quiet" onClick={()=>reject(run.id)} disabled={Boolean(busy)}>Descartar prévia</button></div>
     </article>)}
    </div>}
   </section>}

   {tab==="history"&&<section className="admin-section table-scroll">
    <div className="admin-section-head"><div><h2>Histórico de importações</h2><p>Últimas 12 operações registradas pelo painel.</p></div><button className="admin-button admin-button-soft" onClick={refresh}>↻ Atualizar histórico</button></div>
    <table className="admin-table"><thead><tr><th>Fonte</th><th>Data</th><th>Registros</th><th>Estado</th><th>Diferenças</th></tr></thead><tbody>
     {(dashboard?.recentRuns||[]).map(run=><tr key={run.id}><td><strong>{run.source_label}</strong></td><td>{dateLabel(run.fetched_at)}</td><td>{count(run.record_count)}</td><td>{run.status==="published"?"Publicada":run.status==="pending_review"?"Em revisão":run.status==="failed"?"Falhou":"Descartada"}</td><td>+{count(run.diff?.added)} / ~{count(run.diff?.changed)} / −{count(run.diff?.removed)}</td></tr>)}
    </tbody></table>
   </section>}

   <section className="admin-section">
    <div className="admin-section-head"><div><h2>Integridade e interpretação</h2><p>O que o painel preserva ao importar documentos.</p></div></div>
    <div className="admin-source-grid">
     <div className="admin-source-card"><h3>Fonte e versão</h3><p>URL oficial, data de atualização do documento, hash SHA-256, versão publicada e data da importação.</p></div>
     <div className="admin-source-card"><h3>Revisão humana</h3><p>Prévia, contagem, diferenças e aprovação explícita antes de publicar qualquer alteração.</p></div>
     <div className="admin-source-card"><h3>Sem inferência por marca</h3><p>Lista de aditivos não é prova de uso em uma marca. Parâmetros regulatórios não são resultados laboratoriais individuais.</p></div>
     <div className="admin-source-card"><h3>Histórico preservado</h3><p>Versões anteriores permanecem armazenadas. Uma publicação nova não apaga o histórico.</p></div>
    </div>
   </section>
  </main>
  {toast&&<div className="admin-toast" role="status">{toast}</div>}
 </div>;
}
