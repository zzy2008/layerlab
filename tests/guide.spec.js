import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { lessons } from '../src/data/lessons.js';

test('目录、搜索、深链接和指南', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.card')).toHaveCount(6);
  await page.getByRole('button', { name: '耗材设置', exact: true }).click();
  await expect(page.locator('.card')).toHaveCount(1);
  await page.getByRole('button', { name: '工艺设置', exact: true }).click();
  await expect(page.locator('.card')).toHaveCount(5);
  await page.getByRole('link', { name: '层高', exact: true }).click();
  await expect(page).toHaveURL(/#lesson\/layer$/);
  await page.keyboard.press('/');
  const search = page.getByRole('searchbox');
  await expect(search).toBeFocused();
  await search.fill('wall_loops');
  await page.locator('.result').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('墙层数');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('墙层数');
  await page.getByRole('button', { name: '使用指南' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: '关闭指南' }).click();
  await page.getByRole('link', { name: '设置总览', exact: true }).first().click();
  await page.getByRole('searchbox').fill('床温');
  await page.locator('.suggestions a').first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('热床温度');
});

test('每项参数的所有档位都有独立画面和观察提示', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const lesson of lessons) {
    await page.goto('/#lesson/' + lesson.id);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.name);
    const canvas = page.locator('.stage canvas');
    const photo = () => canvas.evaluate(el => el.toDataURL());
    const images = new Set();
    for (const choice of lesson.choices) {
      const button = page.getByRole('button', { name: choice.label, exact: true });
      await button.click();
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.observation')).toHaveText(choice.note);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      images.add(await photo());
    }
    expect(images.size).toBe(lesson.choices.length);
  }
  expect(errors).toEqual([]);
});

test('离线文件独立运行，窄屏无横向溢出', async ({ page, context }) => {
  const requests = [];
  page.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
  await context.setOffline(true);
  await page.goto(pathToFileURL(resolve('dist/offline.html')).href);
  await expect(page.locator('.card')).toHaveCount(6);
  for (const width of [320, 375, 650, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.setViewportSize({ width: 320, height: 680 });
  await page.getByRole('link', { name: '喷嘴温度', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('喷嘴温度');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(requests).toEqual([]);
});
