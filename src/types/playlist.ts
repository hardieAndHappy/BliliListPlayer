export type ItemStatus = 'playable' | 'pending' | 'invalid' | 'deleted';
export type PlaybackMode = 'ordered' | 'list-loop' | 'single-loop' | 'random';

export interface PlaylistItem {
  id: string;
  title: string;
  url: string;
  coverUrl?: string;
  author?: string;
  status: ItemStatus;
  position: number;
  lastPositionSeconds: number;
  playCount: number;
  lastPlayedAt: string | null;
}

export interface PlaybackContext {
  mode: PlaybackMode;
  currentItemId: string | null;
  currentPositionSeconds: number;
  randomSeed: number | null;
  randomRound: string[];
}

export interface PlaylistDocument {
  version: 1;
  updatedAt: string;
  activePlaylistId: string | null;
  /** 全局播放模式（跨列表共享，不随列表切换恢复默认）。旧文件无此字段时取 'list-loop'。 */
  playbackMode: PlaybackMode;
  playlists: LocalPlaylist[];
}

/** 删除记录（墓碑）：用户手动删除的视频快照。刷新/同源重新导入时按 id（不区分大小写）跳过；
 *  手动追加该视频或从「删除记录」面板移除后解除，之后再刷新可重新加回。 */
export interface DeletedItem {
  id: string;
  title: string;
  url: string;
  deletedAt: string;
}

export interface LocalPlaylist {
  id: string;
  name: string;
  sourceUrl: string;
  status: 'active' | 'archived';
  createdAt: string;
  updatedAt: string;
  items: PlaylistItem[];
  /** 旧 playlists.json 无此字段时 Rust serde default 取空数组。 */
  deletedItems: DeletedItem[];
  playback: PlaybackContext;
}

/** 解析适配器输出的项目 DTO（镜像 Rust ParsedItem）。 */
export interface ParsedItem {
  id: string;
  title: string;
  url: string;
  coverUrl?: string;
  author?: string;
  status: ItemStatus;
  durationSecs?: number;
}

/** 编辑历史事件（镜像 Rust EditEvent；eventId 由 Rust 服务端填充）。 */
export interface EditHistoryEvent {
  eventId?: string;
  timestamp: string;
  eventType: string;
  itemIds: string[];
  playlistId?: string;
  sourcePlaylistUrl?: string;
  snapshot?: PlaylistDocument;
}

/** 播放历史事件（镜像 Rust PlaybackEvent；eventId 由 Rust 服务端填充）。
 *  命名为 *HistoryEvent 以免与 playbackBridge.ts 的 PlaybackEvent 联合类型冲突。 */
export interface PlaybackHistoryEvent {
  eventId?: string;
  timestamp: string;
  eventType: string;
  itemId?: string;
  playlistId?: string;
  sourcePlaylistUrl?: string;
  positionSeconds: number;
  error?: string;
}
