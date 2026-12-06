import { expect, test } from '@playwright/test';
import { copyFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const selectTheme = page => page.getByRole('combobox', { name: '外观主题' });
const favicon = page => page.locator('head link[rel="icon"]');

async function expectFavicon(page, theme, source) {
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
  await expect(favicon(page)).toHaveAttribute('href', source);
}

test('主题图标在应用启动前解析保存的偏好', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => localStorage.setItem('layerlab-theme', 'light'));
  await page.route('**/assets/*.js', route => route.abort());
  await page.goto('/');
  await expectFavicon(page, 'light', './mark-light.svg');
  await expect(selectTheme(page)).toHaveCount(0);
});

test('主题图标跟随系统、手动覆盖和重新加载', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await expectFavicon(page, 'light', './mark-light.svg');

  await page.emulateMedia({ colorScheme: 'dark' });
  await expectFavicon(page, 'dark', './mark-dark.svg');
  await selectTheme(page).selectOption('light');
  await expectFavicon(page, 'light', './mark-light.svg');

  await page.emulateMedia({ colorScheme: 'light' });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.reload();
  await expect(selectTheme(page)).toHaveValue('light');
  await expectFavicon(page, 'light', './mark-light.svg');

  await selectTheme(page).selectOption('system');
  await expectFavicon(page, 'dark', './mark-dark.svg');
});

test('独立离线文件内嵌两套可解码的主题图标', async ({ page, context }) => {
  const directory = await mkdtemp(join(tmpdir(), 'layerlab-favicon-'));
  try {
    const standalone = join(directory, 'offline.html');
    await copyFile('dist/offline.html', standalone);
    await context.setOffline(true);
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(pathToFileURL(standalone).href);
    await expectFavicon(page, 'dark', /^data:image\/svg\+xml;base64,/);
    const dark = await favicon(page).getAttribute('href');
    await selectTheme(page).selectOption('light');
    await expectFavicon(page, 'light', /^data:image\/svg\+xml;base64,/);

    const light = await favicon(page).getAttribute('href');
    expect(light).not.toEqual(dark);
    expect(await page.evaluate(async urls => {
      return Promise.all(urls.map(async url => {
        const image = new Image();
        image.src = url;
        await image.decode();
        return [image.naturalWidth, image.naturalHeight];
      }));
    }, [dark, light])).toEqual([[16, 16], [16, 16]]);
  } finally {
    await page.close();
    await rm(directory, { recursive: true });
  }
});
