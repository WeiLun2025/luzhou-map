import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';

const SITE = 'https://luzhou-map.vercel.app/';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const og = property => html.match(new RegExp(`<meta property="og:${property}" content="([^"]+)"`))?.[1];

// 執行 <head> 裡的導向程式，回傳會被帶去的網址
function redirectFrom(url) {
  const { hostname, search, hash } = new URL(url);
  let target = null;
  const script = html.match(/<script id="canonical-redirect">([\s\S]*?)<\/script>/)[1];
  vm.runInNewContext(script, { location: { hostname, search, hash, replace: to => { target = to; } } });
  return target;
}

test('GitHub Pages 導向正式網址，並保留參數', () => {
  assert.equal(redirectFrom('https://weilun2025.github.io/luzhou-map/'), SITE);
  assert.equal(redirectFrom('https://weilun2025.github.io/luzhou-map/?a=1#b'), `${SITE}?a=1#b`);
});

test('正式網址與本機不會導向', () => {
  assert.equal(redirectFrom(SITE), null);
  assert.equal(redirectFrom('http://localhost:8000/'), null);
});

test('分享標籤使用正式網址，且預覽圖存在', () => {
  assert.ok(html.includes(`<link rel="canonical" href="${SITE}">`));
  assert.equal(og('url'), SITE);
  assert.ok(og('image').startsWith(SITE));
  assert.ok(existsSync(new URL(`../${og('image').slice(SITE.length)}`, import.meta.url)));
});
