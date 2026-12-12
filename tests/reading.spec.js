import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const heading = page => page.getByRole('heading', { level: 1 });
const progress = page => page.getByRole('navigation', { name: '当前查阅进度' });
const continueReading = page => page.getByRole('navigation', { name: '继续查阅' });
const returnToSource = (page, name) => page.getByRole('main').getByRole('link', { name, exact: true }).first();
const previous = nav => nav.getByRole('link', { name: /^上一项：/ });
const next = nav => nav.getByRole('link', { name: /^下一项：/ });
const detailLink = (scope, href) => scope.getByRole('link').and(scope.locator(`a[href="${href}"]`));
const detailLinks = scope => scope.getByRole('link').and(scope.locator('a[href^="#lesson/"], a[href^="#reference/"]'));
const hashes = links => links.evaluateAll(items => items.map(item => item.hash));

async function expectPairedNeighbors(nav) {
  const left = await previous(nav).boundingBox();
  const right = await next(nav).boundingBox();
  expect(left.x + left.width).toBeLessThan(right.x);
  expect(left.y).toBeCloseTo(right.y, 1);
  expect(left.width).toBeCloseTo(right.width, 1);
  expect(left.height).toBeCloseTo(right.height, 1);
  const returnLink = await nav.getByRole('link', { name: /^返回/ }).boundingBox();
  const rowsOverlap = returnLink.y < right.y + right.height && right.y < returnLink.y + returnLink.height;
  expect(rowsOverlap).toBe(false);
  return { left, right };
}

async function expectSingleNeighbor(nav, direction, pair) {
  const link = direction === 'prev' ? previous(nav) : next(nav);
  const missing = direction === 'prev' ? next(nav) : previous(nav);
  await expect(link).toBeVisible();
  await expect(missing).toHaveCount(0);
  const card = await link.boundingBox();
  expect(card.x).toBeCloseTo(pair.x, 1);
  expect(card.width).toBeCloseTo(pair.width, 1);
}

async function expectCompactNeighbors(nav) {
  const left = await previous(nav).boundingBox();
  const right = await next(nav).boundingBox();
  expect(left.x + left.width).toBeLessThan(right.x);
  expect(left.y).toBeCloseTo(right.y, 1);
  expect(left.width).toBeCloseTo(right.width, 1);
  expect(left.height).toBeCloseTo(right.height, 1);

  for (const link of [previous(nav), next(nav)]) {
    const labelLines = await link.locator('.reading-nav-direction').evaluate(label => {
      const range = document.createRange();
      range.selectNodeContents(label);
      return range.getClientRects().length;
    });
    expect(labelLines).toBe(1);
    const arrow = await link.locator('.icon').boundingBox();
    const bounds = await link.boundingBox();
    expect(arrow.y + arrow.height / 2).toBeCloseTo(bounds.y + bounds.height / 2, 1);
  }
  return { left, right };
}

