import raw from "./channels.json";
import fixCoolify from "../fixes/coolify-signoz.yaml?raw";
import fixDO from "../fixes/digitalocean-deploy.sh.diff?raw";
import fixRailway from "../fixes/railway-template.diff?raw";
import fixAH from "../fixes/artifacthub-repo.yml?raw";
import workflow from "../.github/workflows/install-buttons.yml?raw";

export const LATEST = raw.latest;
export const CHECKED = raw.checked;
export const CHART_LATEST = raw.chart_latest;
export { workflow };

// plain-English verdict + the fix that ships with this page, per channel
const META = {
  digitalocean: { status: "red", short: "DigitalOcean", say: "Installs a July 2025 SigNoz, then hands it today's settings file.",
    fix: { file: "fixes/digitalocean-deploy.sh.diff", body: fixDO, where: "PR to digitalocean/marketplace-kubernetes" } },
  coolify: { status: "amber", short: "Coolify", say: "Three releases behind, kept up by Coolify's own maintainers, on the old compose layout.",
    fix: { file: "fixes/coolify-signoz.yaml", body: fixCoolify, where: "PR to coollabsio/coolify, generated from your Foundry pour" } },
  railway: { status: "amber", short: "Railway", say: "Built from your own repo, but unpinned, unverified, and running two ClickHouse versions.",
    fix: { file: "fixes/railway-template.diff", body: fixRailway, where: "commit to SigNoz/signoz-railway-template" } },
  artifacthub: { status: "amber", short: "Artifact Hub", say: "Current version, but no Verified Publisher badge. A third-party SigNoz plugin has one.",
    fix: { file: "fixes/artifacthub-repo.yml", body: fixAH, where: "one file at the root of charts.signoz.io" } },
  dockerhub: { status: "green", short: "Docker Hub", say: "Current. This is where most self-hosters actually pull from.", fix: null },
  foundry: { status: "green", short: "Foundry", say: "Your new installer already knows Coolify, Railway and Render. Two of those public buttons don't use it yet.", fix: null },
};

export const CHANNELS = raw.channels.map((c) => ({ ...c, ...META[c.id] }));
export const RAILWAY = raw.channels.find((c) => c.id === "railway");
export const DO = raw.channels.find((c) => c.id === "digitalocean");
export const HUB = raw.channels.find((c) => c.id === "dockerhub");

export const DOT = { red: "bg-cherry", amber: "bg-amber", green: "bg-forest" };
export const TXT = { red: "text-cherry", amber: "text-amber", green: "text-forest" };
