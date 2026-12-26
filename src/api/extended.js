/**
 * KuGouMusicApi 全量接口封装（自动对齐 module/*.js 路由）
 *
 * 配套内置 API 服务（KuGouMusicApi-1.6.3）共 248 个公开路由，
 * 本文件补齐 src/api/index.js 尚未单独封装的全部路由，保证文档中的
 * 166+ 项功能在客户端都有一致的调用入口。
 *
 * 所有函数均可指定 { platform, cookie, nocache, timeout, method } 覆盖默认行为。
 */
import { get, post, request } from './http';
import { normalizeSongs } from './normalize';

/** 内置 API 服务公开路由清单 */
export const ALL_API_ROUTES = Object.freeze(['/ai/recommend', '/ai/recommend/song', '/album', '/album/detail', '/album/dycover', '/album/shop', '/album/songs', '/artist/albums', '/artist/audios', '/artist/audios/new', '/artist/detail', '/artist/follow', '/artist/follow/newsongs', '/artist/honour', '/artist/lists', '/artist/unfollow', '/artist/videos', '/audio', '/audio/accompany/matching', '/audio/ktv/total', '/audio/match', '/audio/related', '/blacklist', '/blacklist/list', '/brush', '/captcha/sent', '/comment/album', '/comment/album/send', '/comment/count', '/comment/floor', '/comment/floor/send', '/comment/music', '/comment/music/classify', '/comment/music/del', '/comment/music/hotword', '/comment/music/send', '/comment/playlist', '/comment/playlist/send', '/effects/artist', '/effects/brand', '/effects/brand/detail', '/effects/car/brand', '/effects/car/brand/lists', '/effects/match', '/everyday/friend', '/everyday/history', '/everyday/recommend', '/everyday/style/recommend', '/favorite/count', '/fm/class', '/fm/image', '/fm/recommend', '/fm/songs', '/get/mode/info', '/get/model', '/get/verify/info', '/home/discover', '/images', '/images/audio', '/import/playlist', '/ip', '/ip/dateil', '/ip/playlist', '/ip/zone', '/ip/zone/home', '/kmr/audio/mv', '/krm/audio', '/lastest/songs/listen', '/listen/together/chat', '/listen/together/discovery', '/listen/together/music', '/listen/together/room', '/listen/together/study', '/lite/config', '/lite/song/url', '/login', '/login/cellphone', '/login/device', '/login/device/kick', '/login/openplat', '/login/qq', '/login/qq/qr/check', '/login/qq/qr/create', '/login/qr/authorize', '/login/qr/check', '/login/qr/create', '/login/qr/key', '/login/token', '/login/wx/check', '/login/wx/create', '/longaudio/album/audios', '/longaudio/album/detail', '/longaudio/album/list', '/longaudio/daily/recommend', '/longaudio/rank/recommend', '/longaudio/search', '/longaudio/tag/list', '/longaudio/vip/recommend', '/longaudio/week/recommend', '/lyric', '/medal/info', '/medal/raw', '/medal/user/list', '/medal/user/summary', '/mv/collect', '/mv/collect/del', '/mv/comment', '/mv/search', '/pc/diantai', '/personal/fm', '/playhistory/upload', '/playlist/add', '/playlist/del', '/playlist/detail', '/playlist/effect', '/playlist/pic', '/playlist/pic/upload', '/playlist/share/official', '/playlist/similar', '/playlist/sort', '/playlist/tags', '/playlist/track/all', '/playlist/track/all/new', '/playlist/tracks/add', '/playlist/tracks/del', '/playlist/tracks/sort', '/playlist/update', '/privilege/lite', '/rank/audio', '/rank/info', '/rank/list', '/rank/top', '/rank/vol', '/recommend/songs', '/register/dev', '/scene/audio/list', '/scene/collection/list', '/scene/lists', '/scene/lists/v2', '/scene/module', '/scene/module/info', '/scene/music', '/scene/video/list', '/search', '/search/complex', '/search/default', '/search/hot', '/search/lyric', '/search/mixed', '/search/suggest', '/server/now', '/sheet/collection', '/sheet/detail', '/sheet/explore', '/sheet/rank', '/sheet/song', '/sheet/tags', '/sidedt', '/singer/list', '/song/auth', '/song/barrage', '/song/barrage/send', '/song/climax', '/song/ranking', '/song/ranking/filter', '/song/url', '/song/url/auth', '/song/url/auth/merge', '/song/url/new', '/team/history', '/team/join', '/team/my', '/team/my/info', '/team/my/status', '/team/period/info', '/theme/music', '/theme/music/detail', '/theme/playlist', '/theme/playlist/track', '/top/album', '/top/card', '/top/card/youth', '/top/ip', '/top/playlist', '/top/song', '/user/batch/union/vipinfo', '/user/cloud', '/user/cloud/del', '/user/cloud/match', '/user/cloud/upload', '/user/cloud/url', '/user/detail', '/user/fans', '/user/follow', '/user/follow/add', '/user/follow/chat', '/user/follow/del', '/user/follow/message', '/user/friends', '/user/grade/info', '/user/history', '/user/info', '/user/listen', '/user/listen/report', '/user/pendant', '/user/playlist', '/user/preference', '/user/preference/update', '/user/purchased/albums', '/user/purchased/songs', '/user/quota', '/user/update', '/user/update/avatar', '/user/verify', '/user/video/collect', '/user/video/love', '/user/vip/detail', '/user/visitors', '/verify/user/info', '/video/barrage', '/video/barrage/send', '/video/detail', '/video/privilege', '/video/url', '/youth/channel/all', '/youth/channel/amway', '/youth/channel/detail', '/youth/channel/similar', '/youth/channel/song', '/youth/channel/song/detail', '/youth/channel/song/list', '/youth/channel/sub', '/youth/day/vip', '/youth/day/vip/upgrade', '/youth/dynamic', '/youth/dynamic/recent', '/youth/listen/song', '/youth/month/vip/record', '/youth/rank/hot', '/youth/rank/info', '/youth/rank/song', '/youth/union/vip', '/youth/user/level', '/youth/user/song', '/youth/vip', '/yueku', '/yueku/banner', '/yueku/fm'].sort());