test('连续查阅按实际显示的筛选结果顺序，返回时恢复结果和入口焦点', async ({ page }) => {
  await page.goto('/#index');
  const search = page.getByRole('searchbox');
  await search.fill('首层');
  const results = detailLinks(page.getByRole('main'));
  const resultOrder = await hashes(results);
  expect(resultOrder.slice(0, 3)).toEqual(['#lesson/firstSpeed', '#reference/firstWidth', '#lesson/bed']);

  await results.first().click();
  await expect(heading(page)).toHaveText('首层速度');
  await expect(progress(page)).toContainText(`第 1 / ${resultOrder.length} 项`);
  await expect(previous(progress(page))).toHaveCount(0);
  await expect(next(progress(page))).toHaveAttribute('href', resultOrder[1]);
  await expect(next(continueReading(page))).toHaveAttribute('href', resultOrder[1]);
  await next(progress(page)).click();
  await expect(heading(page)).toHaveText('首层线宽');
  await expect(previous(progress(page))).toHaveAttribute('href', resultOrder[0]);
  await expect(next(continueReading(page))).toHaveAttribute('href', resultOrder[2]);
  const pair = await expectPairedNeighbors(continueReading(page));
  const compactPair = await expectCompactNeighbors(progress(page));
  await previous(continueReading(page)).click();
  await expect(heading(page)).toHaveText('首层速度');
  await expectSingleNeighbor(continueReading(page), 'next', pair.right);
  await next(progress(page)).click();
  await expect(heading(page)).toHaveText('首层线宽');
  await next(continueReading(page)).click();
  await expect(heading(page)).toHaveText('热床温度');
  await expect(progress(page)).toContainText(`第 3 / ${resultOrder.length} 项`);

  await page.goBack();
  await expect(heading(page)).toHaveText('首层线宽');
  await expect(next(progress(page))).toHaveAttribute('href', resultOrder[2]);
  await page.goForward();
  await expect(heading(page)).toHaveText('热床温度');
  await continueReading(page).getByRole('link', { name: '返回参数索引', exact: true }).click();
  await expect(heading(page)).toHaveText('参数索引');
  await expect(search).toHaveValue('首层');
  expect(await hashes(results)).toEqual(resultOrder);
  await expect(results.first()).toBeFocused();

  await results.last().click();
  await expect(next(progress(page))).toHaveCount(0);
  await expect(next(continueReading(page))).toHaveCount(0);
  await expect(previous(progress(page))).toHaveAttribute('href', resultOrder.at(-2));
  await expectSingleNeighbor(continueReading(page), 'prev', pair.left);
  await expectSingleNeighbor(progress(page), 'prev', compactPair.left);
});

test('首页目录返回后保持展开状态并重新聚焦原参数', async ({ page }) => {
  await page.goto('/');
  const directory = page.getByRole('region', { name: '设置目录', exact: true });
  const group = directory.getByRole('region', { name: '耗材丝', exact: true });
  const toggle = group.getByRole('button', { name: /^展开其余/ });
  await toggle.click();
  const originHref = '#reference/filamentDiameter';
  const origin = detailLink(group, originHref);
  await expect(origin).toBeVisible();
  const directoryOrder = await hashes(detailLinks(group));
  const nextHref = directoryOrder[directoryOrder.indexOf(originHref) + 1];
  await origin.click();
  await expect(heading(page)).toHaveText('直径');
  await expect(next(progress(page))).toHaveAttribute('href', nextHref);
  await next(progress(page)).click();
  await expect(page).toHaveURL(url => url.hash === nextHref);

  await returnToSource(page, '返回首页目录').click();
  await expect(directory).toBeVisible();
  await expect(group.getByRole('button', { name: /^收起其余/ })).toBeVisible();
  await expect(origin).toBeFocused();
  await expect(origin).toBeInViewport();
});

test('从首页搜索建议打开详情后可按建议顺序查阅和返回', async ({ page }) => {
  await page.goto('/');
  const search = page.getByRole('searchbox');
  await search.fill('拉丝');
  const suggestions = detailLinks(page.getByRole('search'));
  await expect(suggestions).toHaveCount(2);
  const [first, last] = await hashes(suggestions);
  await suggestions.last().click();
  await expect(heading(page)).toHaveText('回抽长度（耗材覆盖）');
  await expect(previous(progress(page))).toHaveAttribute('href', first);
  await expect(next(progress(page))).toHaveCount(0);
  await previous(progress(page)).click();
  await expect(heading(page)).toHaveText('喷嘴温度');
  await expect(next(progress(page))).toHaveAttribute('href', last);
  await returnToSource(page, '返回搜索建议').click();
  await expect(search).toHaveValue('拉丝');
  await expect(suggestions.last()).toBeFocused();
});

