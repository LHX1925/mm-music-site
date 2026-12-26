/**
 * 个性化推荐口味引擎
 *
 * 酷狗的 /everyday/recommend 是运营向的固定每日列表，和「我平常听什么」关系不大；
 * 这里从用户自己的「我喜欢 / 最近播放 / 云端听歌排行 / 继续播放」提炼口味画像，
 * 再对候选池重新打分、按歌手做多样性控制，让每日推荐真正贴近个人胃口。
 */

const STOP_WORDS = new Set([
  '的', '了', '是', '在', '和', '与', '我', '你', '他', '她', '一个', '一首', '版', '官方',
  'live', 'cover', 'remix', 'dj', 'ac', 'mc', 'mv', 'the', 'and', 'for', 'with',
]);

function splitSingers(s) {
  return String(s || '')
    .split(/[、,，/|&;；]+/)
    .map((x) => x.trim().toLowerCase())
    .filter((x) => x && x !== '未知歌手');
}

function addWeight(map, key, weight) {
  if (!key) return;
  map.set(key, (map.get(key) || 0) + weight);
}

function tokensOf(text) {
  return String(text || '')
    .toLowerCase()
    .split(/[\s\-_()（）\[\]【】·.,，、/|:：!！?？'"“”‘’]+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

/**
 * 构建口味画像
 * @param {object} input
 * @param {Array} input.favorites  我喜欢
 * @param {Array} input.recent     最近播放（越靠前越新）
 * @param {Array} input.listenHistory 云端听歌排行
 * @param {Array} input.continueSongs 继续播放记录
 * @param {object} [input.preference] 服务端听歌偏好设置
 */
export function buildTasteProfile({ favorites = [], recent = [], listenHistory = [], continueSongs = [], preference = null } = {}) {
  const singers = new Map();
  const singerIds = new Map();
  const albums = new Map();
  const keywords = new Map();
  const heard = new Set();
  const tagIds = [];

  const absorb = (song, weight) => {
    if (!song) return;
    if (song.hash) heard.add(String(song.hash).toUpperCase());
    for (const name of splitSingers(song.singer || song.author_name || song.singername)) {
      addWeight(singers, name, weight);
    }
    const ids = Array.isArray(song.singerIds) ? song.singerIds :
      (Array.isArray(song.raw?.singerinfo) ? song.raw.singerinfo.map((x) => x.id) : []);
    for (const id of ids) if (id) addWeight(singerIds, String(id), weight);
    if (song.albumId) addWeight(albums, String(song.albumId), weight * 0.6);
    for (const t of tokensOf(song.name)) addWeight(keywords, t, weight * 0.25);
  };

  (favorites || []).slice(0, 120).forEach((s) => absorb(s, 6));
  (listenHistory || []).slice(0, 80).forEach((s, i) => absorb(s, Math.max(1.5, 4.5 - i * 0.04)));
  (recent || []).slice(0, 80).forEach((s, i) => absorb(s, Math.max(1, 3.5 - i * 0.04)));
  (continueSongs || []).slice(0, 20).forEach((s) => absorb(s, 2.5));

  // 服务端偏好标签（若接口返回）
  const pdata = preference?.data || preference || {};
  const rawTags = pdata.tagids || pdata.tags || pdata.style || pdata.styles || [];
  if (Array.isArray(rawTags)) {
    for (const t of rawTags) {
      const id = typeof t === 'object' ? t.tagid || t.id || t.tag_id : t;
      if (id) tagIds.push(String(id));
    }
  } else if (typeof rawTags === 'string' && rawTags) {
    tagIds.push(...rawTags.split(/[,，]/).filter(Boolean));
  }

  const topSingers = [...singers.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([name, weight]) => ({ name, weight }));

  return { singers, singerIds, albums, keywords, heard, tagIds, topSingers, hasTaste: topSingers.length > 0 };
}

/** 歌曲唯一键 */
export function songKey(s) {
  return s?.hash ? `${String(s.hash).toUpperCase()}_${s.albumAudioId || 0}` : '';
}

/**
 * 对候选歌曲按口味打分
 */
export function scoreCandidates(candidates, profile, { excludeKeys = new Set() } = {}) {
  const scored = [];
  const local = new Set();
  for (const s of candidates || []) {
    if (!s?.hash) continue;
    const k = songKey(s);
    if (!k || local.has(k) || excludeKeys.has(k)) continue;
    local.add(k);

    let score = 0;
    for (const name of splitSingers(s.singer)) {
      const w = profile.singers.get(name);
      if (w) score += Math.min(60, w * 3.2);
    }
    const ids = Array.isArray(s.singerIds) ? s.singerIds :
      (Array.isArray(s.raw?.singerinfo) ? s.raw.singerinfo.map((x) => x.id) : []);
    for (const id of ids) {
      const w = profile.singerIds.get(String(id));
      if (w) score += Math.min(40, w * 2.4);
    }
    if (s.albumId && profile.albums.has(String(s.albumId))) score += 12;
    for (const t of tokensOf(s.name)) {
      if (profile.keywords.has(t)) score += Math.min(8, profile.keywords.get(t) * 1.2);
    }
    // 已经听过的原曲不再当作「新推荐」，但同歌手的其他歌依然有高分
    if (profile.heard.has(String(s.hash).toUpperCase())) score -= 25;
    if (!s.privilege || s.privilege > 0) score += 1;

    scored.push({ ...s, tasteScore: Math.round(score * 10) / 10 });
  }
  scored.sort((a, b) => b.tasteScore - a.tasteScore);
  return scored;
}

/**
 * 多样性取歌：同一歌手最多取 maxPerSinger 首，避免整页都是同一个人
 */
export function pickDiverse(scored, limit = 30, maxPerSinger = 3) {
  const out = [];
  const counts = new Map();
  for (const s of scored) {
    if (out.length >= limit) break;
    const singer = splitSingers(s.singer)[0] || s.singer || '';
    const c = counts.get(singer) || 0;
    if (c >= maxPerSinger) continue;
    counts.set(singer, c + 1);
    out.push(s);
  }
  // 首轮不足时放宽歌手上限补足数量
  if (out.length < limit) {
    const used = new Set(out.map(songKey));
    for (const s of scored) {
      if (out.length >= limit) break;
      if (used.has(songKey(s))) continue;
      used.add(songKey(s));
      out.push(s);
    }
  }
  return out;
}
