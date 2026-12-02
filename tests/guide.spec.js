import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { lessons } from '../src/data/lessons.js';
import { domains, groupsFor } from '../src/data/groups.js';
import { entries, entryHref, groupFor } from '../src/data/search.js';

test('目录、搜索、深链接和指南', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.domain-cards .card')).toHaveCount(2);
  await page.getByRole('navigation', { name: '主导航' }).getByRole('link', { name: '耗材设置' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('耗材设置');
  await expect(page.locator('.results section')).toHaveCount(groupsFor('materials').length);
  await page.getByRole('navigation', { name: '主导航' }).getByRole('link', { name: '工艺设置' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('工艺设置');
  await expect(page.locator('.results section')).toHaveCount(groupsFor('process').length);
  await page.locator('.result[href="#lesson/layer"]').click();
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
  await expect(page.locator('.domain-cards .card')).toHaveCount(2);
  for (const width of [320, 375, 650, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.setViewportSize({ width: 320, height: 680 });
  await page.locator('.card-main[href="#materials"]').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('耗材设置');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('.result[href="#lesson/nozzle"]').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('喷嘴温度');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(requests).toEqual([]);
});

test('首次深色、主题记忆及简明参数检索', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await page.getByRole('button',{name:'切换到浅色主题'}).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await page.getByRole('button',{name:'切换到深色主题'}).click();
  await page.getByRole('searchbox').fill('支撑难拆');
  await expect(page.locator('.suggestions')).toContainText('底面');
  await page.locator('.suggestions a').filter({hasText:'顶部接触面线距'}).click();
  await expect(page.getByRole('heading',{name:'什么时候生效'})).toBeVisible();
  await expect(page.locator('.keys')).toContainText('support_interface_spacing');
  await page.keyboard.press('/');
  await expect(page.getByRole('searchbox')).toBeFocused();
  await page.getByRole('searchbox').fill('拉丝');
  await expect(page.locator('.result').filter({hasText:'喷嘴温度'})).toContainText('耗材吸湿');
  await page.getByRole('link',{name:/回抽长度（耗材覆盖）/}).click();
  await expect(page.getByRole('heading',{name:'调节时要权衡什么'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'回到 Studio 试一试'})).toBeVisible();
  await page.getByRole('link',{name:'关联演示 · 喷嘴温度'}).click();
  await expect(page).toHaveURL(/#lesson\/nozzle$/);
});

test('离线切片图片、真实数据与单手缩放', async ({ page,context }) => {
  await context.setOffline(true);
  await page.goto(pathToFileURL(resolve('dist/offline.html')).href+'#lesson/layer');
  const canvas=page.locator('.stage canvas');
  await expect(canvas).toBeVisible();
  await expect.poll(() => canvas.evaluate(el => {
    const { data } = el.getContext('2d').getImageData(0, 0, el.width, el.height);
    return data.some((value, index) => index % 4 === 3 && value !== 0);
  })).toBe(true);
  const photo=()=>canvas.evaluate(el=>el.toDataURL());
  const start=await photo();
  await page.getByRole('button',{name:'放大模型'}).click();
  await expect.poll(async () => (await photo()) !== start).toBe(true);
  await page.getByRole('button',{name:'重置视角'}).click();
  await expect.poll(async () => (await photo()) === start).toBe(true);
  await page.locator('.slice-pair').scrollIntoViewIfNeeded();
  for(const id of ['layer','walls','support']){
    await page.evaluate(id=>location.hash='lesson/'+id,id);
    await page.locator('.slice-pair').scrollIntoViewIfNeeded();
    await expect.poll(()=>page.locator('.slice-pair img').evaluateAll(imgs=>
      imgs.filter(img=>img.src.startsWith('data:image/webp') && img.complete && img.naturalWidth>0).length)).toBe(2);
  }
  await expect(page.locator('.slice-pair')).toContainText('4.29 g');
  await page.evaluate(()=>location.hash='lesson/layer');
  await page.getByRole('combobox',{name:'对照 A'}).selectOption('1');
  await expect(page.locator('.slice-pair figure').first()).toContainText('100 层');
});


test('两个面板完整收录各自的参数，搜索与面包屑保留归属', async ({ page }) => {
  const ids = entries.map(entry => entry.id);
  expect(new Set(ids).size).toBe(ids.length);
  for (const domain of domains) {
    const expected = entries.filter(entry => groupFor(entry.group).domain === domain.id);
    await page.goto('/#' + domain.id);
    const results = page.locator('.result');
    await expect(results).toHaveCount(expected.length);
    expect((await results.evaluateAll(links => links.map(link => link.hash))).sort())
      .toEqual(expected.map(entryHref).sort());
    for (const entry of expected.filter(entry => entry.condition)) {
      expect(entry.tradeoff && entry.experiment).toBeTruthy();
      expect(entry.path[0]).toBe(domain.id === 'materials' ? '耗材丝设置' : '工艺');
    }
  }
  await page.goto('/#materials');
  await page.getByRole('searchbox').fill('wall_loops');
  await expect(page.locator('.result')).toHaveCount(0);
  await page.getByRole('link', { name: '在全部参数中搜索' }).click();
  await page.locator('.result').click();
  await expect(page.locator('.crumb a[href="#process"]')).toHaveText('工艺设置');
  await page.goto('/#group/retraction');
  await page.locator('.result[href="#reference/retractLength"]').click();
  await expect(page.locator('.crumb a[href="#materials"]')).toHaveText('耗材设置');
  await page.reload();
  await expect(page.locator('.crumb a[href="#group/retraction"]')).toBeVisible();
});

test('面板分组标题进入小节，新增条目可在对应面板查到', async ({ page }) => {
  await page.goto('/#process');
  await page.locator('.results h2').getByRole('link', { name: '工艺 · 质量' }).click();
  await expect(page).toHaveURL(/#group\/quality$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('打印质量');
  const sections = page.locator('.results section');
  for (const name of ['线宽', '精度', '熨烫']) {
    await expect(sections.getByRole('heading', { name, exact: true })).toBeVisible();
  }
  const sectionLinks = await sections.evaluateAll(items => Object.fromEntries(items.map(section => [
    section.querySelector('h2').textContent,
    [...section.querySelectorAll('.result')].map(link => link.hash).sort(),
  ])));
  for (const entry of entries.filter(item => item.group === 'quality')) {
    expect(sectionLinks[entry.path[2]]).toContain(entryHref(entry));
  }
  await page.getByRole('searchbox').fill('initial_layer_line_width');
  await expect(sections).toHaveCount(1);
  await expect(sections.getByRole('heading')).toHaveText('线宽');

  for (const [domain, other, key, href] of [
    ['materials', 'process', 'filament_diameter', '#reference/filamentDiameter'],
    ['materials', 'process', 'additional_cooling_fan_speed', '#reference/auxiliaryFanRamp'],
    ['materials', 'process', 'during_print_exhaust_fan_speed', '#reference/printingExhaustFanSpeed'],
    ['process', 'materials', 'initial_layer_line_width', '#reference/firstWidth'],
  ]) {
    await page.goto('/#' + domain);
    await page.getByRole('searchbox').fill(key);
    await expect(page.locator('.result')).toHaveCount(1);
    await expect(page.locator('.result')).toHaveAttribute('href', href);
    await page.goto('/#' + other);
    await page.getByRole('searchbox').fill(key);
    await expect(page.locator('.result')).toHaveCount(0);
  }
});

test('离线 320 像素下，搜索、分组及全部参数详解均可浏览', async ({ page, context }) => {
  test.setTimeout(60_000);
  const errors = [];
  const requests = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
  await context.setOffline(true);
  await page.setViewportSize({ width: 320, height: 680 });
  const offline = pathToFileURL(resolve('dist/offline.html')).href;
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  await page.goto(offline);
  await page.getByRole('searchbox').fill('支撑难拆');
  await expect(page.locator('.suggestions')).toBeVisible();
  expect(await fits()).toBe(true);
  expect(await page.locator('.suggestions').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  const search = page.getByRole('searchbox');
  await search.press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('参数索引');
  await expect(page.locator('.result').first()).toBeVisible();
  expect(await fits()).toBe(true);
  await page.evaluate(() => location.hash = 'group/quality');
  await expect(page.getByRole('heading', { name: '线宽', exact: true })).toBeVisible();
  expect(await fits()).toBe(true);

  for (const entry of entries.filter(item => item.condition)) {
    const href = entryHref(entry);
    await page.evaluate(href => location.hash = href, href);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(entry.name);
    await expect(page.locator('.keys code').first()).toHaveText(entry.keys[0]);
    expect(await fits(), href).toBe(true);
  }
  expect(errors).toEqual([]);
  expect(requests).toEqual([]);
});