test('离线直接打开详情后使用所属分组的顺序和边界', async ({ page, context }) => {
  await context.setOffline(true);
  await page.setViewportSize({ width: 320, height: 680 });
  const offline = pathToFileURL(resolve('dist/offline.html')).href;
  await page.goto(offline + '#reference/initialHeight');
  await expect(heading(page)).toHaveText('首层层高');
  await expect(previous(progress(page))).toHaveAttribute('href', '#lesson/layer');
  await expect(next(progress(page))).toHaveAttribute('href', '#lesson/seam');
  const compactPair = await expectCompactNeighbors(progress(page));
  const end = continueReading(page);
  const pair = await expectPairedNeighbors(end);
  await previous(end).click();
  await expect(heading(page)).toHaveText('层高');
  await expect(previous(progress(page))).toHaveCount(0);
  await expect(next(progress(page))).toHaveAttribute('href', '#reference/initialHeight');
  await expectSingleNeighbor(progress(page), 'next', compactPair.right);
  await expectSingleNeighbor(end, 'next', pair.right);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await continueReading(page).getByRole('link', { name: '返回打印质量', exact: true }).click();
  await expect(heading(page)).toHaveText('打印质量');
});

test('深色离线版的详情导航与配置键分隔线等宽，正文行长受限', async ({ page, context }) => {
  await context.setOffline(true);
  await page.setViewportSize({ width: 1126, height: 1132 });
  const offline = pathToFileURL(resolve('dist/offline.html')).href;
  await page.goto(offline);
  await page.getByRole('combobox', { name: '外观主题' }).selectOption('dark');
  const directory = page.getByRole('region', { name: '设置目录', exact: true });
  const group = directory.getByRole('region', { name: '打印质量', exact: true });
  await detailLink(group, '#reference/initialHeight').click();
  await expect(heading(page)).toHaveText('首层层高');

  const content = page.locator('article.detail');
  const bounds = await content.boundingBox();
  const keys = content.locator('.keys');
  await expect(keys).toHaveCSS('border-top-width', '1px');
  for (const element of [progress(page), keys, continueReading(page)]) {
    const box = await element.boundingBox();
    expect(box.x).toBeCloseTo(bounds.x, 1);
    expect(box.width).toBeCloseTo(bounds.width, 1);
  }
  const copy = await content.locator('.reference-copy > p').first().boundingBox();
  expect(copy.width).toBeLessThan(bounds.width);
  await expectCompactNeighbors(progress(page));
  await expectPairedNeighbors(continueReading(page));
});

test('流量比例页末的相邻参数在同一排并等大', async ({ page }) => {
  await page.goto('/#reference/flowRatio');
  await expect(heading(page)).toHaveText('流量比例');
  await expectPairedNeighbors(continueReading(page));
});

test('窄屏首屏呈现参数正文，文末完整显示长标题并支持键盘查阅', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/#reference/keepFanOn');
  await page.getByRole('combobox', { name: '外观主题' }).selectOption('dark');

  const meaning = page.locator('.reference-copy > p').first();
  const bottomBar = page.getByRole('navigation', { name: '主导航' });
  expect((await meaning.boundingBox()).y + (await meaning.boundingBox()).height)
    .toBeLessThan((await bottomBar.boundingBox()).y);

  const end = continueReading(page);
  const nextLink = next(end);
  const longTitle = nextLink.getByText('降低打印速度 以得到更好的冷却', { exact: true });
  await expect(longTitle).toBeVisible();
  const { right } = await expectPairedNeighbors(end);
  const titleLines = await longTitle.evaluate(title => {
    const range = document.createRange();
    range.selectNodeContents(title);
    return Array.from(range.getClientRects(), ({ left, right, top, bottom }) => ({ left, right, top, bottom }));
  });
  expect(titleLines.length).toBeGreaterThan(1);
  for (const line of titleLines) {
    expect(line.left).toBeGreaterThanOrEqual(right.x);
    expect(line.right).toBeLessThanOrEqual(right.x + right.width);
    expect(line.top).toBeGreaterThanOrEqual(right.y);
    expect(line.bottom).toBeLessThanOrEqual(right.y + right.height);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  for (const link of [
    returnToSource(page, '返回部件冷却'), ...await progress(page).getByRole('link').all(),
    ...await end.getByRole('link').all(),
  ]) {
    const { width, height } = await link.boundingBox();
    expect(width).toBeGreaterThanOrEqual(44);
    expect(height).toBeGreaterThanOrEqual(44);
  }

  await previous(end).focus();
  await page.keyboard.press('Tab');
  await expect(nextLink).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(heading(page)).toHaveText('降低打印速度 以得到更好的冷却');
});
