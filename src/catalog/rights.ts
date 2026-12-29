export type AssetRights = {
  assetId: string;
  provenance: string;
  creator: string;
  permissionEvidence: string;
  license: string;
  preview: boolean;
  export: boolean;
  sourceRedistribution: boolean;
  reviewDate: string;
  status: 'pending' | 'approved' | 'revoked';
};

export type RightsAction = 'preview' | 'export' | 'source';
export type RightsDenial = 'no_record' | 'not_approved' | 'preview_denied' | 'export_denied' | 'source_denied';

export class RightsError extends Error {
  readonly reason: RightsDenial;
  constructor(assetId: string, reason: RightsDenial) {
    super(`権利上の理由で実行できません (${assetId}: ${reason})`);
    this.name = 'RightsError';
    this.reason = reason;
  }
}

/** 権利台帳だけを根拠に可否を決める。記録がない素材は必ず拒否する。 */
export class RightsGate {
  private readonly records: Map<string, AssetRights>;

  constructor(records: readonly AssetRights[]) {
    this.records = new Map(records.map((r) => [r.assetId, r]));
  }

  record(assetId: string): AssetRights | undefined {
    return this.records.get(assetId);
  }

  denial(assetId: string, action: RightsAction): RightsDenial | null {
    const r = this.records.get(assetId);
    if (!r) return 'no_record';
    if (r.status !== 'approved') return 'not_approved';
    if (!r.preview) return 'preview_denied';
    if (action !== 'preview' && !r.export) return 'export_denied';
    if (action === 'source' && !r.sourceRedistribution) return 'source_denied';
    return null;
  }

  allows(assetId: string, action: RightsAction): boolean {
    return this.denial(assetId, action) === null;
  }

  authorize(assetId: string, action: RightsAction): AssetRights {
    const reason = this.denial(assetId, action);
    if (reason) throw new RightsError(assetId, reason);
    return this.records.get(assetId)!;
  }
}
