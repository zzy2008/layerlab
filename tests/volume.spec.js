import { expect, test } from '@playwright/test';
import { entries, groupFor } from '../src/data/search.js';

test('所有设置有唯一的 ID、配置键和可解析的关联', () => {
  expect(entries).toHaveLength(98);
  const byId = new Map(entries.map(entry => [entry.id, entry]));
  const keys = entries.flatMap(entry => entry.keys);
  expect(byId.size).toBe(entries.length);
  expect(new Set(keys).size).toBe(keys.length);
  for (const entry of entries) {
    expect(groupFor(entry.group), entry.id).toBeTruthy();
    expect(entry.path.length, entry.id).toBeGreaterThanOrEqual(3);
    if (entry.related) {
      expect(entry.related, entry.id).not.toBe(entry.id);
      expect(byId.get(entry.related), entry.id).toBeTruthy();
    }
  }
});

test('流量上限、目标速度与自适应共同更新两个档位的结果', async ({ page }) => {
  await page.goto('/#lesson/volume');
  const table = page.getByRole('table', { name: '两档体积速度对比' });
  const low = table.getByRole('row', { name: /^10 mm³\/s/ });
  const high = table.getByRole('row', { name: /^21 mm³\/s/ });
  const model = page.getByRole('group', { name: '3D 演示上限' });
  const target = page.getByRole('group', { name: '目标走线速度' });
  const status = row => row.getByRole('cell').last();
  const canvas = page.locator('.stage canvas');
  const canvasImage = () => canvas.evaluate(element => element.toDataURL());
  await expect(status(low)).toHaveText('125 mm/s已限速');
  await expect(status(high)).toHaveText('200 mm/s达到目标速度');
  await model.getByRole('button', { name: '21 mm³/s' }).click();
  await canvas.scrollIntoViewIfNeeded();
  await expect(high).toHaveAttribute('data-active', 'true');
  const initial = await canvasImage();
  const adaptive = page.getByRole('checkbox', { name: /自适应体积速度/ });
  await adaptive.check();
  await expect(status(low)).toHaveText('125 mm/s已限速');
  await expect(status(high)).toHaveText('175 mm/s已限速');
  await canvas.scrollIntoViewIfNeeded();
  await expect.poll(canvasImage).not.toBe(initial);
  await target.getByRole('button', { name: '100 mm/s' }).click();
  await expect(status(low)).toHaveText('100 mm/s达到目标速度');
  await expect(status(high)).toHaveText('100 mm/s达到目标速度');
  await adaptive.uncheck();
  await target.getByRole('button', { name: '280 mm/s' }).click();
  await expect(status(high)).toHaveText('262.5 mm/s已限速');
  const ratio = page.getByRole('link', { name: /关联参数.*流量比例/ });
  await ratio.click();
  await expect(page).toHaveURL(/#reference\/flowRatio$/);
  await page.getByRole('link', { name: /关联演示.*最大体积速度/ }).click();
  await expect(page).toHaveURL(/#lesson\/volume$/);
});

test('画布只在聚焦且可继续缩放时接管普通滚轮', async ({ page }) => {
  await page.goto('/#lesson/layer');
  const canvas = page.locator('.stage canvas');
  const wheelConsumed = (options = {}) => canvas.evaluate((element, init) => {
    const event = new WheelEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true, ...init });
    return !element.dispatchEvent(event);
  }, options);
  expect(await wheelConsumed()).toBe(false);
  await canvas.focus();
  expect(await wheelConsumed({ ctrlKey: true })).toBe(false);
  expect(await wheelConsumed({ metaKey: true })).toBe(false);
  expect(await wheelConsumed({ deltaY: 0, deltaX: 100 })).toBe(false);
  expect(await wheelConsumed({ deltaY: -1000 })).toBe(true);
  expect(await wheelConsumed({ deltaY: -100 })).toBe(false);
  expect(await wheelConsumed({ deltaY: 1000 })).toBe(true);
  expect(await wheelConsumed()).toBe(false);
  await canvas.press('Home');
  expect(await wheelConsumed()).toBe(true);
});
