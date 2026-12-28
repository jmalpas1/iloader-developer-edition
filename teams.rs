    pub async fn choose_exact(&mut self, id: &str) -> Result<Vec<DeveloperTeam>, Report> {
        self.team = None;
        self.last_profile = None;
        let teams = self.dev_session.list_teams().await?;
        self.team = teams.iter().find(|t| !id.is_empty() && t.team_id == id).cloned();
        Ok(teams)
    }

    pub async fn get_team(&mut self) -> Result<DeveloperTeam, Report> {
        let Some(wanted) = self.team.as_ref().map(|t| t.team_id.clone()) else {
            bail!("Select an available Developer Team before continuing.");
        };
        self.choose_exact(&wanted).await?;
        let Some(selected) = self.team.clone() else {
            bail!("Selected Developer Team is unavailable. No fallback allowed.");
        };
        Ok(selected)
    }

