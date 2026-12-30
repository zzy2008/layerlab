import { expect, test } from '@playwright/test';
import { matchReason, searchLessons, symptomTerms } from '../src/data/search.js';

const search = page => page.getByRole('searchbox');
const suggestions = page => page.locator('.suggestions a[data-reading-focus]');
const results = page => page.locator('.result');
const progress = page => page.getByRole('navigation', { name: '当前查阅进度' });
const returnTo = (page, name) => page.getByRole('main').getByRole('link', { name, exact: true }).first();
const next = page => progress(page).getByRole('link', { name: /^下一项：/ });
const previous = page => progress(page).getByRole('link', { name: /^上一项：/ });
const hrefs = links => links.evaluateAll(items => items.map(item => item.hash));

test('配置键和别名精确命中优先，短材料名与标点没有伪匹配', async ({ page }) => {
  await page.goto('/');
  await search(page).fill('防翘边间距');
  await expect(suggestions(page).first()).toHaveAttribute('href', '#reference/brimClearance');
  await search(page).fill('noz');
  await expect(suggestions(page).first()).toHaveAttribute('href', '#lesson/nozzle');
  await search(page).fill('首层不粘');
  await expect(suggestions(page).first()).toHaveAttribute('href', '#lesson/bed');
  await search(page).fill('PLA');
  await expect(suggestions(page)).toHaveCount(0);
  await search(page).fill('－－');
  await expect(suggestions(page)).toHaveCount(0);
  await search(page).fill('ＮＯＺＺＬＥ－ＴＥＭＰＥＲＡＴＵＲＥ＿ＩＮＩＴＩＡＬ＿ＬＡＹＥＲ');
  await expect(suggestions(page)).toHaveCount(1);
  await expect(suggestions(page).first()).toHaveAttribute('href', '#lesson/nozzle');
  await search(page).press('Enter');
  await expect(results(page)).toHaveCount(1);
  await expect(results(page).first().locator('code')).toHaveText('nozzle_temperature_initial_layer');
});

test('首页现象入口打开带排查描述的结果，并保留详情来源', async ({ page }) => {
  const symptoms = page.getByRole('navigation', { name: '按现象查找', exact: true });
  const resultFor = entry => page.getByRole('link', { name: entry.name, exact: true });
  await page.goto('/');
  await expect(symptoms.getByRole('link')).toHaveCount(6);

  for (const term of symptomTerms) {
    await symptoms.getByRole('link', { name: term, exact: true }).click();
    await expect(search(page)).toHaveValue(term);
    const entry = searchLessons(term).find(item => matchReason(term, item.id));
    await expect(resultFor(entry).getByText(matchReason(term, entry.id), { exact: true })).toBeVisible();
    await page.goBack();
  }

  const [term] = symptomTerms;
  await symptoms.getByRole('link', { name: term, exact: true }).click();
  const entry = searchLessons(term).find(item => matchReason(term, item.id));
  const origin = resultFor(entry);
  await origin.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(entry.name);
  await returnTo(page, '返回参数索引').click();
  await expect(search(page)).toHaveValue(term);
  await expect(origin).toBeFocused();
});

test('首页建议沿完整结果顺序查阅，全部结果和原入口可用前进后退恢复', async ({ page }) => {
  await page.goto('/');
  await search(page).fill('冷却');
  await expect(suggestions(page)).toHaveCount(5);
  const preview = await hrefs(suggestions(page));
  const allResultsLink = page.getByRole('link', { name: /^查看全部 \d+ 项$/ });
  await allResultsLink.click();
  await expect(results(page).nth(5)).toBeVisible();
  const order = await hrefs(results(page));
  expect(order.slice(0, preview.length)).toEqual(preview);
  await page.goBack();
  await expect(search(page)).toHaveValue('冷却');
  await expect(search(page)).toBeFocused();
  await expect(suggestions(page)).toHaveCount(preview.length);

  await suggestions(page).last().click();
  await expect(progress(page)).toContainText(`第 5 / ${order.length} 项`);
  await expect(next(page)).toHaveAttribute('href', order[5]);
  await next(page).click();
  await expect(page).toHaveURL(url => url.hash === order[5]);
  await page.reload();
  await expect(previous(page)).toHaveAttribute('href', order[4]);
  await page.goBack();
  await expect(page).toHaveURL(url => url.hash === order[4]);
  await page.goForward();
  await expect(page).toHaveURL(url => url.hash === order[5]);
  await returnTo(page, '返回搜索建议').click();
  await expect(search(page)).toHaveValue('冷却');
  await expect(suggestions(page).last()).toBeFocused();
});

test('浏览器丢弃较旧历史后仍可返回原筛选和结果焦点', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('/#index');
  await search(page).fill('冷却');
  await page.reload();
  await expect(search(page)).toHaveValue('冷却');
  const origin = results(page).nth(1);
  await origin.click();
  for (let step = 0; step < 54; step++) {
    const neighbor = step % 2 ? previous(page) : next(page);
    await neighbor.evaluate(link => link.click());
  }
  await returnTo(page, '返回参数索引').click();
  await expect(search(page)).toHaveValue('冷却');
  await expect(origin).toBeFocused();
});