/** 使用 POST 的路由（对齐 module/*.js 的 method 声明） */
export const POST_API_ROUTES = Object.freeze(new Set(['/ai/recommend', '/ai/recommend/song', '/album', '/album/detail', '/album/songs', '/artist/albums', '/artist/audios', '/artist/detail', '/artist/follow', '/artist/follow/newsongs', '/artist/honour', '/artist/unfollow', '/audio', '/audio/match', '/blacklist', '/blacklist/list', '/brush', '/captcha/sent', '/comment/album', '/comment/floor', '/comment/music', '/comment/music/classify', '/comment/music/hotword', '/comment/playlist', '/everyday/friend', '/everyday/history', '/everyday/recommend', '/everyday/style/recommend', '/fm/class', '/fm/image', '/fm/recommend', '/fm/songs', '/get/verify/info', '/home/discover', '/import/playlist', '/ip', '/ip/dateil', '/ip/playlist', '/kmr/audio/mv', '/krm/audio', '/lastest/songs/listen', '/listen/together/chat', '/listen/together/discovery', '/listen/together/music', '/listen/together/room', '/listen/together/study', '/login', '/login/cellphone', '/login/device', '/login/openplat', '/login/qq', '/login/qq/qr/check', '/login/qr/authorize', '/login/token', '/longaudio/album/audios', '/longaudio/album/detail', '/longaudio/daily/recommend', '/longaudio/vip/recommend', '/longaudio/week/recommend', '/mv/collect', '/mv/collect/del', '/pc/diantai', '/personal/fm', '/playhistory/upload', '/playlist/add', '/playlist/del', '/playlist/detail', '/playlist/effect', '/playlist/pic/upload', '/playlist/similar', '/playlist/tags', '/playlist/track/all/new', '/playlist/tracks/add', '/playlist/tracks/del', '/privilege/lite', '/rank/audio', '/recommend/songs', '/register/dev', '/scene/audio/list', '/scene/collection/list', '/scene/lists/v2', '/scene/module', '/scene/music', '/scene/video/list', '/search/default', '/server/now', '/sheet/explore', '/sheet/rank', '/song/url/new', '/team/join', '/team/my', '/theme/music', '/theme/music/detail', '/theme/playlist', '/theme/playlist/track', '/top/album', '/top/card', '/top/card/youth', '/top/ip', '/top/playlist', '/top/song', '/user/batch/union/vipinfo', '/user/cloud', '/user/cloud/del', '/user/cloud/match', '/user/cloud/upload', '/user/detail', '/user/fans', '/user/follow', '/user/follow/add', '/user/follow/chat', '/user/follow/del', '/user/friends', '/user/grade/info', '/user/history', '/user/info', '/user/listen', '/user/playlist', '/user/preference', '/user/preference/update', '/user/purchased/albums', '/user/purchased/songs', '/user/quota', '/user/update', '/user/video/collect', '/user/visitors', '/verify/user/info', '/video/detail', '/video/privilege', '/youth/channel/detail', '/youth/channel/similar', '/youth/day/vip', '/youth/day/vip/upgrade', '/youth/listen/song', '/youth/vip', '/yueku/banner']));

