/**
 * art/index.js
 * Tüm prosedürel 2.5D görselleri açılışta tek bir texture atlas'a (CanvasTexture)
 * paketler. LoadingScene'deki ilerleme çubuğu için adım adım (chunked) çalışır.
 */

import { CONFIG } from '../config.js';
import { AtlasPacker } from './palette-utils.js';
import { buildCharacterArt } from './characters.js';
import { buildItemAndFxArt } from './items.js';
import { buildEnvironmentArt, generateCoverTextures } from './environment.js';
import { buildUiArt } from './ui-art.js';

export { generateCoverTextures };

/**
 * Tek-atlas üretim görev listesini döndürür. Her adım kısa sürer ve
 * LoadingScene'in kapak görselini akıcı şekilde renklendirmesini sağlar.
 */
export function createArtBuildSteps(scene) {
  let packer = null;

  return [
    {
      label: 'atlas-init',
      run: () => {
        packer = new AtlasPacker(scene, CONFIG.atlasKey, 2048, 2560);
      }
    },
    {
      label: 'art-characters',
      run: () => buildCharacterArt(packer)
    },
    {
      label: 'art-items',
      run: () => buildItemAndFxArt(packer)
    },
    {
      label: 'art-environment',
      run: () => buildEnvironmentArt(packer)
    },
    {
      label: 'art-ui',
      run: () => buildUiArt(packer)
    },
    {
      label: 'atlas-upload',
      run: () => {
        if (packer) packer.finish();
      }
    }
  ];
}
