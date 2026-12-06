// Percorre todos os passos de todas as lições.
import { test, expect } from '@playwright/test';
import { open, allSteps, go } from './helpers.mjs';

test('todos os passos abrem sem erro e sem sobreposição', async ({ page }) => {
    test.setTimeout(480000);                                                  // 350+ passos; com a suíte inteira em paralelo passa de 4 min
    const errors = await open(page, 'intro-1');
    const steps = await allSteps(page);
    expect(steps.length).toBeGreaterThan(200);
    const overlaps = [];
    for (const h of steps) {
      await go(page, h);
      await expect(page.locator('#title')).not.toBeEmpty();
      const bad = await page.evaluate(() => window.__audit());
      if (bad.length) overlaps.push(`${h}: ${JSON.stringify(bad)}`);
    }
    expect(overlaps, 'setas atravessando blocos').toEqual([]);
    expect(errors, 'erros de console').toEqual([]);
  });
