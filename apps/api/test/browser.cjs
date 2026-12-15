const { chromium } = require('playwright-core'),
  { spawn } = require('child_process');
const base = 'http://127.0.0.1:57821',
  wait = (ms) => new Promise((r) => setTimeout(r, ms));
const api = spawn(process.execPath, ['apps/api/server.js'], {
  windowsHide: true,
  stdio: 'ignore',
  env: {
    ...process.env,
    HOST: '127.0.0.1',
    PORT: '57821',
    STATIC_DIR: 'apps/web/dist',
    MONGO_URI: 'mongodb://127.0.0.1:57423/browser' + Date.now(),
    JWT_SECRET: crypto.randomUUID(),
    GEMINI_API_KEY: '',
    SMTP_USER: '',
    SMTP_APP_PASSWORD: '',
  },
});
let browser, token;
async function post(path, body) {
  let r = await fetch(base + '/api/' + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw Error(path + r.status);
  return r.json();
}
(async () => {
  for (let i = 0; i < 60; i++) {
    if (
      await fetch(base + '/api/health')
        .then((r) => r.ok)
        .catch(() => false)
    )
      break;
    await wait(250);
  }
  token = (await post('auth/demo', { demoId: 'testing123' })).token;
  await post('onboarding/complete', { careerGoal: 'Backend' });
  const { version } = await post('resumes/versions', {
    text: 'Alex\n\nSkills: SQL, Python',
    confirmed: true,
    title: 'First',
  });
  const { job } = await post('jobs', {
    title: 'Data',
    employer: 'Example',
    description: 'Python needed',
    requirements: 'Python,?Redis',
  });
  await post('jobs/' + job._id + '/match', { version: version._id });
  browser = await chromium.launch({
    channel: process.platform === 'win32' ? 'msedge' : undefined,
    headless: true,
  });
  const p = await browser.newPage();
  p.setDefaultTimeout(5000);
  let errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.route('**/*', (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
  await p.goto(base);
  await p.evaluate((t) => localStorage.setItem('switchback_token', t), token);
  await p.goto(base + '/dashboard');
  const nav = p.locator('nav[aria-label="Career workspace"] button');
  await nav.first().waitFor();
  for (const width of [1366, 390]) {
    await p.setViewportSize({ width, height: 850 });
    for (let i = 0; i < 10; i++) {
      await nav.nth(i).click();
      await wait(250);
      if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2))
        errors.push('overflow ' + width + ' ' + i);
    }
    console.log('Visited ten tabs at', width);
  }
  await nav.nth(5).focus();
  await p.keyboard.press('Enter');
  await p.getByRole('button', { name: 'Week view', exact: true }).click();
  await p.getByRole('button', { name: 'Month view', exact: true }).click();
  await nav.nth(7).click();
  await p
    .locator('#workspace select')
    .filter({ has: p.locator('option', { hasText: 'Choose a saved resume' }) })
    .selectOption(version._id);
  await p.getByText('Tailor a copy', { exact: false }).click();
  await p.locator('pre').filter({ hasText: 'Skills: Python, SQL' }).waitFor();
  await p.getByLabel('I verified every claim', { exact: false }).check();
  await p.getByText('Save tailored version').click();
  await p.waitForFunction(
    () =>
      document.body.innerText.includes('Example - Data') ||
      (document.querySelector('option') &&
        Array.from(document.querySelectorAll('option')).some((o) => o.textContent === 'Example - Data')),
  );
  const start = Date.now();
  for (let i = 0; i < 4; i++)
    await Promise.all(
      Array.from({ length: 6 }, async () => {
        const r = await fetch(base + '/api/dashboard', { headers: { authorization: 'Bearer ' + token } });
        if (!r.ok) throw Error('Dashboard load ' + r.status);
        await r.json();
      }),
    );
  console.log('24 authenticated dashboard reads, concurrency 6, ms', Date.now() - start);
  await p.getByRole('button', { name: 'Sign out', exact: true }).click();
  await p.waitForFunction(() => !localStorage.getItem('switchback_token'));
  token = (await post('auth/demo', { demoId: 'seconduser' })).token;
  await post('onboarding/complete', { careerGoal: 'Data' });
  await p.evaluate((t) => localStorage.setItem('switchback_token', t), token);
  await p.goto(base + '/dashboard');
  await nav.nth(7).click();
  await wait(500);
  if ((await p.locator('body').innerText()).includes('Example - Data'))
    throw Error('Previous user data visible');
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await p.context().setOffline(true);
  await p.reload();
  await p.getByText('Switchback is offline').waitFor();
  console.log('Tailored version saved', errors);
  if (errors.length) process.exitCode = 1;
})()
  .catch((e) => {
    console.error(e.message.slice(0, 500));
    process.exitCode = 1;
  })
  .finally(async () => {
    await browser?.close();
    api.kill();
  });
