/* eslint-disable no-console */
import path from 'path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import fetch from 'cross-fetch';
// eslint-disable-next-line import/no-relative-packages
import myDestRewriter from '../../packages/mui-icons-material/renameFilters/material-design-icons.mts';

import { LEGACY_OUTLINE_ICONS } from './legacyOutlineIcons.mts';

interface MaterialIcon {
  name: string;
  tags: string[];
}

// The search-icons demo owns the synonyms list since the demos migration.
const SYNONYMS_FILE = path.join(
  import.meta.dirname,
  '../data/material/components/material-icons/demos/search-icons/synonyms.ts',
);

// A default import would return `{ default: synonyms }`, because tsx treats this `.ts` file as CommonJS.
const require = createRequire(import.meta.url);
const synonymsModule: {
  default: Record<string, string>;
} = require('../data/material/components/material-icons/demos/search-icons/synonyms');

const currentSynonyms = synonymsModule.default;

const ICONS_DIR = path.join(import.meta.dirname, '../../packages/mui-icons-material/lib');

function not(a: string[], b: string) {
  return a.filter((value) => !b.includes(value));
}

function union(a: string[], b: string[]) {
  return [...new Set([...a, ...b])];
}

async function run() {
  try {
    const response = await fetch('https://fonts.google.com/metadata/icons');
    const text = await response.text();
    const data: { icons: MaterialIcon[] } = JSON.parse(text.replace(")]}'", ''));

    const materialIcons = data.icons.reduce<Record<string, string[]>>((acc, icon) => {
      icon.tags = not(icon.tags, icon.name.replace('_', '')) // remove the icon name strings from the tags
        .filter((t) => {
          // remove invalid tags
          if (
            t.includes('Remove') ||
            t.includes('Duplicate') ||
            t.includes('Same as') ||
            t.includes('remove others')
          ) {
            console.log(`Skipping invalid tag (${t}) in ${icon.name}`);

            return false;
          }

          return true;
        })
        .map((t) => t.replace(/'/g, ''));

      // Fix names that can't be exported as ES modules.
      icon.name = myDestRewriter({ base: icon.name });

      acc[icon.name] = icon.tags;

      return acc;
    }, {});

    // List the files because importing the icons would load `@mui/material` sources,
    // whose JSX in `.js` files tsx can't compile.
    const iconNames = fs
      .readdirSync(ICONS_DIR)
      .filter((file) => file.endsWith('.mjs') && file !== 'index.mjs')
      .map((file) => path.basename(file, '.mjs'));
    const npmPackageIcons = iconNames.reduce<Record<string, boolean>>((acc, icon) => {
      const name = icon.replace(/(Outlined|TwoTone|Rounded|Sharp)$/, '');
      acc[name] = true;

      return acc;
    }, {});

    const iconList = union(Object.keys(materialIcons), Object.keys(currentSynonyms))
      .filter((icon) => {
        // The icon is not in @mui/material so no point in having synonyms.
        // Also exclude legacy *Outline duplicates removed in v9.
        return npmPackageIcons[icon] && !LEGACY_OUTLINE_ICONS.includes(icon);
      })
      .sort((a, b) => -b.localeCompare(a));

    let newSynonyms = 'const synonyms = {\n';
    iconList.forEach((icon) => {
      const synonymsIconStrings = currentSynonyms[icon] ? currentSynonyms[icon].split(' ') : [];

      // Some MD tags have multiple words in a string, so we separate those out to dedupe them
      const materialIconStrings = materialIcons[icon]
        ? materialIcons[icon].flatMap((tag) => tag.split(' '))
        : [];

      const allStrings = union(synonymsIconStrings, materialIconStrings);
      const mergedStrings = allStrings
        // remove strings that are substrings of others
        .filter((tag) => !allStrings.some((one) => one.includes(tag) && one !== tag))
        .sort()
        .join(' ');

      if (mergedStrings !== '') {
        newSynonyms += `  ${icon}: '${mergedStrings}',\n`;
      }
    });
    newSynonyms += '};\n\nexport default synonyms;\n';

    fs.writeFileSync(SYNONYMS_FILE, newSynonyms);

    console.log('Stats:');
    console.log(`${iconList.length} synonyms icons in the generated file`);
    console.log(`${Object.keys(npmPackageIcons).length} icons in @mui/material`);
    console.log(`${Object.keys(materialIcons).length} icons in Material Design`);
  } catch (err) {
    console.log('err', err);
    throw err;
  }
}

run();
