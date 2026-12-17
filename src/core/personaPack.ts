type Row=Record<string,unknown>;
const object=(v:unknown):v is Row=>!!v && typeof v==='object' && !Array.isArray(v);

// Accept wardrobe shares and native SillyTavern persona backups. Never bind
// imported people to local characters or replace the active/default persona.
export function personaPack(value:unknown) {
  if(!object(value))return null;
  if(Array.isArray(value.personas) && value.personas.length && value.personas.every(x=>object(x) && typeof x.name==='string')) {
    return {...value,personas:value.personas as Row[]};
  }
  const desc=value.persona_descriptions;
  if(!object(value.personas) || !object(desc))return null;
  const personas:Row[]=[];
  for(const [id,name] of Object.entries(value.personas)){
    if(typeof name!=='string' || !name.trim())continue;
    const d=desc[id];
    const {description,title,position,role,depth,lorebook}=object(d)?d:{};
    personas.push({name,description,title,position,role,depth,lorebook});
  }
  return personas.length?{personas}:null;
}
