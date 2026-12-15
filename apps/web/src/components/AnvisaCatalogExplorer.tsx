import {useEffect,useState} from "react";

type Source={source_key:string;label:string;source_updated_at:string|null;last_published_at:string|null;current_version:number;current_record_count:number};
type RecordItem={recordKey:string;recordType:string;name:string;casNumber?:string|null;sequence?:number|null;unit?:string|null;section?:string|null;sourceNote?:string|null;excerpt?:string|null};
type ResponseData={sources:Source[];records:RecordItem[];pagination:{total:number;limit:number;offset:number;hasMore:boolean};notice:string};

const SOURCE_OPTIONS=[
 {key:"anvisa_additives",label:"Aditivos no Solicita",description:"Nomenclaturas de aditivos incluídas no sistema de peticionamento da ANVISA."},
 {key:"anvisa_rdc896",label:"Parâmetros da RDC 896",description:"Parâmetros e compostos que a norma estabelece para análise do tabaco e das correntes de fumaça."},
 {key:"anvisa_additive_regulation",label:"Regras para aditivos",description:"Contexto regulatório da ANVISA sobre restrições, exceções e decisões judiciais relacionadas a aditivos em produtos fumígenos."}
];

function dateLabel(value:string|null|undefined){
 if(!value)return "Ainda não publicado";
 const dateOnly=value.match(/^(\d{4})-(\d{2})-(\d{2})(?:T00:00:00(?:\.000)?Z)?$/);
 if(dateOnly)return dateOnly[3]+"/"+dateOnly[2]+"/"+dateOnly[1];
 const date=new Date(value);
 return Number.isNaN(date.getTime())?String(value):date.toLocaleDateString("pt-BR");
}

