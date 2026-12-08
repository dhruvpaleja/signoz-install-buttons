"""install_buttons.py: check every public "install SigNoz" button against today's release.

Usage:  GITHUB_TOKEN=... python install_buttons.py > channels.json

Reads only public pages and APIs. For each channel it reports who maintains it,
which SigNoz version it really installs, how many releases behind that is,
when it was last touched, and anything odd (unverified, unpinned, mixed versions).
Run it weekly (see .github/workflows/install-buttons.yml) and the drift shows up
before users hit it.
"""
import json, os, re, sys, urllib.request
from datetime import datetime, timezone

UA = {"User-Agent": "Mozilla/5.0 install-buttons-check"}
TOKEN = os.environ.get("GITHUB_TOKEN")


def get(url, gh=False):
    h = dict(UA)
    if gh and TOKEN:
        h["Authorization"] = "Bearer " + TOKEN
    with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=40) as r:
        return r.read().decode("utf-8", "replace")


def gh(path):
    return json.loads(get("https://api.github.com/" + path, gh=True))


def raw(repo, path, ref="HEAD"):
    return get(f"https://raw.githubusercontent.com/{repo}/{ref}/{path}")


def last_commit(repo, path=""):
    c = gh(f"repos/{repo}/commits?per_page=1" + (f"&path={path}" if path else ""))
    return c[0]["commit"]["author"]["date"][:10] if c else None


# ---- the truth: SigNoz releases, newest first
releases = []
for page in (1, 2, 3):
    batch = gh(f"repos/SigNoz/signoz/releases?per_page=100&page={page}")
    releases += [r["tag_name"] for r in batch if not r["prerelease"]]
    if len(batch) < 100:
        break
LATEST = releases[0]


def behind(tag):
    tag = tag if tag.startswith("v") else "v" + tag
    return releases.index(tag) if tag in releases else None


# ---- helm chart index: chart version -> app version
index = get("https://charts.signoz.io/index.yaml")
CHART = {}
for it in re.split(r"\n  - apiVersion", "\n" + index.split("\n  signoz:\n", 1)[1])[1:]:
    v = re.search(r"\n    version: (\S+)", it)
    a = re.search(r"\n    appVersion: (\S+)", it)
    c = re.search(r'\n    created: "(\S{10})', it)
    if v and a:
        CHART.setdefault(v.group(1), (a.group(1), c.group(1) if c else ""))
    if re.search(r"\n  [a-z]", it):  # next chart in the index
        break
chart_latest = next(iter(CHART))

out = {"checked": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC"), "latest": LATEST,
       "releases_counted": len(releases), "chart_latest": chart_latest, "channels": []}


def add(**kw):
    kw["behind"] = behind(kw["version"]) if kw.get("version", "").startswith("v") else None
    out["channels"].append(kw)


# 1. Coolify built-in one-click service
y = raw("coollabsio/coolify", "templates/compose/signoz.yaml", "main")
imgs = dict(re.findall(r"image:\s*(signoz/[\w-]+):(\S+)", y))
add(id="coolify", name="Coolify one-click", owner="Coolify maintainers (coollabsio/coolify)",
    url="https://github.com/coollabsio/coolify/blob/main/templates/compose/signoz.yaml",
    version=imgs.get("signoz/signoz", "?"), touched=last_commit("coollabsio/coolify", "templates/compose/signoz.yaml"),
    notes=[f"collector {imgs.get('signoz/signoz-otel-collector', '?')}",
           "old docker-compose layout (SigNoz now installs through Foundry)" if "zookeeper" in y else "Foundry layout",
           "sets DEPLOYMENT_TYPE=docker-standalone-amd, same label as a plain Docker install" if "docker-standalone-amd" in y else ""])

