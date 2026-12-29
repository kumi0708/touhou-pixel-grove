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
import { th04_04 } from './gallery/th04-04.ts';
import { th05_03 } from './gallery/th05-03.ts';
import { th06_02 } from './gallery/th06-02.ts';
import { th06_04 } from './gallery/th06-04.ts';
import { th06_05 } from './gallery/th06-05.ts';
import { th06_06 } from './gallery/th06-06.ts';
import { th07_01 } from './gallery/th07-01.ts';
import { th07_02 } from './gallery/th07-02.ts';
import { th07_03 } from './gallery/th07-03.ts';
import { th07_04 } from './gallery/th07-04.ts';
import { th07_05 } from './gallery/th07-05.ts';
import { th07_06 } from './gallery/th07-06.ts';
import { th07_08 } from './gallery/th07-08.ts';
import { th07_09 } from './gallery/th07-09.ts';
import { th07_10 } from './gallery/th07-10.ts';
import { th08_01 } from './gallery/th08-01.ts';
import { th08_02 } from './gallery/th08-02.ts';
import { th08_03 } from './gallery/th08-03.ts';
import { th08_04 } from './gallery/th08-04.ts';
import { th08_05 } from './gallery/th08-05.ts';
import { th08_06 } from './gallery/th08-06.ts';
import { th08_07 } from './gallery/th08-07.ts';
import { th08_08 } from './gallery/th08-08.ts';
import { th075_01 } from './gallery/th075-01.ts';
import { th09_01 } from './gallery/th09-01.ts';
import { th09_02 } from './gallery/th09-02.ts';
import { th09_03 } from './gallery/th09-03.ts';
import { th10_01 } from './gallery/th10-01.ts';
import { th10_02 } from './gallery/th10-02.ts';
import { th10_03 } from './gallery/th10-03.ts';
import { th10_04 } from './gallery/th10-04.ts';
import { th10_05 } from './gallery/th10-05.ts';
import { th10_06 } from './gallery/th10-06.ts';
import { th10_07 } from './gallery/th10-07.ts';
import { th10_08 } from './gallery/th10-08.ts';
import { th105_01 } from './gallery/th105-01.ts';
import { th105_02 } from './gallery/th105-02.ts';
import { th11_01 } from './gallery/th11-01.ts';
import { th11_02 } from './gallery/th11-02.ts';
import { th11_03 } from './gallery/th11-03.ts';
import { th11_04 } from './gallery/th11-04.ts';
import { th11_05 } from './gallery/th11-05.ts';
import { th11_06 } from './gallery/th11-06.ts';
import { th11_07 } from './gallery/th11-07.ts';
import { th11_08 } from './gallery/th11-08.ts';
import { th12_01 } from './gallery/th12-01.ts';
import { th12_02 } from './gallery/th12-02.ts';
import { th12_03 } from './gallery/th12-03.ts';
import { th12_05 } from './gallery/th12-05.ts';
import { th12_06 } from './gallery/th12-06.ts';
import { th12_07 } from './gallery/th12-07.ts';
import { th12_08 } from './gallery/th12-08.ts';
import { th125_01 } from './gallery/th125-01.ts';
import { th13_01 } from './gallery/th13-01.ts';
import { th13_02 } from './gallery/th13-02.ts';
import { th13_03 } from './gallery/th13-03.ts';
import { th13_04 } from './gallery/th13-04.ts';
import { th13_05 } from './gallery/th13-05.ts';
import { th13_06 } from './gallery/th13-06.ts';
import { th13_07 } from './gallery/th13-07.ts';
import { th135_01 } from './gallery/th135-01.ts';
import { th14_01 } from './gallery/th14-01.ts';
import { th14_02 } from './gallery/th14-02.ts';
import { th14_03 } from './gallery/th14-03.ts';
import { th14_04 } from './gallery/th14-04.ts';
import { th14_05 } from './gallery/th14-05.ts';
import { th14_06 } from './gallery/th14-06.ts';
import { th14_07 } from './gallery/th14-07.ts';
import { th14_08 } from './gallery/th14-08.ts';
import { th145_01 } from './gallery/th145-01.ts';
import { th15_01 } from './gallery/th15-01.ts';
import { th15_02 } from './gallery/th15-02.ts';
import { th15_03 } from './gallery/th15-03.ts';
import { th15_04 } from './gallery/th15-04.ts';
import { th15_05 } from './gallery/th15-05.ts';
import { th15_06 } from './gallery/th15-06.ts';
import { th15_07 } from './gallery/th15-07.ts';
import { th16_01 } from './gallery/th16-01.ts';
import { th16_02 } from './gallery/th16-02.ts';
import { th16_03 } from './gallery/th16-03.ts';
import { th16_04 } from './gallery/th16-04.ts';
import { th16_05 } from './gallery/th16-05.ts';
import { th16_06 } from './gallery/th16-06.ts';
import { th16_07 } from './gallery/th16-07.ts';
import { th155_01 } from './gallery/th155-01.ts';
import { th155_02 } from './gallery/th155-02.ts';
import { th17_01 } from './gallery/th17-01.ts';
import { th17_02 } from './gallery/th17-02.ts';
import { th17_03 } from './gallery/th17-03.ts';
import { th17_04 } from './gallery/th17-04.ts';
import { th17_05 } from './gallery/th17-05.ts';
import { th17_06 } from './gallery/th17-06.ts';
import { th17_07 } from './gallery/th17-07.ts';
import { th175_01 } from './gallery/th175-01.ts';
import { th18_01 } from './gallery/th18-01.ts';
import { th18_02 } from './gallery/th18-02.ts';
import { th18_03 } from './gallery/th18-03.ts';
import { th18_04 } from './gallery/th18-04.ts';
import { th18_05 } from './gallery/th18-05.ts';
import { th18_06 } from './gallery/th18-06.ts';
import { th18_07 } from './gallery/th18-07.ts';
import { th18_08 } from './gallery/th18-08.ts';
import { kourindou_01 } from './gallery/kourindou-01.ts';
import { sangetsusei_01 } from './gallery/sangetsusei-01.ts';
import { sangetsusei_02 } from './gallery/sangetsusei-02.ts';
import { sangetsusei_03 } from './gallery/sangetsusei-03.ts';
import { bunkachou_book_01 } from './gallery/bunkachou-book-01.ts';
import { gumon_01 } from './gallery/gumon-01.ts';
import { bougetsushou_01 } from './gallery/bougetsushou-01.ts';
import { bougetsushou_02 } from './gallery/bougetsushou-02.ts';
import { bougetsushou_03 } from './gallery/bougetsushou-03.ts';
import { ibarakasen_01 } from './gallery/ibarakasen-01.ts';
import { suzunaan_01 } from './gallery/suzunaan-01.ts';
import { suichouka_01 } from './gallery/suichouka-01.ts';
import { hifuu_01 } from './gallery/hifuu-01.ts';
import { hifuu_02 } from './gallery/hifuu-02.ts';
import { ext_005 } from './gallery/ext-005.ts';
import { th01_02 } from './drawn/th01-02.ts';
import { th01_03 } from './drawn/th01-03.ts';
import { th01_04 } from './drawn/th01-04.ts';
import { th01_05 } from './drawn/th01-05.ts';
import { th01_06 } from './drawn/th01-06.ts';
import { th01_07 } from './drawn/th01-07.ts';
import { th01_08 } from './drawn/th01-08.ts';
import { th02_01 } from './drawn/th02-01.ts';
import { th02_02 } from './drawn/th02-02.ts';
import { th02_03 } from './drawn/th02-03.ts';
import { th03_01 } from './drawn/th03-01.ts';
import { th03_02 } from './drawn/th03-02.ts';
import { th03_03 } from './drawn/th03-03.ts';
import { th03_04 } from './drawn/th03-04.ts';
import { th03_05 } from './drawn/th03-05.ts';
import { th03_06 } from './drawn/th03-06.ts';
import { th03_07 } from './drawn/th03-07.ts';
import { th03_08 } from './drawn/th03-08.ts';
import { th04_01 } from './drawn/th04-01.ts';
import { th04_02 } from './drawn/th04-02.ts';
import { th04_03 } from './drawn/th04-03.ts';
import { th04_05 } from './drawn/th04-05.ts';
import { th04_06 } from './drawn/th04-06.ts';
import { th05_01 } from './drawn/th05-01.ts';
import { th05_02 } from './drawn/th05-02.ts';
import { th05_04 } from './drawn/th05-04.ts';
import { th05_05 } from './drawn/th05-05.ts';
import { th05_06 } from './drawn/th05-06.ts';
import { th05_07 } from './drawn/th05-07.ts';
import { th12_04 } from './drawn/th12-04.ts';
import { th123_01 } from './drawn/th123-01.ts';
import { th19_01 } from './drawn/th19-01.ts';
import { th19_02 } from './drawn/th19-02.ts';
import { th19_03 } from './drawn/th19-03.ts';
import { th19_04 } from './drawn/th19-04.ts';
import { th19_05 } from './drawn/th19-05.ts';
import { th20_01 } from './drawn/th20-01.ts';
import { th20_02 } from './drawn/th20-02.ts';
import { th20_03 } from './drawn/th20-03.ts';
import { th20_04 } from './drawn/th20-04.ts';
import { th20_05 } from './drawn/th20-05.ts';
import { th20_06 } from './drawn/th20-06.ts';
import { chireikiden_01 } from './drawn/chireikiden-01.ts';
import { suzunaan_02 } from './drawn/suzunaan-02.ts';
import { ext_001 } from './drawn/ext-001.ts';
import { ext_002 } from './drawn/ext-002.ts';
import { ext_008 } from './drawn/ext-008.ts';
import { ext_009 } from './drawn/ext-009.ts';
import { ext_010 } from './drawn/ext-010.ts';
import { ext_011 } from './drawn/ext-011.ts';
import { ext_033 } from './drawn/ext-033.ts';
import { th123_02 } from './drawn/th123-02.ts';
import { kourindou_02 } from './drawn/kourindou-02.ts';
import { sangetsusei_04 } from './drawn/sangetsusei-04.ts';
import { ibarakasen_02 } from './drawn/ibarakasen-02.ts';
import { ibarakasen_03 } from './drawn/ibarakasen-03.ts';
import { suzunaan_03 } from './drawn/suzunaan-03.ts';
import { suzunaan_04 } from './drawn/suzunaan-04.ts';
import { ext_015 } from './drawn/ext-015.ts';
import { ext_017 } from './drawn/ext-017.ts';
import { ext_018 } from './drawn/ext-018.ts';
import { ext_019 } from './drawn/ext-019.ts';
import { ext_021 } from './drawn/ext-021.ts';
import { ext_023 } from './drawn/ext-023.ts';
import { ext_024 } from './drawn/ext-024.ts';
import { ext_025 } from './drawn/ext-025.ts';
import { ext_026 } from './drawn/ext-026.ts';
import { ext_031 } from './drawn/ext-031.ts';
import { ext_032 } from './drawn/ext-032.ts';
import { ext_034 } from './drawn/ext-034.ts';
import { ext_035 } from './drawn/ext-035.ts';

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
  th04_04,
  th05_03,
  th06_02,
  th06_04,
  th06_05,
  th06_06,
  th07_01,
  th07_02,
  th07_03,
  th07_04,
  th07_05,
  th07_06,
  th07_08,
  th07_09,
  th07_10,
  th08_01,
  th08_02,
  th08_03,
  th08_04,
  th08_05,
  th08_06,
  th08_07,
  th08_08,
  th075_01,
  th09_01,
  th09_02,
  th09_03,
  th10_01,
  th10_02,
  th10_03,
  th10_04,
  th10_05,
  th10_06,
  th10_07,
  th10_08,
  th105_01,
  th105_02,
  th11_01,
  th11_02,
  th11_03,
  th11_04,
  th11_05,
  th11_06,
  th11_07,
  th11_08,
  th12_01,
  th12_02,
  th12_03,
  th12_05,
  th12_06,
  th12_07,
  th12_08,
  th125_01,
  th13_01,
  th13_02,
  th13_03,
  th13_04,
  th13_05,
  th13_06,
  th13_07,
  th135_01,
  th14_01,
  th14_02,
  th14_03,
  th14_04,
  th14_05,
  th14_06,
  th14_07,
  th14_08,
  th145_01,
  th15_01,
  th15_02,
  th15_03,
  th15_04,
  th15_05,
  th15_06,
  th15_07,
  th16_01,
  th16_02,
  th16_03,
  th16_04,
  th16_05,
  th16_06,
  th16_07,
  th155_01,
  th155_02,
  th17_01,
  th17_02,
  th17_03,
  th17_04,
  th17_05,
  th17_06,
  th17_07,
  th175_01,
  th18_01,
  th18_02,
  th18_03,
  th18_04,
  th18_05,
  th18_06,
  th18_07,
  th18_08,
  kourindou_01,
  sangetsusei_01,
  sangetsusei_02,
  sangetsusei_03,
  bunkachou_book_01,
  gumon_01,
  bougetsushou_01,
  bougetsushou_02,
  bougetsushou_03,
  ibarakasen_01,
  suzunaan_01,
  suichouka_01,
  hifuu_01,
  hifuu_02,
  ext_005,
  th01_02,
  th01_03,
  th01_04,
  th01_05,
  th01_06,
  th01_07,
  th01_08,
  th02_01,
  th02_02,
  th02_03,
  th03_01,
  th03_02,
  th03_03,
  th03_04,
  th03_05,
  th03_06,
  th03_07,
  th03_08,
  th04_01,
  th04_02,
  th04_03,
  th04_05,
  th04_06,
  th05_01,
  th05_02,
  th05_04,
  th05_05,
  th05_06,
  th05_07,
  th12_04,
  th123_01,
  th19_01,
  th19_02,
  th19_03,
  th19_04,
  th19_05,
  th20_01,
  th20_02,
  th20_03,
  th20_04,
  th20_05,
  th20_06,
  chireikiden_01,
  suzunaan_02,
  ext_001,
  ext_002,
  ext_008,
  ext_009,
  ext_010,
  ext_011,
  ext_033,
  th123_02,
  kourindou_02,
  sangetsusei_04,
  ibarakasen_02,
  ibarakasen_03,
  suzunaan_03,
  suzunaan_04,
  ext_015,
  ext_017,
  ext_018,
  ext_019,
  ext_021,
  ext_023,
  ext_024,
  ext_025,
  ext_026,
  ext_031,
  ext_032,
  ext_034,
  ext_035,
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
  },
  {
    "assetId": "owner-th04-04",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th05-03",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th06-02",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th06-04",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th06-05",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th06-06",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th07-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th07-02",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th07-03",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th07-04",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th07-05",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th07-06",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th07-08",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th07-09",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th07-10",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th08-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th08-02",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th08-03",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th08-04",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th08-05",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th08-06",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th08-07",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th08-08",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th075-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th09-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th09-02",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th09-03",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th10-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th10-02",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th10-03",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th10-04",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th10-05",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th10-06",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th10-07",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th10-08",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th105-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th105-02",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th11-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th11-02",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th11-03",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th11-04",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th11-05",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th11-06",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th11-07",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th11-08",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th12-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th12-02",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th12-03",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th12-05",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th12-06",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th12-07",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th12-08",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th125-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th13-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th13-02",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th13-03",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th13-04",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th13-05",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th13-06",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th13-07",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th135-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th14-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th14-02",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th14-03",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th14-04",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th14-05",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th14-06",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th14-07",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th14-08",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th145-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th15-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th15-02",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th15-03",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th15-04",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th15-05",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th15-06",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th15-07",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th16-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th16-02",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th16-03",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th16-04",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th16-05",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th16-06",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th16-07",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th155-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th155-02",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th17-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th17-02",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th17-03",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th17-04",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th17-05",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th17-06",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th17-07",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th175-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th18-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th18-02",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th18-03",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th18-04",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th18-05",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th18-06",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th18-07",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-th18-08",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-kourindou-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-sangetsusei-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-sangetsusei-02",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-sangetsusei-03",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-bunkachou-book-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-gumon-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-bougetsushou-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-bougetsushou-02",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-bougetsushou-03",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-ibarakasen-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-suzunaan-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-suichouka-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-hifuu-01",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-hifuu-02",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "owner-ext-005",
    "provenance": "東方Projectの二次創作。プロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに3px角の立体の粒へ加工した。",
    "creator": "プロジェクト所有者の自作（加工: Claude Code）",
    "permissionEvidence": "docs/ASSET_LICENSES.md#owner-art",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": false,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th01-02",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th01-03",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th01-04",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th01-05",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th01-06",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th01-07",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th01-08",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th02-01",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th02-02",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th02-03",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th03-01",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th03-02",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th03-03",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th03-04",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th03-05",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th03-06",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th03-07",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th03-08",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th04-01",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th04-02",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th04-03",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th04-05",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th04-06",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th05-01",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th05-02",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th05-04",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th05-05",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th05-06",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th05-07",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th12-04",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th123-01",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th19-01",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th19-02",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th19-03",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th19-04",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th19-05",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th20-01",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th20-02",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th20-03",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th20-04",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th20-05",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th20-06",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-chireikiden-01",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-suzunaan-02",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-ext-001",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-ext-002",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-ext-008",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-ext-009",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-ext-010",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-ext-011",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-ext-033",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-th123-02",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-kourindou-02",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-sangetsusei-04",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-ibarakasen-02",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-ibarakasen-03",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-suzunaan-03",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-suzunaan-04",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-ext-015",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-ext-017",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-ext-018",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-ext-019",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-ext-021",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-ext-023",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-ext-024",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-ext-025",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-ext-026",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-ext-031",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-ext-032",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-ext-034",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  },
  {
    "assetId": "fandot-ext-035",
    "provenance": "東方Projectの二次創作。文章で書かれた外見の説明をもとに、24×24ドットで新しく描いた。原作や他者の画像、所有者の原画は取り込まず、なぞっていない。",
    "creator": "touhou-pixel-grove project (code-generated with Claude Code)",
    "permissionEvidence": "docs/ASSET_LICENSES.md#drawn-dots",
    "license": "東方Project二次創作（CC0対象外）",
    "preview": true,
    "export": true,
    "sourceRedistribution": false,
    "reviewDate": "2026-12-29",
    "status": "approved"
  }
];