/**
 * 通用调用入口：直接调用任意 KuGouMusicApi 路由
 * @param {string} route 如 '/lastest/songs/listen'
 * @param {object} [params] 请求参数（POST 走 body，GET 走 query；服务端会合并两者）
 * @param {object} [opts] { method, platform, cookie, nocache, timeout }
 */
export function callApi(route, params = {}, opts = {}) {
  const path = String(route || '').startsWith('/') ? String(route) : `/${route}`;
  const method = (opts.method || (POST_API_ROUTES.has(path) ? 'POST' : 'GET')).toUpperCase();
  if (method === 'POST') return post(path, params || {}, {}, opts);
  if (method === 'GET') return get(path, params || {}, opts);
  return request(path, { method, params: method === 'GET' ? params : undefined, data: method === 'GET' ? undefined : params, ...opts });
}

/** 从任意层级的响应中找出歌曲数组并归一化 */
export function songsOf(body, keys = ['song_list', 'songs', 'list', 'info', 'data']) {
  const data = body?.data ?? body;
  let arr = [];
  const scan = (node, depth = 0) => {
    if (depth > 3 || arr.length || !node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      if (node.length && node.some((x) => x && typeof x === 'object' && (x.FileHash || x.hash || x.album_audio_id || x.SongName || x.songname))) {
        arr = node;
        return;
      }
      for (const item of node.slice(0, 8)) scan(item, depth + 1);
      return;
    }
    for (const k of keys) {
      if (Array.isArray(node[k]) && node[k].length) { arr = node[k]; return; }
    }
    for (const v of Object.values(node)) scan(v, depth + 1);
  };
  scan(data);
  return normalizeSongs(arr);
}

