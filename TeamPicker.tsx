import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

type Team = { id: string; name?: string; kind?: string; status?: string };


export function TeamPicker({email,busy}:{email:string; busy:boolean}) {
  const key = "developer-team:" + email.toLowerCase();
  const [target,setTarget] = useState(localStorage.getItem(key) || "");
  const [active,setActive] = useState("");
  const [teams,setTeams] = useState<Team[]>([]);
  const [error,setError] = useState("");
  const [loading,setLoading] = useState(true);
  const [profile,setProfile] = useState("");
  async function select(wanted:string) {
    setLoading(true); setActive(""); setTarget(wanted); setError(""); setProfile("");
    try {
      const list = await invoke<Team[]>("developer_teams",{email,wanted});
      setTeams(list);
      if (!wanted) { setError("Choose your paid Team ID to enable signing."); return; }
      if (!list.some(t=>t.id===wanted)) {
        setError("Signing blocked. Apple did not return " + wanted + ".");
        return;
      }
      setActive(wanted);
      localStorage.setItem(key,wanted);
    } catch(e) { setError(String(e)); }
    finally { setLoading(false); }
  }
  useEffect(()=>{
    const timer = window.setTimeout(()=>void select(target),0);
    return ()=>window.clearTimeout(timer);
  },[]);
  useEffect(()=>{
    if (busy) { setProfile(""); return; }
    let live = true;
    void invoke<string|null>("profile_status").then(s=>{if(live)setProfile(s || "");}).catch(()=>{});
    return ()=>{live=false;};
  },[busy]);
  return <div style={{marginTop:16,borderTop:"1px solid #8885",paddingTop:14,fontSize:13}}>
    <label htmlFor="team-choice"><strong>Developer Team</strong></label>
    <select id="team-choice" value={active} disabled={busy||loading}
      style={{display:"block",width:"100%",margin:"9px 0",padding:9,background:"#202124",color:"white",border:"1px solid #777",borderRadius:7}}
      onChange={e=>{
        const next=e.target.value;
        if(window.confirm("Use "+next+" for signing? Verify the ID against Apple Membership details. Only this team will be used.")) void select(next);
      }}>
      <option value="" disabled>{loading?"Checking teams…":"Select team"}</option>
      {teams.map(t=><option key={t.id} value={t.id}>{t.id} · {t.kind||"Developer"} {t.name}</option>)}
    </select>
    {active && <div style={{color:"#59da9a"}}>Active · {active}</div>}
    {error && <div role="alert" style={{color:"#ffae92"}}>{error}</div>}
    {profile && <p style={{overflowWrap:"anywhere"}}>Last profile · {profile}</p>}
    <button type="button" style={{marginTop:10}} disabled={busy||loading} onClick={()=>void select(target)}>Refresh teams</button>
  </div>;
}
