import asyncio
from playwright.async_api import async_playwright
P = {"coolify": "https://coolify.io/docs/services/signoz", "digitalocean": "https://marketplace.digitalocean.com/apps/signoz",
     "railway": "https://railway.com/deploy/signoz", "artifacthub": "https://artifacthub.io/packages/helm/signoz/signoz",
     "dockerhub": "https://hub.docker.com/r/signoz/signoz", "foundry": "https://github.com/SigNoz/foundry", "signoz": "https://signoz.io"}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for k, u in P.items():
            pg = await b.new_page(viewport={"width": 1440, "height": 900})
            try:
                await pg.goto(u, wait_until="domcontentloaded", timeout=60000); await pg.wait_for_timeout(4500)
                await pg.screenshot(path=f"../public/img/ch-{k}.jpg", type="jpeg", quality=72)
                print(k, "ok")
            except Exception as e:
                print(k, "fail", str(e)[:80])
            await pg.close()
        await b.close()
asyncio.run(main())
