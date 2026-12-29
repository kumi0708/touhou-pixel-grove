// tools/build-registry.mjs が権利台帳から生成。直接編集しない。
import type { AssetRights } from '../catalog/rights.ts';
import type { CharacterPack } from '../engine/pack.ts';
import { tomori } from './tomori.ts';
import { haruka } from './haruka.ts';
import { kaname } from './kaname.ts';
import { kokemaru } from './kokemaru.ts';
import { watage } from './watage.ts';

export const PACKS: readonly CharacterPack[] = [
  tomori,
  haruka,
  kaname,
  kokemaru,
  watage,
];

/** 配信する素材の権利レコードだけを写す。審査中・取り消しの記録は配信物に出さない。 */
export const RIGHTS: readonly AssetRights[] = [
  {
    "assetId": "original-tomori",
    "provenance": "このリポジトリのために新規に設計したオリジナルキャラクター。既存作品の画像・素材は参照していない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#original-demo-characters",
    "license": "CC0-1.0",
    "preview": true,
    "export": true,
    "sourceRedistribution": true,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "original-haruka",
    "provenance": "このリポジトリのために新規に設計したオリジナルキャラクター。既存作品の画像・素材は参照していない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#original-demo-characters",
    "license": "CC0-1.0",
    "preview": true,
    "export": true,
    "sourceRedistribution": true,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "original-kaname",
    "provenance": "このリポジトリのために新規に設計したオリジナルキャラクター。既存作品の画像・素材は参照していない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#original-demo-characters",
    "license": "CC0-1.0",
    "preview": true,
    "export": true,
    "sourceRedistribution": true,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "original-kokemaru",
    "provenance": "このリポジトリのために新規に設計したオリジナルキャラクター。既存作品の画像・素材は参照していない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#original-demo-characters",
    "license": "CC0-1.0",
    "preview": true,
    "export": true,
    "sourceRedistribution": true,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "original-watage",
    "provenance": "このリポジトリのために新規に設計したオリジナルキャラクター。既存作品の画像・素材は参照していない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#original-demo-characters",
    "license": "CC0-1.0",
    "preview": true,
    "export": true,
    "sourceRedistribution": true,
    "reviewDate": "2026-12-29",
    "status": "approved"
  }
];
