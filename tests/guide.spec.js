import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { lessons } from '../src/data/lessons.js';
import { domains, groupsFor } from '../src/data/groups.js';
import { entries, entryHref, groupFor } from '../src/data/search.js';

const homeDirectory = page => page.getByRole('region', { name: '设置目录', exact: true });
const themeSelect = page => page.getByRole('combobox', { name: '外观主题', exact: true });
async function expectTheme(page, theme) {
  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-theme', theme);
  await expect(root).toHaveCSS('color-scheme', theme);
  await expect(page.locator('meta[name="theme-color"]'))
    .toHaveAttribute('content', theme === 'dark' ? '#201e1b' : '#f8f5ee');
}

const parameterLinks = scope => scope.getByRole('link').and(
  scope.locator('a[href^="#lesson/"], a[href^="#reference/"]'),
);
const linksInFirstView = links => links.evaluateAll(elements => elements
  .filter(element => {
    const bounds = element.getBoundingClientRect();
    if (bounds.width === 0 || bounds.height === 0 || bounds.top < 0 || bounds.bottom > innerHeight) return false;
    return element.contains(document.elementFromPoint(
      bounds.left + bounds.width / 2,
      bounds.top + bounds.height / 2,
    ));
  })
  .map(element => element.hash));

test('首页首屏可以进入真实参数，手机可跳到工艺', async ({ page }, testInfo) => {
  const desktop = testInfo.project.name === 'desktop';
  if (!desktop) await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  const directory = homeDirectory(page);
  await expect(directory).toBeVisible();
  const firstLinks = await linksInFirstView(parameterLinks(directory));
  const firstEntries = entries.filter(entry => firstLinks.includes(entryHref(entry)));
  const firstDomains = new Set(firstEntries.map(entry => groupFor(entry.group).domain));
  const quickNav = page.getByRole('navigation', { name: '跳到首页目录分栏' });

  if (desktop) {
    expect([...firstDomains].sort()).toEqual(domains.map(domain => domain.id).sort());
    await expect(quickNav).toBeHidden();
  } else {
    expect(firstEntries.length).toBeGreaterThan(0);
    const jump = quickNav.getByRole('link', { name: /工艺/ });
    await expect(jump).toBeInViewport();
    await jump.click();
    const processPanel = directory.getByRole('region', { name: '工艺设置', exact: true });
    await expect(processPanel).toBeFocused();
    await expect(processPanel.getByRole('heading', { name: '工艺设置', exact: true })).toBeInViewport();
    await page.goto('/');
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await linksInFirstView(parameterLinks(directory))).toContain('#lesson/nozzle');
    await expect(quickNav.getByRole('link', { name: /工艺/ })).toBeInViewport();
    await page.setViewportSize({ width: 320, height: 680 });
    const search = page.getByRole('searchbox');
    await search.fill('层高');
    const submit = page.getByRole('button', { name: '查看全部搜索结果' });
    await expect(submit).toBeInViewport();
    await expect(submit.locator('kbd')).toBeHidden();
    await submit.click();
    await expect(page).toHaveURL(/#index\//);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('参数索引');
    await page.goto('/');
  }

  for (const domainId of firstDomains) {
    const entry = firstEntries.find(item => groupFor(item.group).domain === domainId);
    const link = parameterLinks(directory).and(directory.locator(`a[href="${entryHref(entry)}"]`));
    await expect(link).toBeInViewport();
    await link.click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(entry.name);
    await page.goto('/');
  }

  const preview = page.getByText('层高交互演示', { exact: true });
  const fullLesson = directory.getByRole('link', { name: '查看层高参数与真实切片对照' });
  const canvas = directory.locator('details').filter({ has: preview }).locator('canvas');
  await expect(fullLesson).toBeHidden();
  await expect(canvas).toHaveCount(0);
  await preview.click();
  await expect(canvas).toBeVisible();
  await preview.click();
  await expect(canvas).toHaveCount(0);
  await preview.click();
  await fullLesson.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('层高');
});

