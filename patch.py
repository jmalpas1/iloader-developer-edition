"""Run from a clean iLoader v2.4.8 checkout with Python 3.12+."""
from pathlib import Path
import hashlib, json, tarfile, urllib.request, shutil, tomllib
here=Path(__file__).resolve().parent
backend=Path("src-tauri")
crate=backend/"isideload-1.0.2"
lock=backend/"Cargo.lock"
pkg=next(p for p in tomllib.loads(lock.read_text())["package"] if p["name"]=="isideload")
assert pkg["version"]=="1.0.2" and pkg["checksum"]=="2fcbbe9e7027fc94abfc89d6e8d74c10c0fd9e4d77c767fd98102b69ac37e3dd"
if not crate.exists():
    archive=backend/"isideload.crate"
    urllib.request.urlretrieve("https://static.crates.io/crates/isideload/isideload-1.0.2.crate",archive)
    assert hashlib.sha256(archive.read_bytes()).hexdigest()==pkg["checksum"]
    with tarfile.open(archive) as f: f.extractall(backend,filter="data")
    archive.unlink()
def change(path,old,new):
    path=Path(path)
    s=path.read_text(encoding="utf8")
    if s.count(old)!=1: raise ValueError((str(path),old,s.count(old)))
    path.write_text(s.replace(old,new),encoding="utf8")
change(backend/"Cargo.toml",'isideload = { version = "1.0.2"', 'isideload = { path = "isideload-1.0.2"')
change(lock,'name = "isideload"\nversion = "1.0.2"\nsource = "'+pkg["source"]+'"\nchecksum = "'+pkg["checksum"]+'"','name = "isideload"\nversion = "1.0.2"')
rs=crate/"src/sideload/sideloader.rs"
change(rs,'    team: Option<DeveloperTeam>,\n}', '    team: Option<DeveloperTeam>,\n    pub last_profile: Option<String>,\n}')
change(rs,'            team: None,','            team: None,\n            last_profile: None,')
s=rs.read_text(encoding="utf8")
i=s.index('    /// Get the developer team according')
j=s.index('    pub fn get_dev_session',i)
rs.write_text(s[:i]+(here/"teams.rs").read_text()+s[j:],encoding="utf8")
change(rs,'        let mut provisioning_profiles:', '''        if main_provisioning_profile.is_free_provisioning_profile == Some(true) {
            bail!("Apple returned a free profile for this team. Stopping.");
        }
        self.last_profile = Some(format!("{} · expires {}", main_bundle_id,
            main_provisioning_profile.date_expire.to_xml_format()));
        let mut provisioning_profiles:''')
change(rs,'            &self.apple_email,','            &format!("developer-edition:{}:{}", self.apple_email, team.team_id),')
lib=backend/"src/lib.rs"
change(lib,'            login_new,','            account::developer_teams,\n            account::profile_status,\n            login_new,')
with (backend/"src/account.rs").open("a",encoding="utf8") as out: out.write("\n"+(here/"commands.rs").read_text())
app="src/App.tsx"
change(app,'import { checkForUpdates } from "./update";','import { TeamPicker } from "./TeamPicker";')
change(app,'    checkForUpdates();','    // Custom builds are updated through the private workflow.')
change(app,'noKeyringAvailable={noKeyringAvailable}\n              />','''noKeyringAvailable={noKeyringAvailable}
              />
              {loggedInAs && <TeamPicker key={loggedInAs} email={loggedInAs} busy={!!operationState} />}''')
shutil.copy(here/"TeamPicker.tsx","src")
conf=backend/"tauri.conf.json"
data=json.loads(conf.read_text())
data["app"]["windows"][0]["title"]="iLoader — Developer Edition"
data["bundle"]["createUpdaterArtifacts"]=False
conf.write_text(json.dumps(data,indent=2))
print("Developer Edition applied")
