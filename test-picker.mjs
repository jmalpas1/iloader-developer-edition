import {stripTypeScriptTypes} from "node:module";
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
const source=readFileSync(new URL("TeamPicker.tsx",import.meta.url),"utf8");
const fn=stripTypeScriptTypes(source.slice(source.indexOf("async function select"),source.indexOf("  useEffect(")));
const paid="PAIDTEST01",free="FREETEST01";
for(const [ids,wanted,expected] of [
 [[free,paid],paid,paid],[[paid,free],paid,paid],[[free],paid,""],[[],paid,""],[[paid],paid,paid],
 [[free,paid],free,free],[[free,paid],"missing",""],[null,paid,""]
]){
 let active="old",error="",saved="old",loading=false;
 const setActive=v=>active=v,setError=v=>error=v,setLoading=v=>loading=v;
 const setTarget=()=>{},setProfile=()=>{},setTeams=()=>{};
 const email="test",key="team",localStorage={setItem:(_,id)=>saved=id};
 const invoke=async (_,args)=>{assert.equal(args.wanted,wanted);if(!ids)throw Error("offline");return ids.map(id=>({id}))};
 const select=eval("("+fn+")");
 await select(wanted);
 assert.equal(active,expected);assert.equal(saved,expected||"old");assert.equal(!!error,!expected);assert.equal(loading,false);
}
console.log("8 team picker cases passed");
