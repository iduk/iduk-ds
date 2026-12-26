#!/usr/bin/env node
/**
 * ds-theme [--config ds.config.json] [--primary #HEX] [--neutral auto|<hue>,<chroma>]
 *          [--radius none|sm|md|lg|full] [--font "<font-family>"]
 *          [--palette lime=#D7FF3A,pink=#FFB2F7] [--brand-dark #243837] [--out theme.css]
 * 설정 파일과 인자를 함께 주면 인자가 이긴다. --out 이 없으면 표준 출력으로 낸다.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { contrastRatio } from './color.js';
import { parseConfig } from './config.js';
import { generate } from './emit.js';
import { checkPalette } from './palette.js';

const { values } = parseArgs({
  options: {
    config: { type: 'string' },
    primary: { type: 'string' },
    neutral: { type: 'string' },
    radius: { type: 'string' },
    font: { type: 'string' },
    palette: { type: 'string' },
    'brand-dark': { type: 'string' },
    out: { type: 'string', short: 'o' },
  },
});

try {
  const fromFile = values.config ? JSON.parse(readFileSync(values.config, 'utf8')) : {};
  const raw: Record<string, unknown> = { ...fromFile };
  if (values.primary) raw.primary = values.primary;
  if (values.radius) raw.radius = values.radius;
  if (values.font) raw.font = values.font;
  if (values['brand-dark']) raw.brandDark = values['brand-dark'];
  if (values.palette) {
    raw.palette = Object.fromEntries(values.palette.split(',').map((pair) => pair.split('=').map((v) => v.trim())));
  }
  if (values.neutral) {
    if (values.neutral === 'auto') raw.neutral = 'auto';
    else {
      const [hue, chroma] = values.neutral.split(',').map(Number);
      raw.neutral = { hue, chroma };
    }
  }
  const config = parseConfig(raw);
  const { css, anchor, fontProfile } = generate(config);
  if (values.out) {
    writeFileSync(values.out, css);
    process.stderr.write(`theme.css 를 만들었습니다: ${values.out}\n`);
  } else process.stdout.write(css);
  if (!fontProfile) {
    process.stderr.write('알림: 이 글꼴의 굵기 프로필이 없어 기본 굵기(제목 600 · 라벨 500 · 본문 400)를 썼습니다. 글꼴의 굵기 구성을 확인하세요.\n');
  }
  if (anchor <= 200) {
    process.stderr.write(
      `알림: primary 입력색이 ${anchor} 단계에 놓인 밝은 색입니다. 주요 버튼 면 · 진행 막대 · 그래프는 입력색 그대로, 브랜드 글자는 ${config.brandDark ? 'brandDark' : '700 단계'}를 씁니다. 흰 바탕에 입력색으로 글자를 쓰지 마세요. 브랜드 테두리 버튼은 쓰지 마세요(회색 테두리 버튼을 씁니다).\n`,
    );
  }
  if (config.palette) {
    for (const w of checkPalette(config.primary, config.palette, config.brandDark)) process.stderr.write(`알림(보조색 규칙): ${w}\n`);
  }
  if (config.brandDark && contrastRatio(config.brandDark, '#ffffff') < 4.5) {
    process.stderr.write(`알림: brandDark ${config.brandDark} 는 흰 바탕과 대비가 4.5:1 에 못 미칩니다. 본문 글자로 쓰려면 더 진한 색이어야 합니다.\n`);
  }
} catch (e) {
  process.stderr.write(`${(e as Error).message}\n`);
  process.exit(2);
}
