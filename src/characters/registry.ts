// tools/build-registry.mjs が権利台帳から生成。直接編集しない。
import type { AssetRights } from '../catalog/rights.ts';
import type { CharacterPack } from '../engine/pack.ts';
import { reimu } from './touhou/reimu.ts';
import { marisa } from './touhou/marisa.ts';
import { rumia } from './touhou/rumia.ts';
import { cirno } from './touhou/cirno.ts';
import { sakuya } from './touhou/sakuya.ts';
import { remilia } from './touhou/remilia.ts';
import { flandre } from './touhou/flandre.ts';
import { youmu } from './touhou/youmu.ts';
import { tomori } from './tomori.ts';
import { haruka } from './haruka.ts';
import { kaname } from './kaname.ts';
import { kokemaru } from './kokemaru.ts';
import { watage } from './watage.ts';

export const PACKS: readonly CharacterPack[] = [
  reimu,
  marisa,
  rumia,
  cirno,
  sakuya,
  remilia,
  flandre,
  youmu,
  tomori,
  haruka,
  kaname,
  kokemaru,
  watage,
];

/** 配信する素材の権利レコードだけを写す。審査中・取り消しの記録は配信物に出さない。 */
export const RIGHTS: readonly AssetRights[] = [
  {
    "assetId": "fanart-reimu",
    "provenance": "東方Projectの二次創作。原作や他者の画像を取り込まず、なぞらず、このリポジトリのために新しくデザインしてコードで描いた。立体ドットの作りはドットフィギュア「Pixtone」を参考にし、粒の並びや造形は写していない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#touhou-fan-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fanart-marisa",
    "provenance": "東方Projectの二次創作。原作や他者の画像を取り込まず、なぞらず、このリポジトリのために新しくデザインしてコードで描いた。立体ドットの作りはドットフィギュア「Pixtone」を参考にし、粒の並びや造形は写していない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#touhou-fan-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fanart-rumia",
    "provenance": "東方Projectの二次創作。原作や他者の画像を取り込まず、なぞらず、このリポジトリのために新しくデザインしてコードで描いた。立体ドットの作りはドットフィギュア「Pixtone」を参考にし、粒の並びや造形は写していない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#touhou-fan-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fanart-cirno",
    "provenance": "東方Projectの二次創作。原作や他者の画像を取り込まず、なぞらず、このリポジトリのために新しくデザインしてコードで描いた。立体ドットの作りはドットフィギュア「Pixtone」を参考にし、粒の並びや造形は写していない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#touhou-fan-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fanart-sakuya",
    "provenance": "東方Projectの二次創作。原作や他者の画像を取り込まず、なぞらず、このリポジトリのために新しくデザインしてコードで描いた。立体ドットの作りはドットフィギュア「Pixtone」を参考にし、粒の並びや造形は写していない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#touhou-fan-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fanart-remilia",
    "provenance": "東方Projectの二次創作。原作や他者の画像を取り込まず、なぞらず、このリポジトリのために新しくデザインしてコードで描いた。立体ドットの作りはドットフィギュア「Pixtone」を参考にし、粒の並びや造形は写していない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#touhou-fan-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fanart-flandre",
    "provenance": "東方Projectの二次創作。原作や他者の画像を取り込まず、なぞらず、このリポジトリのために新しくデザインしてコードで描いた。立体ドットの作りはドットフィギュア「Pixtone」を参考にし、粒の並びや造形は写していない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#touhou-fan-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fanart-youmu",
    "provenance": "東方Projectの二次創作。原作や他者の画像を取り込まず、なぞらず、このリポジトリのために新しくデザインしてコードで描いた。立体ドットの作りはドットフィギュア「Pixtone」を参考にし、粒の並びや造形は写していない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#touhou-fan-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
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
