#[tauri::command]
pub async fn developer_teams(
    sideloader_state: State<'_, SideloaderMutex>, email: String, wanted: String,
) -> Result<Value, String> {
    let mut guard = SideloaderGuard::take(&sideloader_state)
        .map_err(|_| "Account busy or signed out. Retry.")?;
    let loader = guard.get_mut();
    if loader.get_email() != email.to_lowercase() { return Err("Account changed".into()); }
    let teams = loader.choose_exact(&wanted).await.map_err(|e| e.to_string())?;
    Ok(Value::Array(teams.into_iter().map(|t| serde_json::json!({
        "id": t.team_id, "name": t.name, "kind": t.r#type, "status": t.status
    })).collect()))
}

#[tauri::command]
pub fn profile_status(sideloader_state: State<'_, SideloaderMutex>) -> Option<String> {
    sideloader_state.lock().ok()?.as_ref()?.last_profile.clone()
}
