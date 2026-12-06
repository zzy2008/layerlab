import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const scarfName = '斜拼接缝类型';
const scarfHref = '#lesson/filamentScarfType';
const oldHref = '#reference/filamentScarfType';
const seamHref = '#lesson/seam';
const viewer = page => page.getByRole('region', { name: '斜拼接缝类型示意与对比' });
const heading = page => page.getByRole('heading', { level: 1 });

test('斜拼接缝保留耗材目录、关键词和旧深链，并与工艺接缝互链', async ({ page }) => {
  await page.goto('/');
  const directory = page.getByRole('region', { name: '设置目录', exact: true });
  const materials = directory.getByRole('region', { name: '耗材设置', exact: true });
  const filament = materials.getByRole('region', { name: '耗材丝', exact: true });
  await filament.getByRole('button', { name: /^展开其余/ }).click();
  const directoryLink = filament.getByRole('link', { name: scarfName, exact: true });
  await expect(directoryLink).toHaveAttribute('href', scarfHref);
  await directoryLink.click();
  await expect(heading(page)).toHaveText(scarfName);
  await expect(viewer(page)).toBeVisible();
  const navigation = page.getByRole('navigation', { name: '主导航' });
  await expect(navigation.getByRole('link', { name: '耗材设置' })).toHaveAttribute('aria-current', 'location');

  await page.getByRole('main').getByRole('link', { name: /接缝位置/ })
    .and(page.locator(`a[href="${seamHref}"]`)).click();
  await expect(heading(page)).toHaveText('接缝位置');
  await expect(navigation.getByRole('link', { name: '工艺设置' })).toHaveAttribute('aria-current', 'location');
  await page.getByRole('main').getByRole('link', { name: /斜拼接缝类型/ })
    .and(page.locator(`a[href="${scarfHref}"]`)).click();
  await expect(heading(page)).toHaveText(scarfName);

  await page.goto('/#materials');
  const search = page.getByRole('searchbox');
  const result = page.locator('.result');
  for (const query of [scarfName, '轮廓和孔', 'filament_scarf_seam_type']) {
    await search.fill(query);
    await expect(result).toHaveCount(1);
    await expect(result).toHaveAttribute('href', scarfHref);
  }
  await page.goto('/#process');
  await search.fill('filament_scarf_seam_type');
  await expect(result).toHaveCount(0);

  await page.goto('/' + oldHref);
  await expect(heading(page)).toHaveText(scarfName);
  await expect(viewer(page)).toBeVisible();
  await page.reload();
  await expect(viewer(page)).toBeVisible();
});

