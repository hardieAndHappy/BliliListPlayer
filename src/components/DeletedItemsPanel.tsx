import type { LocalPlaylist } from '../types/playlist';

interface DeletedItemsPanelProps {
  playlist: LocalPlaylist;
  onRemove: (id: string) => void;
  onClearAll: () => void;
  onClose: () => void;
}

/** 删除记录（墓碑）管理面板：右键歌单「删除记录」打开的表格视图。
 *  移除记录（或清空全部）后，下次刷新/同源导入即可重新加回对应视频。
 *  复用导入预览的 modal 弹层样式与行布局。 */
export function DeletedItemsPanel({ playlist, onRemove, onClearAll, onClose }: DeletedItemsPanelProps) {
  const formatTime = (iso: string) => {
    const date = new Date(iso);
    return Number.isNaN(date.getTime()) ? iso : date.toLocaleString();
  };
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(event) => event.stopPropagation()}>
        <header className="modal-head">
          <strong>删除记录 —「{playlist.name}」（{playlist.deletedItems.length} 项）</strong>
          <button onClick={onClose}>✕</button>
        </header>
        <p className="deleted-hint">以下视频刷新/重新导入时会被跳过。移除记录后，下次刷新可重新加回。</p>
        {playlist.deletedItems.length === 0 ? (
          <div className="empty-state">暂无删除记录</div>
        ) : (
          <ul className="import-list">
            {playlist.deletedItems.map((item) => (
              <li key={item.id} className="deleted-row">
                <span className="import-title" title={item.url || item.id}>{item.title || item.id}</span>
                <span className="deleted-at">{formatTime(item.deletedAt)}</span>
                <button className="deleted-remove" onClick={() => onRemove(item.id)} aria-label={`移除删除记录 ${item.title || item.id}`} title="移除记录（之后刷新可重新加回）">移除</button>
              </li>
            ))}
          </ul>
        )}
        <footer className="modal-foot">
          <button
            className="danger"
            disabled={playlist.deletedItems.length === 0}
            onClick={onClearAll}
          >清空全部</button>
          <span className="flex-spacer" />
          <button onClick={onClose}>关闭</button>
        </footer>
      </div>
    </div>
  );
}
