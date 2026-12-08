# Every SigNoz install button, checked

Job sample by Dhruv Paleja for SigNoz's Growth Engineer, Open Source role. Not made by or for SigNoz. No PRs were opened anywhere.

`tools/install_buttons.py` checks every public one-click install of SigNoz (DigitalOcean, Coolify, Railway, Artifact Hub, Docker Hub, Foundry) against the latest release. For each one it reports the version it really installs, how many releases behind that is, who keeps it, and anything odd.

```
GITHUB_TOKEN=$(gh auth token) python tools/install_buttons.py > channels.json
```

First run (8 Dec 2026, SigNoz v0.153.0):
- DigitalOcean 1-click: chart 0.86.0 = SigNoz v0.89.0, 96 releases behind, and it reads values.yaml from the chart repo's main branch.
- Coolify one-click: v0.150.0, 3 behind, old compose layout, kept by Coolify's maintainers.
- Railway template: from SigNoz/signoz-railway-template, unpinned `:latest`, two ClickHouse versions, not verified. 27 of 174 deploys active.
- Artifact Hub: current, but charts.signoz.io has no Verified Publisher badge.

`fixes/` has a ready file for each. `.github/workflows/install-buttons.yml` runs the check every Monday.

Live page: https://dhruvpaleja.github.io/signoz-install-buttons/
