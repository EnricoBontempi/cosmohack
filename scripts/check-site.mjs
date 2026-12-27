// Looks at the public site from outside: npm run site:check -- https://the-address
// Reads only. It does not create profiles or demos.
const site = process.argv[2];
if (!site || !URL.canParse(site)) {
  console.error("Usage: npm run site:check -- https://the-address");
  process.exit(1);
}

let failed = false;
function report(ok, what) {
  console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
  failed ||= !ok;
}

const get = (path) => fetch(new URL(path, site));

const home = await get("/");
const page = await home.text();
report(home.ok && page.includes('id="root"'), "the first page opens");
console.log(`     version online: ${page.match(/name="commit" content="([^"]*)"/)?.[1] ?? "unknown"}`);

for (const path of ["/housing", "/housing/home/sample-a/A1", "/meet?city=milan", "/?demo=x&role=local"]) {
  const answer = await get(path);
  report(answer.ok && (await answer.text()).includes('id="root"'), `${path} opens straight from its address`);
}

const policy = home.headers.get("content-security-policy") ?? "";
report(policy.includes("frame-ancestors 'none'"), "the security headers are there");

const script = page.match(/src="(\/assets\/[^"]+\.js)"/)?.[1];
const asset = script && (await get(script));
report(Boolean(asset?.ok) && /javascript/.test(asset.headers.get("content-type") ?? ""), "the app's code loads");

const image = await get("/cities/milan.webp");
report(image.ok && /image/.test(image.headers.get("content-type") ?? ""), "our own pictures load");

const backend = policy.match(/connect-src 'self' (\S+)/)?.[1];
const answer = backend && (await fetch(`${backend}/version`).catch(() => null));
report(Boolean(answer?.ok), `the backend answers (${backend ?? "address not found"})`);

process.exit(failed ? 1 : 0);
