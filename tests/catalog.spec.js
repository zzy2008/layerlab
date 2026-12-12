import { expect, test } from '@playwright/test';

test('参数索引可在本页定位章节，并按需显示配置键', async ({ page }, testInfo) => {
  const phone = testInfo.project.name === 'phone';
  if (phone) await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/#materials');
  const chapters = page.getByRole('navigation', { name: '跳到本页章节' });
  if (phone) {
    await expect(chapters).toBeHidden();
    await page.getByText('跳到章节', { exact: true }).focus();
    await page.keyboard.press('Enter');
  }
  const jump = chapters.getByRole('button', { name: '部件冷却', exact: true });
  await jump.focus();
  await page.keyboard.press('Enter');
  const chapter = page.getByRole('heading', { name: '耗材丝设置 · 冷却模式', exact: true });
  await expect(chapter).toBeFocused();
  await expect(chapter).toBeInViewport();
  if (phone) await expect(chapters).toBeHidden();
  await expect(page).toHaveURL(/#materials$/);
  await chapter.getByRole('link').click();
  await expect(page).toHaveURL(/#group\/cooling$/);

  const fan = page.getByRole('link', { name: '最大部件风扇速度', exact: true });
  await expect(fan).toContainText('最高风速');
  await expect(fan).toContainText('演示');
  await expect(fan.locator('code')).toHaveCount(0);
  await page.getByRole('searchbox').fill('fan_max_speed');
  await expect(fan.locator('code')).toHaveText('fan_max_speed');

  await page.goto('/#index');
  if (phone) await page.getByText('跳到章节', { exact: true }).click();
  await chapters.getByRole('button', { name: '其他工艺', exact: true }).click();
  const lastChapter = page.getByRole('heading', { name: '工艺 · 其他', exact: true });
  await expect(lastChapter).toBeFocused();
  await expect(lastChapter).toBeInViewport();
  await expect(lastChapter.getByRole('link')).toHaveAttribute('href', '#group/adhesion');
  await expect(page).toHaveURL(/#index$/);
  await page.getByRole('searchbox').fill('nozzle_temperature_initial_layer');
  await expect(page.getByRole('link', { name: '喷嘴温度', exact: true }).locator('code'))
    .toHaveText('nozzle_temperature_initial_layer');
});