test('首页八个分组默认显示代表项，并可就地展开和键盘收起', async ({ page }) => {
  await page.goto('/');
  const directory = homeDirectory(page);
  const found = [];
  for (const domain of domains) {
    const panel = directory.getByRole('region', { name: domain.name, exact: true });
    await expect(panel.getByRole('link', { name: domain.name, exact: true })).toHaveAttribute('href', '#' + domain.id);
    const groups = groupsFor(domain.id);
    await expect(panel.getByRole('region')).toHaveCount(groups.length);
    for (const group of groups) {
      const section = panel.getByRole('region', { name: group.name, exact: true });
      await expect(section.getByRole('link', { name: group.name, exact: true }))
        .toHaveAttribute('href', '#group/' + group.id);
      const expected = entries.filter(entry => entry.group === group.id).map(entryHref).sort();
      const visible = parameterLinks(section);
      const read = () => visible.evaluateAll(links => links.map(link => link.hash).sort());
      const initial = await read();
      expect(initial.length).toBeGreaterThan(0);
      expect(initial.length).toBeLessThan(expected.length);

      const remainder = expected.length - initial.length;
      const toggle = section.getByRole('button', { name: /^(展开|收起)其余/ });
      const expand = toggle.getByText(`展开其余 ${remainder} 项`, { exact: true });
      const collapse = toggle.getByText(`收起其余 ${remainder} 项`, { exact: true });
      await expand.click();
      await expect(collapse).toBeVisible();
      await expect(visible).toHaveCount(expected.length);
      expect(await read()).toEqual(expected);
      found.push(...await read());
      await toggle.focus();
      await page.keyboard.press('Space');
      await expect(expand).toBeVisible();
      await expect(toggle).toBeFocused();
      expect(await read()).toEqual(initial);
    }
  }
  expect(found.sort()).toEqual(entries.map(entryHref).sort());
});

