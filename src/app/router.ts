export type Route = { name: string; id: string; params: URLSearchParams };

/** `#/entry/th06-01?m=walk` 形式。静的配信でも直接リンクと再読込が404にならない。 */
export function parseHash(hash: string): Route {
  const [path = '', query = ''] = hash.replace(/^#\/?/, '').split('?');
  const [name = '', id = ''] = path.split('/');
  let decoded = id;
  try {
    decoded = decodeURIComponent(id);
  } catch {
    // 壊れたエスケープはそのまま使い、未登録IDとして扱う
  }
  return { name, id: decoded, params: new URLSearchParams(query) };
}

export function href(name: string, id = '', params: Record<string, string> = {}): string {
  const query = new URLSearchParams(params).toString().replace(/%3A/g, ':');
  return `#/${name}${id ? `/${encodeURIComponent(id)}` : ''}${query ? `?${query}` : ''}`;
}

/** 履歴を増やさず、画面も作り直さずにアドレスだけ更新する。空文字の項目は取り除く。 */
export function replaceParams(params: Record<string, string>): void {
  const route = parseHash(location.hash);
  const merged = Object.entries({ ...Object.fromEntries(route.params), ...params }).filter(([, v]) => v !== '');
  history.replaceState(null, '', href(route.name, route.id, Object.fromEntries(merged)));
}
