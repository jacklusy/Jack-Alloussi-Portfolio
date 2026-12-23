import { expect, test, type Page } from '@playwright/test';
import en from '../../src/i18n/content/en/chat.json';
import ar from '../../src/i18n/content/ar/chat.json';
import { QUESTION_IDS, TOPICS } from '../../src/features/chat/faq';

const launcher = (page: Page) => page.locator('button[aria-haspopup="dialog"]');
const panel = (page: Page) => page.locator('dialog.chat-panel');
const log = (page: Page) => panel(page).getByRole('log');
const chip = (page: Page, name: string) => panel(page).getByRole('button', { name, exact: true });

async function open(page: Page, locale = 'en') {
  await page.goto(`/${locale}`);
  await launcher(page).click();
  await expect(panel(page)).toBeVisible();
}

test('every question, in both languages, gets its own answer', async ({ page }) => {
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [locale, text] of [['en', en], ['ar', ar]] as const) {
    await open(page, locale);
    for (const topic of TOPICS) {
      for (const id of topic.questions) {
        // Get back to the topic list, then into this topic.
        await chip(page, text.allTopics).click();
        await chip(page, text.topics[topic.id]).click();
        await chip(page, text.questions[id].question).click();
        await expect(log(page)).toContainText(text.questions[id].answer);
      }
    }
    await expect(log(page).getByText(text.welcome)).toHaveCount(1);
  }
  expect(QUESTION_IDS).toHaveLength(16);
});

test('follow-ups lead on, and rapid clicks give one answer', async ({ page }) => {
  await open(page);
  const first = chip(page, en.questions.who.question);
  await first.click();
  await first.click({ force: true });
  await chip(page, en.questions.best.question).click({ force: true });
  await expect(log(page).getByText(en.typing)).toBeAttached();
  await expect(log(page)).toContainText(en.questions.who.answer);
  await expect(log(page).locator('p')).toHaveCount(3);
  await chip(page, en.questions.background.question).click();
  await expect(log(page)).toContainText(en.questions.background.answer);
});

test('restart clears the chat and cancels a pending answer', async ({ page }) => {
  await open(page);
  await chip(page, en.questions.who.question).click();
  await chip(page, en.restart).click();
  await page.waitForTimeout(1500);
  await expect(log(page).locator('p')).toHaveCount(1);
  await expect(chip(page, en.questions.stack.question)).toBeVisible();
});

test('keyboard: open, ask, close with Escape, focus returns, history stays', async ({ page }) => {
  await page.goto('/en');
  await launcher(page).focus();
  await page.keyboard.press('Enter');
  await expect(chip(page, en.questions.who.question)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(chip(page, en.questions.background.question)).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel(page)).toBeHidden();
  await expect(launcher(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(log(page)).toContainText(en.questions.who.answer);
});

test('links go to real pages and the chat stays open on desktop', async ({ page }) => {
  await open(page);
  await chip(page, en.questions.best.question).click();
  await panel(page).getByRole('link', { name: en.links.stockwell }).click();
  await expect(page).toHaveURL(/\/en\/projects\/stockwell$/);
  await expect(panel(page)).toBeVisible();
});

test('phone: fits the screen, and closes when a link is followed', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await open(page, 'ar');
  await chip(page, ar.questions.best.question).click();
  await expect(log(page)).toContainText(ar.questions.best.answer);
  const box = (await panel(page).boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.width).toBeLessThanOrEqual(360);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await panel(page).getByRole('link', { name: ar.links.stockwell }).click();
  await expect(page).toHaveURL(/\/ar\/projects\/stockwell$/);
  await expect(panel(page)).toBeHidden();
});

test('opening and using the chat contacts no other service', async ({ page, baseURL }) => {
  // Count from a settled page: a host's analytics script is not the chat's doing.
  await page.goto('/en', { waitUntil: 'networkidle' });
  const outside: string[] = [];
  const posts: string[] = [];
  page.on('request', (request) => {
    if (!request.url().startsWith(baseURL!) && !request.url().startsWith('data:')) outside.push(request.url());
    if (request.method() !== 'GET' && !request.url().includes('/cdn-cgi/')) posts.push(request.url());
  });
  await launcher(page).click();
  await chip(page, en.questions.who.question).click();
  await expect(log(page)).toContainText(en.questions.who.answer);
  expect(outside).toEqual([]);
  expect(posts).toEqual([]);
});

for (const [name, width, height] of [['tablet', 768, 1024], ['landscape phone', 740, 360]] as const) {
  test(`${name}: the window and its choices stay on screen`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    await chip(page, en.questions.who.question).click();
    await expect(log(page)).toContainText(en.questions.who.answer);
    const box = (await panel(page).boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(height);
    await expect(chip(page, en.questions.background.question)).toBeInViewport();
  });
}
