// Navegação e tema; site só em inglês. (Treinamento interno: sem páginas de certificação nem simulados.)
import { test, expect } from '@playwright/test';
import { open, hermetic } from './helpers.mjs';

test('links antigos de certificação e simulados abrem o curso (sem abas, sem caixa “Na prova”)', async ({ page }) => {
  const errors = await open(page, 'pods-3');
  await expect(page.locator('#tabs')).toHaveCount(0);
  await expect(page.locator('#exam')).toHaveCount(0);
  await expect(page.locator('#cert')).toHaveCount(0);
  for (const hash of ['cka', 'ckad', 'cks', 'quiz', 'quiz/kcna']) {
    await page.evaluate(h => { location.hash = h; }, hash);
    await expect(page.locator('#title')).not.toBeEmpty();
    await expect(page.locator('.stage')).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test('site só em inglês: sem menu de idioma; baixa só i18n/en.js', async ({ page }) => {
  const got = [];
  page.on('request', r => { const m = /\/i18n\/(\w+)\.js$/.exec(r.url()); if (m) got.push(m[1]); });
  const errors = await open(page, 'pods-1');
  await expect(page.locator('#title')).toHaveText(/Pod/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#langB, #langM, .lang')).toHaveCount(0);
  expect(got.sort()).toEqual(['en', 'labels']);
  expect(errors).toEqual([]);
});

test('painel da lição: “In this lesson” no topo; sem cartões de progresso nem “You will learn”', async ({ page }) => {
  const errors = await open(page, 'pods-3');
  expect(await page.locator('.main').evaluate(e => e.firstElementChild.classList.contains('trk'))).toBe(true);
  await expect(page.locator('.trk .hd b')).toHaveText('In this lesson');
  await expect(page.locator('.learn, #learn')).toHaveCount(0);
  await expect(page.locator('.progc')).toHaveCount(0);
  await expect(page.locator('#dots .dot')).not.toHaveCount(0);
  expect(errors).toEqual([]);
});

test('setas do teclado avançam e voltam os passos', async ({ page }) => {
  await open(page, 'pods-1');
  await expect(page.locator('#title')).not.toBeEmpty();           // lição carregada antes da tecla
  await expect(page.locator('#stepT, .step h2').first()).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/#pods-2$/);
  await page.keyboard.press('ArrowLeft');
  await expect(page).toHaveURL(/#pods-1$/);
});

for (const [path, title] of [['en/lesson/nodefail/', 'When a node goes down']]) {
  test('página estática da lição abre a versão interativa (ADR-005)', async ({ page }) => {
    await hermetic(page);
    await page.goto('/' + path);
    await expect(page.locator('h1')).toHaveText(title);
    await expect(page.locator('section.st')).toHaveCount(12);
    await page.locator('a.cta').first().click();
    await expect(page).toHaveURL(/#nodefail-1$/);
    await expect(page.locator('#title')).toHaveText(title);
  });
}

// Regressão (relato de 28/11/2026): abas presas em lições com dica de uma prova só.
test('todas as lições abrem sem erros', async ({ page }) => {
  test.setTimeout(120000);
  {
    const errors = await open(page, 'intro-1');
    const ids = await page.evaluate(() => L.map(l => l.id));
    expect(ids).toHaveLength(33);
    for (const id of ids) {
      await page.evaluate(h => { location.hash = h; }, `${id}-1`);
      await expect(page.locator('#title')).not.toBeEmpty();
    }
    expect(errors).toEqual([]);
  }
});

// Revisão de layout (28/11/2026): sem rolagem lateral nem texto estourando caixas, do tablet à tela 2560.
for (const [w, h] of [[1024, 768], [1280, 720], [1366, 768], [1920, 1080], [2560, 1440]]) {
  test(`layout ${w}×${h}: sem rolagem lateral; textos longos quebram dentro das caixas`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const errors = await open(page, 'hardening-5');                 // tem “authentication.anonymous.enabled:”
    for (const hash of ['hardening-5', 'sim/nodefail']) {
      await page.evaluate(x => { location.hash = x; }, hash);
      await page.waitForTimeout(300);
      const r = await page.evaluate(() => {
        const de = document.documentElement;
        const vis = e => e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden';
        const over = [...document.querySelectorAll('.panel *')]
          .filter(e => !(e instanceof SVGElement) && vis(e) && getComputedStyle(e).overflowX === 'visible' && e.scrollWidth > e.clientWidth + 6)
          .map(e => (e.textContent || '').trim().slice(0, 40));
        return { hs: de.scrollWidth > de.clientWidth, over };
      });
      expect(r.hs, `${hash}: rolagem lateral`).toBe(false);
      expect(r.over, `${hash}: texto estourando`).toEqual([]);
    }
    expect(errors).toEqual([]);
  });
}

test('menu recolhido fica na frente do conteúdo (dicas visíveis)', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.addInitScript(() => { try { localStorage.setItem('k8s-side', '0'); } catch {} });
  await open(page, 'hardening-5');
  await expect(page.locator('#rail')).toBeVisible();
  expect(await page.locator('#rail').evaluate(e => +getComputedStyle(e).zIndex)).toBeGreaterThan(0);
});

// Revisão de layout 2 (relato de 28/11/2026, Mac): "Lição X de 27" passava por baixo do botão de idioma.
// Medido com a JetBrains Mono real (servida localmente pelo helper), não com a fonte de reserva.
const barHits = page => page.evaluate(() => {
  const kids = [...document.querySelector('.bar').children].filter(e => e.offsetParent && getComputedStyle(e).display !== 'none');
  const out = [], n = e => e.id || e.className;
  for (let i = 0; i < kids.length; i++) {
    const a = kids[i].getBoundingClientRect();
    if (a.right > innerWidth + 1) out.push('fora da tela: ' + n(kids[i]));
    if (!kids[i].matches('.search') && kids[i].scrollWidth > kids[i].clientWidth + 6) out.push('texto estourando: ' + n(kids[i]));
    for (let j = i + 1; j < kids.length; j++) {
      const c = kids[j].getBoundingClientRect();
      if (a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1) out.push(n(kids[i]) + ' × ' + n(kids[j]));
    }
  }
  return out;
});
{
  test('cabeçalho sem sobreposição em 14 larguras', async ({ page }) => {
    await open(page, 'porque-1');
    for (const w of [360, 420, 560, 600, 700, 760, 1024, 1240, 1286, 1366, 1470, 1512, 1600, 1728]) {
      await page.setViewportSize({ width: w, height: 800 });
      expect(await barHits(page), `largura ${w}`).toEqual([]);
    }
  });
}

test('diagrama encolhe em janelas baixas para a lição caber sem rolar', async ({ page }) => {
  await open(page, 'porque-1');
  for (const [w, h] of [[1286, 701], [1366, 768], [1440, 789], [1512, 860]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(150);
    const b = await page.locator('.stage').evaluate(e => e.getBoundingClientRect().bottom);
    expect(b, `${w}×${h}`).toBeLessThanOrEqual(h + 8);
  }
});

test('tela cheia mostra o texto do passo, navega, oculta com T e devolve o cartão ao sair', async ({ page }) => {
  const errors = await open(page, 'probes-3');
  await page.locator('#full').click();
  await expect.poll(() => page.evaluate(() => document.fullscreenElement?.id)).toBe('dia');
  const side = page.locator('#fsside');
  await expect(side.locator('.step h2')).toHaveText(/Probe/);
  await expect(side.locator('#next')).toBeVisible();
  await expect(page.locator('#full')).toBeVisible();                 // controles não ficam sob o painel
  await expect(side.locator('#term')).toHaveCount(1);
  const termShown = await page.locator('#term').evaluate(e => !e.hidden);
  if (termShown) await expect(side.locator('#term .thd')).toBeVisible();
  await side.locator('#next').click();
  await expect(page).toHaveURL(/#probes-4$/);
  await expect(side.locator('.step .sh')).toContainText('4 / 11');
  await page.keyboard.press('t');
  await expect(side.locator('.step')).toBeHidden();
  await expect(page.locator('#fsTog')).toHaveText('Show the text');
  await page.keyboard.press('t');
  await expect(side.locator('.step')).toBeVisible();
  await page.evaluate(() => document.exitFullscreen());
  await expect(page.locator('.panel > .step')).toHaveCount(1);
  await expect(page.locator('#fsside .step')).toHaveCount(0);
  await expect(page.locator('#fsside .card')).toHaveCount(0);
  expect(await page.locator('#term').evaluate(e => e.previousElementSibling?.classList.contains('stage'))).toBe(true);
  expect(errors).toEqual([]);
});
