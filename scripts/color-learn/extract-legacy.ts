import { LEGACY_PAGES, legacyActivity } from '../../src/app/creative/legacy';
await Bun.write('artifacts/color-learn/legacy-source.json',JSON.stringify(LEGACY_PAGES.map(p=>legacyActivity('legacy:'+p.id))));