test('目录、搜索、深链接和指南', async ({ page }) => {
  await page.goto('/');
  await expect(homeDirectory(page)).toBeVisible();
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

test('键盘浏览搜索建议，关闭或阅读返回后保留焦点', async ({ page }) => {
  await page.goto('/');
  const search = page.getByRole('searchbox');
  const suggestions = page.locator('.suggestions a');
  await search.fill('温度');
  await search.press('ArrowDown');
  await expect(suggestions.nth(0)).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(suggestions.nth(1)).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(suggestions.nth(0)).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(search).toBeFocused();
  await expect(suggestions).toHaveCount(0);
  await expect(search).toHaveValue('温度');
  await search.fill('床温');
  const suggestion = suggestions.first();
  const target = await suggestion.getAttribute('href');
  await search.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(url => url.hash === target);
  await page.goBack();
  await expect(search).toHaveValue('床温');
  await expect(suggestion).toBeFocused();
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
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(pathToFileURL(resolve('dist/offline.html')).href);
  await expect(homeDirectory(page)).toBeVisible();
  await expectTheme(page, 'light');
  for (const width of [320, 375, 650, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.setViewportSize({ width: 320, height: 680 });
  await themeSelect(page).selectOption('dark');
  await expectTheme(page, 'dark');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const section = homeDirectory(page).getByRole('region', { name: '耗材丝', exact: true });
  const expand = section.getByText(/^展开其余 \d+ 项$/);
  await expand.click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await section.getByRole('link', { name: '喷嘴温度', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('喷嘴温度');
  await page.goto(pathToFileURL(resolve('dist/offline.html')).href);
  await homeDirectory(page).getByRole('region', { name: '耗材设置', exact: true })
    .getByRole('link', { name: '耗材设置', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('耗材设置');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('.result[href="#lesson/nozzle"]').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('喷嘴温度');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(requests).toEqual([]);
});

for (const [systemTheme, opposite] of [['light', 'dark'], ['dark', 'light']]) {
  test(`首次跟随系统${systemTheme === 'light' ? '浅色' : '深色'}，切换后即时生效`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: systemTheme });
    await page.route('**/*.js', route => route.abort());
    await page.goto('/');
    await expectTheme(page, systemTheme);
    await page.unroute('**/*.js');
    await page.reload();
    await expect(themeSelect(page)).toHaveValue('system');
    await page.emulateMedia({ colorScheme: opposite });
    await expectTheme(page, opposite);
    await expect(themeSelect(page)).toHaveValue('system');
  });
}

test('记住手动主题，可恢复跟随系统', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const select = themeSelect(page);
  await select.selectOption('dark');
  await expectTheme(page, 'dark');
  await page.reload();
  await expect(select).toHaveValue('dark');
  await expectTheme(page, 'dark');
  await select.selectOption('light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expectTheme(page, 'light');
  await page.reload();
  await expect(select).toHaveValue('light');
  await expectTheme(page, 'light');
  await select.selectOption('system');
  await expectTheme(page, 'dark');
  await page.reload();
  await expect(select).toHaveValue('system');
  await expectTheme(page, 'dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expectTheme(page, 'light');
});

test('主导航在 760 像素处切换布局，品牌和主题控件不重叠', async ({ page }) => {
  await page.setViewportSize({ width: 759, height: 844 });
  await page.goto('/');
  const header = page.getByRole('banner');
  const brand = header.getByRole('link', { name: 'LayerLab 首页', exact: true });
  const navigation = header.getByRole('navigation', { name: '主导航' });
  const select = themeSelect(page);
  await expect(navigation).toHaveCSS('position', 'fixed');
  for (const width of [760, 768]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(navigation).toHaveCSS('position', 'static');
    const [brandBox, navBox, selectBox] = await Promise.all([
      brand.boundingBox(),
      navigation.boundingBox(),
      select.boundingBox(),
    ]);
    expect(brandBox.x + brandBox.width).toBeLessThan(navBox.x);
    expect(navBox.x + navBox.width).toBeLessThan(selectBox.x);
    expect(selectBox.x + selectBox.width).toBeLessThan(width);
  }
});

for (const [storedTheme, systemTheme] of [['dark', 'light'], ['light', 'dark']]) {
  test(`读取旧版手动${storedTheme === 'light' ? '浅色' : '深色'}偏好`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: systemTheme });
    await page.goto('/');
    await page.evaluate(theme => localStorage.setItem('layerlab-theme', theme), storedTheme);
    await page.reload();
    await expect(themeSelect(page)).toHaveValue(storedTheme);
    await expectTheme(page, storedTheme);
  });
}

test('简明参数检索', async ({ page }) => {
  await page.goto('/');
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


test('两个面板完整收录各自的参数，搜索与详情保留归属', async ({ page }) => {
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
  await expect(page.getByRole('navigation', { name: '主导航' }).getByRole('link', { name: '工艺设置', exact: true }))
    .toHaveAttribute('aria-current', 'location');
  await page.goto('/#group/retraction');
  await page.locator('.result[href="#reference/retractLength"]').click();
  await expect(page.getByRole('navigation', { name: '主导航' }).getByRole('link', { name: '耗材设置', exact: true }))
    .toHaveAttribute('aria-current', 'location');
  await page.reload();
  await expect(page.getByRole('main').getByRole('link', { name: '返回回抽与耗材覆盖', exact: true }).first())
    .toHaveAttribute('href', '#group/retraction');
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

test('组件样册可切换层高档位、展开示例并打开参数', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: '组件样册' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('组件样册');
  const layer = lessons.find(lesson => lesson.id === 'layer');
  const preset = page.getByRole('group', { name: '层高典型值' })
    .getByRole('button', { name: layer.choices[0].label, exact: true });
  await preset.click();
  await expect(preset).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('status')).toHaveText(layer.choices[0].note);
  await expect(page.getByRole('link', { name: '墙层数', exact: true })).toBeHidden();
  await page.getByRole('button', { name: /^展开示例参数/ }).click();
  await page.getByRole('link', { name: '墙层数', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('墙层数');
});

test('离线首页与样册移除示例图，保留章节导航和层高交互演示', async ({ page, context }) => {
  const requests = [];
  page.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
  await context.setOffline(true);
  const base = pathToFileURL(resolve('dist/offline.html')).href;
  await page.goto(base);
  await expect(page.getByRole('main').getByRole('img')).toHaveCount(0);
  await expect(page.locator('.hero-copy')).toHaveCSS('animation-name', 'none');
  await expect(page.getByRole('button', { name: /^展开其余/ }).first()).toHaveCSS('transition-duration', '0s');

  await page.getByRole('link', { name: '组件样册' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('组件样册');
  await expect(page.getByRole('main').getByRole('img')).toHaveCount(0);
  await page.getByRole('navigation', { name: '章节示例' }).getByRole('link', { name: /工艺设置/ }).click();
  const directory = homeDirectory(page);
  const process = directory.getByRole('region', { name: '工艺设置', exact: true });
  await expect(process).toBeFocused();
  await expect(process.getByRole('heading', { name: '工艺设置', exact: true })).toBeInViewport();

  const preview = directory.getByText('层高交互演示', { exact: true });
  await preview.press('Enter');
  await expect(directory.locator('canvas')).toBeVisible();
  await directory.getByRole('link', { name: '查看层高参数与真实切片对照' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('层高');
  await expect(page.locator('.stage canvas')).toBeVisible();
  expect(requests).toEqual([]);
});
