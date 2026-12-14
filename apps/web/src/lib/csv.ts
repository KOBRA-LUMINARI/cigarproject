export function parseCsv(source:string):string[][] {
 const rows:string[][]=[]; let row:string[]=[]; let field=""; let quoted=false;
 for(let i=0;i<source.length;i++){ const c=source[i];
  if(c==='"'){ if(quoted&&source[i+1]==='"'){field+='"';i++;} else quoted=!quoted; continue; }
  if(c===","&&!quoted){row.push(field);field="";continue;}
  if((c==="\n"||c==="\r")&&!quoted){if(c==="\r"&&source[i+1]==="\n")i++;row.push(field);if(row.some(v=>v.length>0))rows.push(row);row=[];field="";continue;}
  field+=c;
 }
 if(field.length>0||row.length>0){row.push(field);rows.push(row);} return rows;
}
export function rowsToObjects(rows:string[][]):Record<string,string>[] {
 const [header,...records]=rows; if(!header)return [];
 return records.map(record=>Object.fromEntries(header.map((key,index)=>[key,record[index]??""])));
}
