import { expect, test, type Page } from '@playwright/test';

// The API is stubbed so no run ever sends a real email.
async function stubApi(page: Page, status: number, body: object, delayMs = 0) {
  const sent: unknown[] = [];
  await page.route('**/api/contact', async (route) => {
    sent.push(route.request().postDataJSON());
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    await route.fulfill({ status, json: body });
  });
  // Stand-in for Google when the build has a site key.
  await page.route('https://www.google.com/recaptcha/**', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: "window.grecaptcha={ready:function(f){f()},execute:function(){return Promise.resolve('stub-token')}}",
    }),
  );
  return sent;
}

const fields = (page: Page) => ({
  name: page.locator('#name'),
  email: page.locator('#email'),
  subject: page.locator('#subject'),
  message: page.locator('#message'),
  submit: page.locator('form button[type="submit"]'),
});

async function fill(page: Page) {
  const f = fields(page);
  await f.name.fill('Jane Doe');
  await f.email.fill('jane@example.com');
  await f.subject.fill('Interview');
  await f.message.fill('We would like to talk about a backend role.');
}

test('empty form: every field explains itself and the first one is focused', async ({ page }) => {
  const sent = await stubApi(page, 200, { data: { ok: true } });
  await page.goto('/en/contact');
  const f = fields(page);
  await f.submit.click();
  await expect(page.locator('#name-error')).toHaveText('Please enter your name.');
  await expect(page.locator('#email-error')).toHaveText('Please enter your email address.');
  await expect(page.locator('#subject-error')).toHaveText('Please enter a subject.');
  await expect(page.locator('#message-error')).toHaveText('Please write a message before submitting.');
  await expect(f.name).toBeFocused();
  await expect(f.name).toHaveAttribute('aria-invalid', 'true');
  await expect(f.name).toHaveAttribute('aria-describedby', 'name-error');
  expect(sent).toHaveLength(0);
});

test('errors wait for the visitor to leave the field and clear once fixed', async ({ page }) => {
  await page.goto('/en/contact');
  const f = fields(page);
  await f.email.pressSequentially('jane@');
  await expect(page.locator('#email-error')).toHaveCount(0);
  await f.email.blur();
  await expect(page.locator('#email-error')).toContainText('name@example.com');
  await f.email.fill('jane@example.com');
  await expect(page.locator('#email-error')).toHaveCount(0);
  await f.message.fill('Too short');
  await f.message.blur();
  await expect(page.locator('#message-error')).toHaveText('Your message must contain at least 20 characters.');
});

test('success: one request per double submit, then a confirmation and an empty form', async ({ page }) => {
  const sent = await stubApi(page, 200, { data: { ok: true } }, 800);
  await page.goto('/en/contact');
  await fill(page);
  const f = fields(page);
  await f.subject.press('Enter');
  await f.subject.press('Enter');
  await expect(f.submit).toBeDisabled();
  await expect(f.submit).toHaveText('Sending message…');
  await expect(page.getByText('Your message has been sent successfully!')).toBeVisible();
  await expect(f.message).toHaveValue('');
  expect(sent).toHaveLength(1);
});

for (const [name, status, body, text] of [
  ['server error', 500, {}, 'Something went wrong on our end'],
  ['delivery failure', 502, { error: 'send_failed' }, 'Something went wrong on our end'],
  ['rate limit', 429, { error: 'rate_limited' }, 'too many attempts'],
  ['expired check', 403, { error: 'captcha_expired' }, 'security check expired'],
  ['failed check', 403, { error: 'captcha_failed' }, 'did not pass'],
  ['200 without confirmation', 200, {}, 'Something went wrong on our end'],
] as const) {
  test(`${name}: explains it and keeps what was typed`, async ({ page }) => {
    await stubApi(page, status, body);
    await page.goto('/en/contact');
    await fill(page);
    await fields(page).submit.click();
    await expect(page.locator('form')).toContainText(text);
    await expect(fields(page).name).toHaveValue('Jane Doe');
    await expect(fields(page).submit).toBeEnabled();
  });
}

test('network failure', async ({ page }) => {
  await stubApi(page, 200, {});
  await page.route('**/api/contact', (route) => route.abort());
  await page.goto('/en/contact');
  await fill(page);
  await fields(page).submit.click();
  await expect(page.locator('form')).toContainText('couldn’t connect to the server');
  await expect(fields(page).message).not.toHaveValue('');
});

test('a field the server rejects is marked and focused', async ({ page }) => {
  await stubApi(page, 400, { error: 'validation_failed', fields: { email: 'invalid' } });
  await page.goto('/en/contact');
  await fill(page);
  await fields(page).submit.click();
  await expect(page.locator('#email-error')).toContainText('valid email address');
  await expect(fields(page).email).toBeFocused();
});

test('keyboard order and Arabic messages', async ({ page }) => {
  await page.goto('/ar/contact');
  const f = fields(page);
  await f.name.focus();
  for (const next of [f.email, f.subject, f.message, f.submit]) {
    await page.keyboard.press('Tab');
    await expect(next).toBeFocused();
  }
  await page.keyboard.press('Enter');
  await expect(page.locator('#name-error')).toHaveText('يرجى إدخال اسمك.');
  await expect(page.locator('#message-error')).toHaveText('يرجى كتابة رسالة قبل الإرسال.');
});

test('one click submits, even straight from a field that just became invalid', async ({ page }) => {
  await page.goto('/en/contact');
  await fields(page).email.fill('name@domain.c');
  await fields(page).submit.click();
  await expect(page.locator('#name-error')).toBeVisible();
  await expect(page.locator('#message-error')).toBeVisible();
});