# 2. DigitalOcean Kubernetes 1-click
d = raw("digitalocean/marketplace-kubernetes", "stacks/signoz/deploy.sh", "master")
cv = re.search(r'CHART_VERSION="([^"]+)"', d).group(1)
app, made = CHART.get(cv, ("?", ""))
add(id="digitalocean", name="DigitalOcean 1-Click (Kubernetes)", owner="Listed as SigNoz Inc., stack lives in digitalocean/marketplace-kubernetes",
    url="https://marketplace.digitalocean.com/apps/signoz", version=app,
    touched=last_commit("digitalocean/marketplace-kubernetes", "stacks/signoz"),
    notes=[f"pins chart {cv} (released {made}); newest chart is {chart_latest}",
           "but reads values.yaml from the chart repo's main branch, so an old chart meets new values" if "refs/heads/main" in d else ""])

# 3. Railway template
page = get("https://railway.com/deploy/signoz")
m = lambda k: (re.search(k + r":(\d+)", page) or [None, None])[1]
docker = {}
for f in [p["path"] for p in gh("repos/SigNoz/signoz-railway-template/git/trees/HEAD?recursive=1")["tree"] if "Dockerfile" in p["path"]]:
    fr = re.search(r"^FROM\s+(\S+)", raw("SigNoz/signoz-railway-template", f), re.M)
    if fr:
        docker[f] = fr.group(1)
ch = sorted({v.split(":")[1] for v in docker.values() if v.startswith("clickhouse/clickhouse-server")})
add(id="railway", name="Railway template", owner="Built from SigNoz/signoz-railway-template; template not verified on Railway",
    url="https://railway.com/deploy/signoz", version="latest (unpinned)",
    touched=gh("repos/SigNoz/signoz-railway-template")["pushed_at"][:10],
    projects=int(m("projects") or 0), active=int(m("activeProjects") or 0), verified="isVerified:!0" in page,
    notes=["images use :latest, so two deploys a week apart can run different versions",
           f"ClickHouse server pinned to two different versions: {', '.join(ch)}" if len(ch) > 1 else ""])

# 4. Artifact Hub (Helm)
rep = json.loads(get("https://artifacthub.io/api/v1/repositories/search?name=signoz&limit=10"))
own = next(r for r in rep if r["url"].rstrip("/") == "https://charts.signoz.io")
others = [r["name"] for r in rep if r["verified_publisher"] and r is not own]
add(id="artifacthub", name="Artifact Hub (Helm charts)", owner="SigNoz (charts.signoz.io)",
    url="https://artifacthub.io/packages/helm/signoz/signoz", version=CHART[chart_latest][0],
    repository_id=own["repository_id"], verified=own["verified_publisher"], official=own["official"],
    notes=["no Verified Publisher badge" if not own["verified_publisher"] else "",
           f"a third-party repo ({', '.join(others)}) has the badge" if others and not own["verified_publisher"] else ""])

# 5. Docker Hub (what most self-hosters actually pull)
hub = json.loads(get("https://hub.docker.com/v2/repositories/signoz/signoz/"))
add(id="dockerhub", name="Docker Hub signoz/signoz", owner="SigNoz", url="https://hub.docker.com/r/signoz/signoz",
    version=LATEST, pulls=hub.get("pull_count"), touched=(hub.get("last_updated") or "")[:10], notes=[])

# 6. Foundry: SigNoz's own generator, which already knows these platforms
plat = raw("SigNoz/foundry", "api/v1alpha1/deployment_platform.go", "main")
add(id="foundry", name="Foundry (SigNoz's installer)", owner="SigNoz", url="https://github.com/SigNoz/foundry",
    version=LATEST, touched=last_commit("SigNoz/foundry"),
    platforms=re.findall(r'Platform\{s: "([a-z]+)"\}', plat),
    notes=["already generates Coolify, Railway and Render configs. Railway's template repo is built from it; Coolify's and DigitalOcean's one-clicks are not"])

for c in out["channels"]:
    c["notes"] = [n for n in c["notes"] if n]
json.dump(out, sys.stdout, indent=1)