/** 路由 -> 函数名映射（便于自检与调试） */
export const ROUTE_FUNCTIONS = Object.freeze({
  '/ai/recommend/song': 'aiRecommendSong',
  '/album/dycover': 'albumDycover',
  '/album/shop': 'albumShop',
  '/artist/audios/new': 'artistAudiosNew',
  '/audio/accompany/matching': 'audioAccompanyMatching',
  '/audio/ktv/total': 'audioKtvTotal',
  '/audio/related': 'audioRelated',
  '/blacklist': 'blacklist',
  '/blacklist/list': 'blacklistList',
  '/comment/album': 'commentAlbum',
  '/comment/album/send': 'commentAlbumSend',
  '/comment/music/classify': 'commentMusicClassify',
  '/comment/music/del': 'commentMusicDel',
  '/comment/music/hotword': 'commentMusicHotword',
  '/comment/playlist': 'commentPlaylist',
  '/comment/playlist/send': 'commentPlaylistSend',
  '/effects/artist': 'effectsArtist',
  '/effects/brand': 'effectsBrand',
  '/effects/brand/detail': 'effectsBrandDetail',
  '/effects/car/brand': 'effectsCarBrand',
  '/effects/car/brand/lists': 'effectsCarBrandLists',
  '/effects/match': 'effectsMatch',
  '/everyday/friend': 'everydayFriend',
  '/everyday/history': 'everydayHistory',
  '/everyday/style/recommend': 'everydayStyleRecommend',
  '/favorite/count': 'favoriteCount',
  '/fm/image': 'fmImage',
  '/get/mode/info': 'getModeInfo',
  '/get/model': 'getModel',
  '/images': 'images',
  '/images/audio': 'imagesAudio',
  '/import/playlist': 'importPlaylist',
  '/ip': 'ip',
  '/ip/dateil': 'ipDateil',
  '/ip/playlist': 'ipPlaylist',
  '/ip/zone/home': 'ipZoneHome',
  '/krm/audio': 'krmAudio',
  '/lastest/songs/listen': 'lastestSongsListen',
  '/listen/together/chat': 'listenTogetherChat',
  '/listen/together/discovery': 'listenTogetherDiscovery',
  '/listen/together/music': 'listenTogetherMusic',
  '/listen/together/room': 'listenTogetherRoom',
  '/listen/together/study': 'listenTogetherStudy',
  '/login/device/kick': 'loginDeviceKick',
  '/login/openplat': 'loginOpenplat',
  '/login/qq': 'loginQq',
  '/login/qq/qr/check': 'loginQqQrCheck',
  '/login/qq/qr/create': 'loginQqQrCreate',
  '/login/qr/authorize': 'loginQrAuthorize',
  '/login/wx/check': 'loginWxCheck',
  '/login/wx/create': 'loginWxCreate',
  '/longaudio/tag/list': 'longaudioTagList',
  '/medal/raw': 'medalRaw',
  '/mv/collect/del': 'mvCollectDel',
  '/pc/diantai': 'pcDiantai',
  '/playlist/pic': 'playlistPic',
  '/playlist/pic/upload': 'playlistPicUpload',
  '/playlist/share/official': 'playlistShareOfficial',
  '/playlist/track/all/new': 'playlistTrackAllNew',
  '/playlist/tracks/sort': 'playlistTracksSort',
  '/rank/vol': 'rankVol',
  '/scene/audio/list': 'sceneAudioList',
  '/scene/collection/list': 'sceneCollectionList',
  '/scene/lists/v2': 'sceneListsV2',
  '/scene/module': 'sceneModule',
  '/scene/module/info': 'sceneModuleInfo',
  '/scene/music': 'sceneMusic',
  '/scene/video/list': 'sceneVideoList',
  '/search/mixed': 'searchMixed',
  '/sheet/collection': 'sheetCollection',
  '/sheet/explore': 'sheetExplore',
  '/sheet/tags': 'sheetTags',
  '/sidedt': 'sidedt',
  '/singer/list': 'singerList',
  '/song/auth': 'songAuth',
  '/song/barrage/send': 'songBarrageSend',
  '/song/ranking/filter': 'songRankingFilter',
  '/song/url/auth/merge': 'songUrlAuthMerge',
  '/team/history': 'teamHistory',
  '/team/join': 'teamJoin',
  '/team/my': 'teamMy',
  '/team/my/info': 'teamMyInfo',
  '/team/my/status': 'teamMyStatus',
  '/team/period/info': 'teamPeriodInfo',
  '/theme/music': 'themeMusic',
  '/theme/music/detail': 'themeMusicDetail',
  '/theme/playlist/track': 'themePlaylistTrack',
  '/top/album': 'topAlbum',
  '/top/card': 'topCard',
  '/top/card/youth': 'topCardYouth',
  '/top/ip': 'topIp',
  '/top/song': 'topSong',
  '/user/batch/union/vipinfo': 'userBatchUnionVipinfo',
  '/user/cloud/match': 'userCloudMatch',
  '/user/cloud/upload': 'userCloudUpload',
  '/user/fans': 'userFans',
  '/user/follow/add': 'userFollowAdd',
  '/user/follow/chat': 'userFollowChat',
  '/user/follow/del': 'userFollowDel',
  '/user/follow/message': 'userFollowMessage',
  '/user/friends': 'userFriends',
  '/user/info': 'userInfo',
  '/user/listen/report': 'userListenReport',
  '/user/video/collect': 'userVideoCollect',
  '/user/video/love': 'userVideoLove',
  '/video/barrage': 'videoBarrage',
  '/video/barrage/send': 'videoBarrageSend',
  '/video/privilege': 'videoPrivilege',
  '/youth/channel/amway': 'youthChannelAmway',
  '/youth/channel/detail': 'youthChannelDetail',
  '/youth/channel/similar': 'youthChannelSimilar',
  '/youth/channel/song': 'youthChannelSong',
  '/youth/channel/song/detail': 'youthChannelSongDetail',
  '/youth/channel/song/list': 'youthChannelSongList',
  '/youth/channel/sub': 'youthChannelSub',
  '/youth/dynamic': 'youthDynamic',
  '/youth/dynamic/recent': 'youthDynamicRecent',
  '/youth/user/song': 'youthUserSong',
  '/youth/vip': 'youthVip',
});

/** /ai/recommend/song */
export function aiRecommendSong(params = {}, opts = {}) {
  return callApi('/ai/recommend/song', params, opts);
}

