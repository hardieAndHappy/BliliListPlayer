import type { ParsedItem, PlaylistItem } from '../types/playlist';

export interface MirrorResult {
  items: PlaylistItem[];
  added: number;
  removed: number;
}

/** 歌单「右键刷新」的镜像合并：结果完全镜像源列表（顺序 = 源顺序、position = 源索引），
 *  源里没有的本地条目移除；存活条目（按 id 不区分大小写匹配，与导入去重口径一致）保留
 *  本地播放数据 lastPositionSeconds/playCount/lastPlayedAt，标题/作者/封面/状态取线上最新值。 */
export function mirrorPlaylistItems(existingItems: PlaylistItem[], parsedItems: ParsedItem[]): MirrorResult {
  const existingIds = new Set(existingItems.map((item) => item.id.toLowerCase()));
  const parsedIds = new Set(parsedItems.map((item) => item.id.toLowerCase()));
  const existingById = new Map(existingItems.map((item) => [item.id.toLowerCase(), item]));
  const items = parsedItems.map((parsed, index) => {
    const local = existingById.get(parsed.id.toLowerCase());
    const online = {
      id: parsed.id,
      title: parsed.title,
      url: parsed.url,
      coverUrl: parsed.coverUrl,
      author: parsed.author,
      status: parsed.status,
    };
    if (!local) return { ...online, position: index, lastPositionSeconds: 0, playCount: 0, lastPlayedAt: null };
    // 存活条目：线上字段覆盖展示信息，本地播放进度/计数保留。
    return { ...local, ...online, position: index };
  });
  return {
    items,
    added: parsedItems.filter((item) => !existingIds.has(item.id.toLowerCase())).length,
    removed: existingItems.filter((item) => !parsedIds.has(item.id.toLowerCase())).length,
  };
}
