import type { ParsedItem, PlaylistItem } from '../types/playlist';

export interface MirrorResult {
  items: PlaylistItem[];
  added: number;
  removed: number;
  /** 命中删除记录（墓碑）被跳过的源条目数。 */
  skipped: number;
}

/** 歌单「右键刷新」的镜像合并：结果完全镜像源列表（顺序 = 源顺序、position = 源索引），
 *  源里没有的本地条目移除；存活条目（按 id 不区分大小写匹配，与导入去重口径一致）保留
 *  本地播放数据 lastPositionSeconds/playCount/lastPlayedAt，标题/作者/封面/状态取线上最新值。
 *  删除记录（deletedIds）里的源条目跳过不加（用户删过的视频刷新时不再回来）。 */
export function mirrorPlaylistItems(existingItems: PlaylistItem[], parsedItems: ParsedItem[], deletedIds: string[] = []): MirrorResult {
  const existingIds = new Set(existingItems.map((item) => item.id.toLowerCase()));
  const deletedSet = new Set(deletedIds.map((id) => id.toLowerCase()));
  const kept = parsedItems.filter((item) => !deletedSet.has(item.id.toLowerCase()));
  const skipped = parsedItems.length - kept.length;
  const parsedIds = new Set(kept.map((item) => item.id.toLowerCase()));
  const existingById = new Map(existingItems.map((item) => [item.id.toLowerCase(), item]));
  const items = kept.map((parsed, index) => {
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
    added: kept.filter((item) => !existingIds.has(item.id.toLowerCase())).length,
    removed: existingItems.filter((item) => !parsedIds.has(item.id.toLowerCase())).length,
    skipped,
  };
}