/** /album/dycover */
export function albumDycover(params = {}, opts = {}) {
  return callApi('/album/dycover', params, opts);
}

/** /album/shop */
export function albumShop(params = {}, opts = {}) {
  return callApi('/album/shop', params, opts);
}

/** /artist/audios/new */
export function artistAudiosNew(params = {}, opts = {}) {
  return callApi('/artist/audios/new', params, opts);
}

/** /audio/accompany/matching */
export function audioAccompanyMatching(params = {}, opts = {}) {
  return callApi('/audio/accompany/matching', params, opts);
}

/** /audio/ktv/total */
export function audioKtvTotal(params = {}, opts = {}) {
  return callApi('/audio/ktv/total', params, opts);
}

/** /audio/related */
export function audioRelated(params = {}, opts = {}) {
  return callApi('/audio/related', params, opts);
}

/** /blacklist */
export function blacklist(params = {}, opts = {}) {
  return callApi('/blacklist', params, opts);
}

/** /blacklist/list */
export function blacklistList(params = {}, opts = {}) {
  return callApi('/blacklist/list', params, opts);
}

/** /comment/album */
export function commentAlbum(params = {}, opts = {}) {
  return callApi('/comment/album', params, opts);
}

/** /comment/album/send */
export function commentAlbumSend(params = {}, opts = {}) {
  return callApi('/comment/album/send', params, opts);
}

/** /comment/music/classify */
export function commentMusicClassify(params = {}, opts = {}) {
  return callApi('/comment/music/classify', params, opts);
}

/** /comment/music/del */
export function commentMusicDel(params = {}, opts = {}) {
  return callApi('/comment/music/del', params, opts);
}

/** /comment/music/hotword */
export function commentMusicHotword(params = {}, opts = {}) {
  return callApi('/comment/music/hotword', params, opts);
}

/** /comment/playlist */
export function commentPlaylist(params = {}, opts = {}) {
  return callApi('/comment/playlist', params, opts);
}

/** /comment/playlist/send */
export function commentPlaylistSend(params = {}, opts = {}) {
  return callApi('/comment/playlist/send', params, opts);
}

/** /effects/artist */
export function effectsArtist(params = {}, opts = {}) {
  return callApi('/effects/artist', params, opts);
}

/** /effects/brand */
export function effectsBrand(params = {}, opts = {}) {
  return callApi('/effects/brand', params, opts);
}

/** /effects/brand/detail */
export function effectsBrandDetail(params = {}, opts = {}) {
  return callApi('/effects/brand/detail', params, opts);
}

/** /effects/car/brand */
export function effectsCarBrand(params = {}, opts = {}) {
  return callApi('/effects/car/brand', params, opts);
}

/** /effects/car/brand/lists */
export function effectsCarBrandLists(params = {}, opts = {}) {
  return callApi('/effects/car/brand/lists', params, opts);
}

/** /effects/match */
export function effectsMatch(params = {}, opts = {}) {
  return callApi('/effects/match', params, opts);
}

/** /everyday/friend */
export function everydayFriend(params = {}, opts = {}) {
  return callApi('/everyday/friend', params, opts);
}

/** /everyday/history */
export function everydayHistory(params = {}, opts = {}) {
  return callApi('/everyday/history', params, opts);
}

/** /everyday/style/recommend */
export function everydayStyleRecommend(params = {}, opts = {}) {
  return callApi('/everyday/style/recommend', params, opts);
}

/** /favorite/count */
export function favoriteCount(params = {}, opts = {}) {
  return callApi('/favorite/count', params, opts);
}

/** /fm/image */
export function fmImage(params = {}, opts = {}) {
  return callApi('/fm/image', params, opts);
}

/** /get/mode/info */
export function getModeInfo(params = {}, opts = {}) {
  return callApi('/get/mode/info', params, opts);
}

/** /get/model */
export function getModel(params = {}, opts = {}) {
  return callApi('/get/model', params, opts);
}

/** /images */
export function images(params = {}, opts = {}) {
  return callApi('/images', params, opts);
}

/** /images/audio */
export function imagesAudio(params = {}, opts = {}) {
  return callApi('/images/audio', params, opts);
}

/** /import/playlist */
export function importPlaylist(params = {}, opts = {}) {
  return callApi('/import/playlist', params, opts);
}