export default function AnvisaCatalogExplorer(){
 const [source,setSource]=useState("anvisa_additives");
 const [query,setQuery]=useState("");
 const [sectionFilter,setSectionFilter]=useState("all");
 const [records,setRecords]=useState<RecordItem[]>([]);
 const [sources,setSources]=useState<Source[]>([]);
 const [total,setTotal]=useState(0);
 const [offset,setOffset]=useState(0);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");

 async function load(nextOffset=0,append=false,term=query){
  setLoading(true);setError("");
  try{
   const params=new URLSearchParams({source,limit:source==="anvisa_rdc896"?"300":"40",offset:String(nextOffset)});
   if(term.trim())params.set("q",term.trim());
   const response=await fetch("/api/catalog?"+params.toString());
   const payload=await response.json() as ResponseData|{error?:string};
   if(!response.ok)throw new Error("error" in payload?payload.error||"Falha ao consultar a ANVISA":"Falha ao consultar a ANVISA");
   const data=payload as ResponseData;
   setSources(data.sources||[]);
   setRecords(old=>append?[...old,...(data.records||[])]:data.records||[]);
   setTotal(data.pagination?.total||0);
   setOffset(nextOffset+(data.records?.length||0));
  }catch(e){setError(e instanceof Error?e.message:"Não foi possível carregar o catálogo.");if(!append)setRecords([]);}
  finally{setLoading(false);}
 }

 useEffect(()=>{setSectionFilter("all");void load(0,false,"");},[source]);

 const active=SOURCE_OPTIONS.find(item=>item.key===source)!;
 const published=sources[0];
 const isReady=Boolean(published&&published.current_version>0);
 const sectionCounts=records.reduce((counts,record)=>{if(record.section)counts[record.section]=(counts[record.section]||0)+1;return counts;},{} as Record<string,number>);
 const visibleRecords=source==="anvisa_rdc896"&&sectionFilter!=="all"?records.filter(record=>record.section===sectionFilter):records;
 return <section className="anvisa-catalog-panel">
  <div className="anvisa-catalog-head">
   <div>
    <span className="eyebrow">FONTE BRASILEIRA · ANVISA</span>
    <h2>O catálogo regulatório brasileiro</h2>
    <p>Consulte referências oficiais organizadas por tipo de informação. A lista de aditivos do Solicita não confirma que um aditivo esteja presente em uma marca ou que sua presença represente aprovação de segurança.</p>
   </div>
   <div className="anvisa-stamp">BASE OFICIAL<br/>COM HISTÓRICO</div>
  </div>
  <div className="anvisa-tabs" role="tablist" aria-label="Fontes do catálogo brasileiro">
   {SOURCE_OPTIONS.map(item=><button key={item.key} type="button" role="tab" aria-selected={source===item.key} className={source===item.key?"anvisa-tab active":"anvisa-tab"} onClick={()=>{setSource(item.key);setQuery("");}}>{item.label}</button>)}
  </div>
  <p className="muted">{active.description}</p>
  <form className="anvisa-search" onSubmit={event=>{event.preventDefault();void load(0,false,query);}}>
   <input value={query} onChange={event=>setQuery(event.target.value)} placeholder={source==="anvisa_additives"?"Buscar aditivo ou número CAS":"Buscar composto, parâmetro ou unidade"} aria-label="Pesquisar no catálogo da ANVISA"/>
   <button type="submit">Pesquisar</button>
  </form>
  {source==="anvisa_rdc896"&&<div className="anvisa-tabs anvisa-section-filter" aria-label="Filtrar por grupo regulatório">
   <button type="button" className={sectionFilter==="all"?"anvisa-tab active":"anvisa-tab"} onClick={()=>setSectionFilter("all")}>Todos · {records.length}</button>
   <button type="button" className={sectionFilter==="Corrente primária"?"anvisa-tab active":"anvisa-tab"} onClick={()=>setSectionFilter("Corrente primária")}>Corrente primária · {sectionCounts["Corrente primária"]||0}</button>
   <button type="button" className={sectionFilter==="Corrente secundária"?"anvisa-tab active":"anvisa-tab"} onClick={()=>setSectionFilter("Corrente secundária")}>Corrente secundária · {sectionCounts["Corrente secundária"]||0}</button>
   <button type="button" className={sectionFilter==="Tabaco total"?"anvisa-tab active":"anvisa-tab"} onClick={()=>setSectionFilter("Tabaco total")}>Tabaco total · {sectionCounts["Tabaco total"]||0}</button>
  </div>}
  <div className="anvisa-meta">
   <span>{isReady?countLabel(total):"Aguardando primeira publicação"}</span>
   <span>{published?"Fonte atualizada em "+dateLabel(published.source_updated_at)+" · versão "+published.current_version:"Fonte oficial ainda não sincronizada"}</span>
  </div>
  {loading&&<div className="anvisa-empty">Consultando a base brasileira…</div>}
  {!loading&&error&&<div className="anvisa-empty">{error}</div>}
  {!loading&&!error&&!isReady&&<div className="anvisa-empty">A primeira importação precisa ser feita no painel administrativo. Depois da revisão e publicação, os registros aparecerão aqui automaticamente.</div>}
  {!loading&&!error&&isReady&&visibleRecords.length===0&&<div className="anvisa-empty">Nenhum registro corresponde à pesquisa ou ao grupo selecionado.</div>}
  {!loading&&!error&&visibleRecords.length>0&&<div className="anvisa-records">
   {visibleRecords.map(record=><article className="anvisa-record" key={record.recordKey}>
    <strong>{record.name}</strong>
    <span>{record.excerpt||(record.recordType==="additive_reference"?"Item "+record.sequence+" · "+(record.casNumber?"CAS "+record.casNumber:"CAS não informado na fonte"):[record.section,record.unit].filter(Boolean).join(" · ")||"Referência regulatória")}</span>
    <small>{source==="anvisa_additives"?"Listada no sistema Solicita":source==="anvisa_rdc896"?"Parâmetro do Anexo I — RDC 896/2024":"Contexto regulatório oficial"}</small>
   </article>)}
  </div>}
  {!loading&&records.length>0&&<div className="anvisa-more">{offset<total&&<button type="button" onClick={()=>void load(offset,true,query)}>Carregar mais registros</button>}</div>}
  <div className="anvisa-disclaimer"><span>ⓘ</span><div><strong>Como interpretar</strong> {source==="anvisa_additives"?"Esta relação indica nomes incluídos no sistema de peticionamento. Não confirma uso, concentração ou segurança em qualquer marca.":source==="anvisa_rdc896"?"A RDC define parâmetros de declaração e análise conforme o produto. Esta tela não contém resultados laboratoriais de marcas específicas.":"A página regulatória descreve restrições, exceções e contexto jurídico. A situação de cada produto pode depender de normas e decisões específicas."} A fonte e a data de atualização acompanham cada versão publicada.</div></div>
 </section>;
}

function countLabel(value:number){return value.toLocaleString("pt-BR")+" registros publicados";}
