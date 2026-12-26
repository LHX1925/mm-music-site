import { defineStore } from 'pinia';
import { computed, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import {
  playlistAddTracks,
  playlistCloudId,
  playlistCreate,
  playlistDelete,
  playlistDelTracks,
  userCloud,
  userFollowSingers,
  userHistory,
  userListen,
  userPlaylists as fetchUserPlaylists,
} from '@/api';
import { useAppStore } from './app';
import { useUserStore } from './user';

const KEY = (p) => `kg-library-${p}`;

function load(p) {
  try {
    return JSON.parse(localStorage.getItem(KEY(p)) || '{}');
  } catch {
    return {};
  }
}

/**
 * 本地资料库：喜欢、最近播放、试听列表、下载、云盘、用户歌单
 */
export const useLibraryStore = defineStore('library', () => {
  const app = useAppStore();
  const user = useUserStore();

  const state = ref({
    std: normalizeState(load('std')),
    lite: normalizeState(load('lite')),
  });

  /**
   * 修复旧版本存下来的脏歌曲记录：
   * - 某些历史接口没有歌手信息，导致 singer 为空串
   * - 少数记录只有 hash，歌名/歌手/封面全丢
   * 这里能补的补全（从 raw 或「歌手 - 歌名」拆分），补不了的直接丢弃，
   * 避免「最近播放」以及首页兜底推荐里出现空白卡片。
   */
  function repairSongs(list = []) {
    const out = [];
    const seen = new Set();
    for (const src of list || []) {
      if (!src || typeof src !== 'object' || !src.hash) continue;
      const raw = src.raw || {};
      let name = src.name || raw.songname || raw.name || raw.SongName || raw.filename || '';
      let singer = src.singer || raw.author_name || raw.singername || raw.SingerName || '';
      if (!singer && Array.isArray(raw.singerinfo)) {
        singer = raw.singerinfo.map((x) => x?.name || x?.author_name).filter(Boolean).join('、');
      }
      if (!singer && !raw.singer && typeof name === 'string') {
        const idx = name.indexOf(' - ');
        if (idx > 0) {
          singer = name.slice(0, idx).trim();
          name = name.slice(idx + 3).trim();
        }
      }
      const cover = src.cover || raw.trans_param?.union_cover || raw.cover || raw.sizable_cover || '';
      // 歌名、歌手、封面全都没有的脏数据直接丢掉
      if (!name && !singer && !cover) continue;
      const fixed = {
        ...src,
        name: name || '未知歌曲',
        singer: singer || '未知歌手',
        cover,
      };
      const key = `${fixed.hash}_${fixed.albumAudioId || 0}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(fixed);
    }
    return out;
  }

  function normalizeState(s = {}) {
    return {
      favorites: repairSongs(s.favorites || []),
      recent: repairSongs(s.recent || []),
      preview: repairSongs(s.preview || []),
    };
  }

  const current = computed(() => state.value[app.platform] || normalizeState());
  const favorites = computed(() => current.value.favorites);
  const recent = computed(() => current.value.recent);
  const preview = computed(() => current.value.preview);

  const userPlaylists = ref([]);
  const cloudSongs = ref([]);
  const followSingers = ref([]);
  const listenHistory = ref([]);
  const downloads = ref([]);
  const localSongs = ref([]);
  const loading = ref(false);

  function persist() {
    localStorage.setItem(KEY(app.platform), JSON.stringify(state.value[app.platform]));
  }

  watch(state, persist, { deep: true });

  function keyOf(song) {
    return `${song.hash}_${song.albumAudioId || 0}`;
  }

  function isFavorite(song) {
    if (!song) return false;
    return favorites.value.some((s) => keyOf(s) === keyOf(song));
  }

  function toggleFavorite(song) {
    if (!song) return;
    const list = [...favorites.value];
    const i = list.findIndex((s) => keyOf(s) === keyOf(song));
    if (i >= 0) {
      list.splice(i, 1);
      ElMessage({ message: '已取消喜欢', type: 'info', grouping: true });
    } else {
      list.unshift({ ...song });
      ElMessage({ message: '已添加到我喜欢', type: 'success', grouping: true });
    }
    state.value[app.platform].favorites = list;
  }

  function pushRecent(song) {
    if (!song) return;
    const list = [ { ...song, playedAt: Date.now() }, ...recent.value.filter((s) => keyOf(s) !== keyOf(song)) ];
    state.value[app.platform].recent = list.slice(0, 200);
  }

  function clearRecent() {
    state.value[app.platform].recent = [];
  }

  function addPreview(songs) {
    const list = Array.isArray(songs) ? songs : [songs];
    const exists = new Set(preview.value.map(keyOf));
    const add = list.filter((s) => !exists.has(keyOf(s))).map((s) => ({ ...s }));
    state.value[app.platform].preview = [...preview.value, ...add];
    ElMessage({ message: `已添加 ${add.length} 首到试听列表`, type: 'success', grouping: true });
  }

  function removePreview(song) {
    state.value[app.platform].preview = preview.value.filter((s) => keyOf(s) !== keyOf(song));
  }

  function clearPreview() {
    state.value[app.platform].preview = [];
  }

  async function loadUserPlaylists() {
    if (!user.isLogin) {
      userPlaylists.value = [];
      return;
    }
    loading.value = true;
    try {
      userPlaylists.value = await fetchUserPlaylists(app.platform);
    } catch (e) {
      console.warn('[library] 获取用户歌单失败', e.message);
      userPlaylists.value = [];
    } finally {
      loading.value = false;
    }
  }

  async function loadCloud() {
    if (!user.isLogin) return;
    try {
      const res = await userCloud(app.platform, 1, 100);
      cloudSongs.value = res.songs.map((s) => ({ ...s, isCloud: true }));
    } catch {
      cloudSongs.value = [];
    }
  }

  async function loadFollowSingers() {
    if (!user.isLogin) return;
    try {
      followSingers.value = await userFollowSingers(app.platform);
    } catch {
      followSingers.value = [];
    }
  }

  async function loadListenHistory() {
    if (!user.isLogin) return;
    try {
      const res = await userHistory(app.platform);
      listenHistory.value = res.songs;
    } catch {
      listenHistory.value = [];
    }
  }

  /** 云端听歌排行（本周 = type 1，全部 = type 0） */
  const listenRank = ref([]);
  const listenRankError = ref('');
  async function loadListenRank(type = 0) {
    listenRankError.value = '';
    if (!user.isLogin) {
      listenRank.value = [];
      return;
    }
    try {
      listenRank.value = await userListen(app.platform, type);
    } catch (e) {
      listenRank.value = [];
      listenRankError.value = e?.message || '云端排行拉取失败';
    }
  }

  async function loadDownloads() {
    if (!window.kg) return;
    downloads.value = await window.kg.downloadList();
  }

  async function loadLocal() {
    if (!window.kg) return;
    const dirs = app.settings.localDirs || [];
    if (!dirs.length) {
      localSongs.value = [];
      return;
    }
    loading.value = true;
    try {
      const files = await window.kg.scanLocal(dirs);
      localSongs.value = files.map((f) => ({
        id: `local_${f.path}`,
        hash: `local_${f.path}`,
        name: f.name,
        singer: '本地音乐',
        album: '',
        duration: 0,
        cover: '',
        localPath: f.path,
        size: f.size,
      }));
    } finally {
      loading.value = false;
    }
  }

  async function createPlaylist(name) {
    const res = await playlistCreate({ name, private: 0 });
    await loadUserPlaylists();
    ElMessage({ message: '歌单创建成功', type: 'success' });
    return res;
  }

  async function deletePlaylist(id) {
    await playlistDelete({ listid: id });
    await loadUserPlaylists();
    ElMessage({ message: '歌单已删除', type: 'success' });
  }

  async function addSongsToPlaylist(listid, songs) {
    if (!user.isLogin) throw new Error('请先登录后再添加到歌单');
    const playlist = userPlaylists.value.find((p) => String(p.id) === String(listid));
    if (!playlist) throw new Error('目标歌单不存在，请刷新歌单后重试');
    // 添加接口要求数字 listid，不能用 global_collection_id（gid 格式）。
    const cloudListid = playlistCloudId(playlist);
    if (!cloudListid) throw new Error('目标歌单 ID 无效，请重新获取歌单后重试');
    const res = await playlistAddTracks({ listid: cloudListid, songs });
    await loadUserPlaylists();
    return res;
  }

  async function removeSongFromPlaylist(listid, song) {
    const fileid = song.fileId || song.fileid || song.raw?.fileid || song.raw?.file_id || '';
    if (!fileid) throw new Error('这首歌曲缺少云端文件 ID，请刷新歌单后再试');
    await playlistDelTracks({ listid, fileids: String(fileid) });
    return true;
  }

  return {
    state,
    favorites,
    recent,
    preview,
    userPlaylists,
    cloudSongs,
    followSingers,
    listenHistory,
    listenRank,
    listenRankError,
    downloads,
    localSongs,
    loading,
    keyOf,
    isFavorite,
    toggleFavorite,
    pushRecent,
    clearRecent,
    addPreview,
    removePreview,
    clearPreview,
    loadUserPlaylists,
    loadCloud,
    loadFollowSingers,
    loadListenHistory,
    loadListenRank,
    loadDownloads,
    loadLocal,
    createPlaylist,
    deletePlaylist,
    addSongsToPlaylist,
    removeSongFromPlaylist,
  };
});