/** /ip */
export function ip(params = {}, opts = {}) {
  return callApi('/ip', params, opts);
}

/** /ip/dateil */
export function ipDateil(params = {}, opts = {}) {
  return callApi('/ip/dateil', params, opts);
}

/** /ip/playlist */
export function ipPlaylist(params = {}, opts = {}) {
  return callApi('/ip/playlist', params, opts);
}

/** /ip/zone/home */
export function ipZoneHome(params = {}, opts = {}) {
  return callApi('/ip/zone/home', params, opts);
}

/** /krm/audio */
export function krmAudio(params = {}, opts = {}) {
  return callApi('/krm/audio', params, opts);
}

/** /lastest/songs/listen */
export function lastestSongsListen(params = {}, opts = {}) {
  return callApi('/lastest/songs/listen', params, opts);
}

/** /listen/together/chat */
export function listenTogetherChat(params = {}, opts = {}) {
  return callApi('/listen/together/chat', params, opts);
}

/** /listen/together/discovery */
export function listenTogetherDiscovery(params = {}, opts = {}) {
  return callApi('/listen/together/discovery', params, opts);
}

/** /listen/together/music */
export function listenTogetherMusic(params = {}, opts = {}) {
  return callApi('/listen/together/music', params, opts);
}

/** /listen/together/room */
export function listenTogetherRoom(params = {}, opts = {}) {
  return callApi('/listen/together/room', params, opts);
}

/** /listen/together/study */
export function listenTogetherStudy(params = {}, opts = {}) {
  return callApi('/listen/together/study', params, opts);
}

/** /login/device/kick */
export function loginDeviceKick(params = {}, opts = {}) {
  return callApi('/login/device/kick', params, opts);
}

/** /login/openplat */
export function loginOpenplat(params = {}, opts = {}) {
  return callApi('/login/openplat', params, opts);
}

/** /login/qq */
export function loginQq(params = {}, opts = {}) {
  return callApi('/login/qq', params, opts);
}

/** /login/qq/qr/check */
export function loginQqQrCheck(params = {}, opts = {}) {
  return callApi('/login/qq/qr/check', params, opts);
}

/** /login/qq/qr/create */
export function loginQqQrCreate(params = {}, opts = {}) {
  return callApi('/login/qq/qr/create', params, opts);
}

/** /login/qr/authorize */
export function loginQrAuthorize(params = {}, opts = {}) {
  return callApi('/login/qr/authorize', params, opts);
}

/** /login/wx/check */
export function loginWxCheck(params = {}, opts = {}) {
  return callApi('/login/wx/check', params, opts);
}

/** /login/wx/create */
export function loginWxCreate(params = {}, opts = {}) {
  return callApi('/login/wx/create', params, opts);
}

/** /longaudio/tag/list */
export function longaudioTagList(params = {}, opts = {}) {
  return callApi('/longaudio/tag/list', params, opts);
}

/** /medal/raw */
export function medalRaw(params = {}, opts = {}) {
  return callApi('/medal/raw', params, opts);
}

/** /mv/collect/del */
export function mvCollectDel(params = {}, opts = {}) {
  return callApi('/mv/collect/del', params, opts);
}

/** /pc/diantai */
export function pcDiantai(params = {}, opts = {}) {
  return callApi('/pc/diantai', params, opts);
}

/** /playlist/pic */
export function playlistPic(params = {}, opts = {}) {
  return callApi('/playlist/pic', params, opts);
}

/** /playlist/pic/upload */
export function playlistPicUpload(params = {}, opts = {}) {
  return callApi('/playlist/pic/upload', params, opts);
}

/** /playlist/share/official */
export function playlistShareOfficial(params = {}, opts = {}) {
  return callApi('/playlist/share/official', params, opts);
}

/** /playlist/track/all/new */
export function playlistTrackAllNew(params = {}, opts = {}) {
  return callApi('/playlist/track/all/new', params, opts);
}

/** /playlist/tracks/sort */
export function playlistTracksSort(params = {}, opts = {}) {
  return callApi('/playlist/tracks/sort', params, opts);
}

/** /rank/vol */
export function rankVol(params = {}, opts = {}) {
  return callApi('/rank/vol', params, opts);
}

/** /scene/audio/list */
export function sceneAudioList(params = {}, opts = {}) {
  return callApi('/scene/audio/list', params, opts);
}