test('离线斜拼接缝在窄屏区分外轮廓与孔，并支持旋转和复位', async ({ page, context }, testInfo) => {
  const externalRequests = [];
  const errors = [];
  page.on('request', request => {
    if (/^https?:/.test(request.url())) externalRequests.push(request.url());
  });
  page.on('pageerror', error => errors.push(error.message));

  await context.setOffline(true);
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto(pathToFileURL(resolve('dist/offline.html')).href + oldHref);
  await expect(heading(page)).toHaveText(scarfName);
  const demo = viewer(page);
  const canvas = demo.locator('canvas');
  await expect(canvas).toBeVisible();
  await canvas.scrollIntoViewIfNeeded();
  await expect.poll(() => canvas.evaluate(element => {
    const drawing = element.getContext('2d');
    return drawing.getImageData(0, 0, element.width, element.height).data
      .some((value, index) => index % 4 === 3 && value > 0);
  })).toBe(true);

  const selector = demo.getByRole('group', { name: '斜拼范围' });
  await expect(selector.getByRole('button', { name: '轮廓', exact: true })).toHaveAttribute('aria-pressed', 'true');
  const boundaries = demo.getByRole('list', { name: '接缝位置' });
  const outerState = boundaries.getByRole('listitem').filter({ hasText: '外轮廓' }).locator('strong');
  const holeState = boundaries.getByRole('listitem').filter({ hasText: '内孔' }).locator('strong');
  const unfolded = demo.getByRole('figure', { name: '外轮廓 · 单层展开' });
  const photo = () => canvas.evaluate(element => element.toDataURL());
  const pictures = new Set();
  for (const [label, outer, hole] of [
    ['无', '普通接缝', '普通接缝'],
    ['轮廓', '斜拼', '普通接缝'],
    ['轮廓和孔', '斜拼', '斜拼'],
  ]) {
    const previous = await photo();
    const choice = selector.getByRole('button', { name: label, exact: true });
    if (testInfo.project.use.hasTouch) await choice.tap();
    else await choice.click();
    await expect(choice).toHaveAttribute('aria-pressed', 'true');
    await expect(selector.locator('[aria-pressed="true"]')).toHaveCount(1);
    await expect(outerState).toHaveText(outer);
    await expect(holeState).toHaveText(hole);
    await expect(unfolded.getByText(label === '无' ? /同一点交接/ : /从厚到薄补足/)).toBeVisible();
    await canvas.scrollIntoViewIfNeeded();
    await expect.poll(async () => (await photo()) !== previous).toBe(true);
    pictures.add(await photo());
  }
  expect(pictures.size).toBe(3);

  await expect(unfolded).toBeVisible();
  for (const description of [/起笔.*从薄到厚/, /收尾.*从厚到薄/, /沿走线方向/, /比例已放大/]) {
    await expect(unfolded.getByText(description)).toBeVisible();
  }

  const original = await photo();
  await canvas.press('ArrowLeft');
  await expect.poll(async () => (await photo()) !== original).toBe(true);
  await demo.getByRole('button', { name: '重置视角' }).click();
  await expect.poll(photo).toBe(original);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  expect(errors).toEqual([]);
  expect(externalRequests).toEqual([]);
});

test('斜拼接缝走线可自动演示、重播并在换档时复位', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/' + scarfHref);
  const demo = viewer(page);
  const start = demo.getByRole('button', { name: '演示走线', exact: true });
  const restart = demo.getByRole('button', { name: '重新演示', exact: true });
  const step = demo.getByRole('status');
  await expect(start).toBeVisible();
  await start.click();
  for (const stage of ['起笔', '绕圈', '收尾', '完成']) {
    await expect(step).toHaveText(new RegExp(`^${stage}，`), { timeout: 8_000 });
  }
  await restart.click();
  await expect(step).toHaveText(/^起笔，/);

  const ranges = demo.getByRole('group', { name: '斜拼范围' });
  await ranges.getByRole('button', { name: '无', exact: true }).click();
  await expect(start).toBeVisible();
  await expect(restart).toHaveCount(0);
});

test('减少动态效果时走线由用户逐步推进，换档后可从头演示', async ({ page }) => {
  await page.clock.install();
  await page.goto('/' + scarfHref);
  const demo = viewer(page);
  const start = demo.getByRole('button', { name: '演示走线', exact: true });
  const next = demo.getByRole('button', { name: '下一步', exact: true });
  const restart = demo.getByRole('button', { name: '重新演示', exact: true });
  const step = demo.getByRole('status');
  await start.click();
  await expect(step).toHaveText(/^起笔，/);
  await page.clock.fastForward(10_000);
  await expect(step).toHaveText(/^起笔，/);
  const canvas = demo.locator('canvas');
  const photo = () => canvas.evaluate(element => element.toDataURL());
  await canvas.scrollIntoViewIfNeeded();
  let previous = await photo();
  for (const stage of ['绕圈', '收尾', '完成']) {
    await next.click();
    await expect(step).toHaveText(new RegExp(`^${stage}，`));
    await canvas.scrollIntoViewIfNeeded();
    await expect.poll(async () => (await photo()) !== previous).toBe(true);
    previous = await photo();
  }
  await restart.click();
  await expect(step).toHaveText(/^起笔，/);

  const ranges = demo.getByRole('group', { name: '斜拼范围' });
  await ranges.getByRole('button', { name: '轮廓和孔', exact: true }).click();
  await start.click();
  await expect(step).toHaveText(/^起笔，/);
  await expect(next).toBeVisible();
});