/** /scene/collection/list */
export function sceneCollectionList(params = {}, opts = {}) {
  return callApi('/scene/collection/list', params, opts);
}

/** /scene/lists/v2 */
export function sceneListsV2(params = {}, opts = {}) {
  return callApi('/scene/lists/v2', params, opts);
}

/** /scene/module */
export function sceneModule(params = {}, opts = {}) {
  return callApi('/scene/module', params, opts);
}

/** /scene/module/info */
export function sceneModuleInfo(params = {}, opts = {}) {
  return callApi('/scene/module/info', params, opts);
}

/** /scene/music */
export function sceneMusic(params = {}, opts = {}) {
  return callApi('/scene/music', params, opts);
}

/** /scene/video/list */
export function sceneVideoList(params = {}, opts = {}) {
  return callApi('/scene/video/list', params, opts);
}

/** /search/mixed */
export function searchMixed(params = {}, opts = {}) {
  return callApi('/search/mixed', params, opts);
}

/** /sheet/collection */
export function sheetCollection(params = {}, opts = {}) {
  return callApi('/sheet/collection', params, opts);
}

/** /sheet/explore */
export function sheetExplore(params = {}, opts = {}) {
  return callApi('/sheet/explore', params, opts);
}

/** /sheet/tags */
export function sheetTags(params = {}, opts = {}) {
  return callApi('/sheet/tags', params, opts);
}

/** /sidedt */
export function sidedt(params = {}, opts = {}) {
  return callApi('/sidedt', params, opts);
}

/** /singer/list */
export function singerList(params = {}, opts = {}) {
  return callApi('/singer/list', params, opts);
}

/** /song/auth */
export function songAuth(params = {}, opts = {}) {
  return callApi('/song/auth', params, opts);
}

/** /song/barrage/send */
export function songBarrageSend(params = {}, opts = {}) {
  return callApi('/song/barrage/send', params, opts);
}

/** /song/ranking/filter */
export function songRankingFilter(params = {}, opts = {}) {
  return callApi('/song/ranking/filter', params, opts);
}

/** /song/url/auth/merge */
export function songUrlAuthMerge(params = {}, opts = {}) {
  return callApi('/song/url/auth/merge', params, opts);
}

/** /team/history */
export function teamHistory(params = {}, opts = {}) {
  return callApi('/team/history', params, opts);
}

/** /team/join */
export function teamJoin(params = {}, opts = {}) {
  return callApi('/team/join', params, opts);
}

/** /team/my */
export function teamMy(params = {}, opts = {}) {
  return callApi('/team/my', params, opts);
}

/** /team/my/info */
export function teamMyInfo(params = {}, opts = {}) {
  return callApi('/team/my/info', params, opts);
}

/** /team/my/status */
export function teamMyStatus(params = {}, opts = {}) {
  return callApi('/team/my/status', params, opts);
}

/** /team/period/info */
export function teamPeriodInfo(params = {}, opts = {}) {
  return callApi('/team/period/info', params, opts);
}

/** /theme/music */
export function themeMusic(params = {}, opts = {}) {
  return callApi('/theme/music', params, opts);
}

/** /theme/music/detail */
export function themeMusicDetail(params = {}, opts = {}) {
  return callApi('/theme/music/detail', params, opts);
}

/** /theme/playlist/track */
export function themePlaylistTrack(params = {}, opts = {}) {
  return callApi('/theme/playlist/track', params, opts);
}

/** /top/album */
export function topAlbum(params = {}, opts = {}) {
  return callApi('/top/album', params, opts);
}

/** /top/card */
export function topCard(params = {}, opts = {}) {
  return callApi('/top/card', params, opts);
}

/** /top/card/youth */
export function topCardYouth(params = {}, opts = {}) {
  return callApi('/top/card/youth', params, opts);
}

/** /top/ip */
export function topIp(params = {}, opts = {}) {
  return callApi('/top/ip', params, opts);
}

/** /top/song */
export function topSong(params = {}, opts = {}) {
  return callApi('/top/song', params, opts);
}

/** /user/batch/union/vipinfo */
export function userBatchUnionVipinfo(params = {}, opts = {}) {
  return callApi('/user/batch/union/vipinfo', params, opts);
}

/** /user/cloud/match */
export function userCloudMatch(params = {}, opts = {}) {
  return callApi('/user/cloud/match', params, opts);
}

/** /user/cloud/upload */
export function userCloudUpload(params = {}, opts = {}) {
  return callApi('/user/cloud/upload', params, opts);
}

/** /user/fans */
export function userFans(params = {}, opts = {}) {
  return callApi('/user/fans', params, opts);
}

/** /user/follow/add */
export function userFollowAdd(params = {}, opts = {}) {
  return callApi('/user/follow/add', params, opts);
}

/** /user/follow/chat */
export function userFollowChat(params = {}, opts = {}) {
  return callApi('/user/follow/chat', params, opts);
}

/** /user/follow/del */
export function userFollowDel(params = {}, opts = {}) {
  return callApi('/user/follow/del', params, opts);
}

/** /user/follow/message */
export function userFollowMessage(params = {}, opts = {}) {
  return callApi('/user/follow/message', params, opts);
}

/** /user/friends */
export function userFriends(params = {}, opts = {}) {
  return callApi('/user/friends', params, opts);
}

/** /user/info */
export function userInfo(params = {}, opts = {}) {
  return callApi('/user/info', params, opts);
}

/** /user/listen/report */
export function userListenReport(params = {}, opts = {}) {
  return callApi('/user/listen/report', params, opts);
}

/** /user/video/collect */
export function userVideoCollect(params = {}, opts = {}) {
  return callApi('/user/video/collect', params, opts);
}

/** /user/video/love */
export function userVideoLove(params = {}, opts = {}) {
  return callApi('/user/video/love', params, opts);
}

/** /video/barrage */
export function videoBarrage(params = {}, opts = {}) {
  return callApi('/video/barrage', params, opts);
}

/** /video/barrage/send */
export function videoBarrageSend(params = {}, opts = {}) {
  return callApi('/video/barrage/send', params, opts);
}

/** /video/privilege */
export function videoPrivilege(params = {}, opts = {}) {
  return callApi('/video/privilege', params, opts);
}

/** /youth/channel/amway */
export function youthChannelAmway(params = {}, opts = {}) {
  return callApi('/youth/channel/amway', params, opts);
}

/** /youth/channel/detail */
export function youthChannelDetail(params = {}, opts = {}) {
  return callApi('/youth/channel/detail', params, opts);
}

/** /youth/channel/similar */
export function youthChannelSimilar(params = {}, opts = {}) {
  return callApi('/youth/channel/similar', params, opts);
}

/** /youth/channel/song */
export function youthChannelSong(params = {}, opts = {}) {
  return callApi('/youth/channel/song', params, opts);
}

/** /youth/channel/song/detail */
export function youthChannelSongDetail(params = {}, opts = {}) {
  return callApi('/youth/channel/song/detail', params, opts);
}

/** /youth/channel/song/list */
export function youthChannelSongList(params = {}, opts = {}) {
  return callApi('/youth/channel/song/list', params, opts);
}

/** /youth/channel/sub */
export function youthChannelSub(params = {}, opts = {}) {
  return callApi('/youth/channel/sub', params, opts);
}

/** /youth/dynamic */
export function youthDynamic(params = {}, opts = {}) {
  return callApi('/youth/dynamic', params, opts);
}

/** /youth/dynamic/recent */
export function youthDynamicRecent(params = {}, opts = {}) {
  return callApi('/youth/dynamic/recent', params, opts);
}

/** /youth/user/song */
export function youthUserSong(params = {}, opts = {}) {
  return callApi('/youth/user/song', params, opts);
}

/** /youth/vip */
export function youthVip(params = {}, opts = {}) {
  return callApi('/youth/vip', params, opts);
}

/**
 * 获取继续播放信息（对应手机版首页「继续播放」入口）
 * 接口：/lastest/songs/listen，需登录；返回最后设备的播放记录
 */
export async function continuePlayInfo(platform, pagesize = 30, opts = {}) {
  const body = await callApi('/lastest/songs/listen', { pagesize }, { platform, nocache: true, ...opts });
  const data = body?.data ?? body ?? {};
  const songs = songsOf(body, ['songs', 'song_list', 'list', 'info', 'audio_list', 'data']);
  return {
    songs,
    device: data.device_name || data.dev_name || data.device || '',
    deviceType: data.device_type || data.source || '',
    name: data.playlist_name || data.name || data.title || '',
    playTime: data.play_time || data.last_play_time || 0,
    updatedAt: data.update_time || data.lasttime || 0,
    raw: data,
  };
}
