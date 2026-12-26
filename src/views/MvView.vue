<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { mvStream, videoUrl, mvComment, mvSearch } from '@/api';
import Icon from '@/components/common/Icon.vue';
import CoverImage from '@/components/common/CoverImage.vue';
import { useAppStore } from '@/stores/app';
import { usePlayerStore } from '@/stores/player';

const route = useRoute();
const router = useRouter();
const app = useAppStore();
const player = usePlayerStore();
const detail = ref(null);
const url = ref('');
const loading = ref(true);
const hash = computed(() => String(route.params.hash || ''));

/** MV 评论（概念版 5.2.7 /mcomment/v1/cmtlist）与 MV 搜索 */
const comments = ref([]);
const hotComments = ref([]);
const commentTotal = ref(0);
const commentLoading = ref(false);
const searchOpen = ref(false);
const searchKw = ref('');
const mvResults = ref([]);
const searchLoading = ref(false);

async function loadComments(key) {
  if (!/^[0-9a-fA-F]{32}$/.test(key)) {
    comments.value = [];
    hotComments.value = [];
    commentTotal.value = 0;
    return;
  }
  commentLoading.value = true;
  try {
    const res = await mvComment(key, 1, 20);
    comments.value = res.list || [];
    hotComments.value = res.hot || [];
    commentTotal.value = res.total || 0;
  } catch {
    comments.value = [];
    hotComments.value = [];
    commentTotal.value = 0;
  } finally {
    commentLoading.value = false;
  }
}

async function doMvSearch() {
  if (!searchKw.value.trim()) return;
  searchLoading.value = true;
  try {
    mvResults.value = (await mvSearch(searchKw.value.trim(), 1, 10)).slice(0, 10);
  } catch {
    mvResults.value = [];
  } finally {
    searchLoading.value = false;
  }
}

function openMv(item) {
  const h = item?.hash || '';
  if (h) router.push(`/mv/${h}`);
}

async function load() {
  loading.value = true;
  url.value = '';
  detail.value = null;
  // 看 MV 时暂停正在播放的歌曲，避免两个声音叠在一起
  if (player.playing) player.pause();
  const key = hash.value;
  if (!key) {
    loading.value = false;
    return;
  }
  try {
    // 32 位十六进制 = 视频 hash，其他当作 video_id 走详情接口
    if (/^[0-9a-fA-F]{32}$/.test(key)) {
      const data = await videoUrl(key, app.platform);
      const item = data?.[key.toLowerCase()] || Object.values(data || {})[0] || {};
      url.value = item.downurl || (Array.isArray(item.backupdownurl) ? item.backupdownurl[0] : '') || '';
      detail.value = item;
    } else {
      const res = await mvStream(key, app.platform);
      url.value = res.url || '';
      detail.value = res.info || null;
    }
  } finally {
    loading.value = false;
  }
  loadComments(key);
}

onMounted(load);
watch(hash, load);
</script>

<template>
  <div class="mv-page page-scroll">
    <div class="player" v-loading="loading">
      <video v-if="url" :src="url" controls autoplay class="video" @play="player.playing && player.pause()" />
      <div v-else class="placeholder">
        <Icon name="mv" :size="38" color="#c2c7d0" />
        <div class="ph-text">该 MV 暂无可用播放地址（可能受版权限制）</div>
      </div>
    </div>
    <div class="info">
      <CoverImage :src="String(detail?.hdpic || detail?.thumb || detail?.imgurl || '').replace('{size}', '400')" :size="92" :radius="8" />
      <div class="meta">
        <h1>{{ detail?.video_name || detail?.mv_name || detail?.name || 'MV' }}</h1>
        <div class="sub">{{ detail?.author_name || detail?.singer || '' }}</div>
        <div class="stats">
          <span>播放 {{ detail?.play_count || detail?.playcount || 0 }}</span>
        </div>
      </div>
    </div>

    <!-- MV 评论与搜索（概念版 5.2.7） -->
    <section class="mv-extra">
      <div class="extra-head">
        <h2>MV 评论 <span v-if="commentTotal" class="cnt">{{ commentTotal }}</span></h2>
        <button class="toggle" @click="searchOpen = !searchOpen">
          <Icon name="search" :size="13" /> 搜索 MV
        </button>
      </div>
      <div v-if="searchOpen" class="mv-search">
        <input v-model="searchKw" placeholder="输入歌名 / 歌手搜索 MV" @keyup.enter="doMvSearch" />
        <button class="go" :disabled="searchLoading" @click="doMvSearch">搜索</button>
        <div v-if="mvResults.length" class="results">
          <button v-for="(m, i) in mvResults" :key="m.hash || i" class="result" @click="openMv(m)">
            <span class="ellipsis">{{ m.name || m.songname || m.MVName || 'MV' }}</span>
            <span class="r-sub ellipsis">{{ m.author_name || m.singer || m.artist || '' }}</span>
          </button>
        </div>
      </div>
      <div v-loading="commentLoading" class="comment-list">
        <template v-if="hotComments.length || comments.length">
          <div v-for="(c, i) in [...hotComments, ...comments]" :key="i" class="comment">
            <span class="c-user">{{ c.user_name || c.nickname || '酷狗用户' }}</span>
            <span class="c-text">{{ c.content || '' }}</span>
            <span class="c-time">{{ c.addtime || '' }}</span>
          </div>
        </template>
        <div v-else class="c-empty">{{ commentLoading ? '加载中…' : '暂无 MV 评论，可点右上角搜索其它 MV' }}</div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.mv-page {
  height: 100%;
  overflow-y: auto;
  padding: 8px 26px 40px;
}
.player {
  width: 100%;
  aspect-ratio: 16 / 9;
  max-height: 62vh;
  background: #0f1115;
  border-radius: 12px;
  overflow: hidden;
  display: grid;
  place-items: center;
}
.video {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #000;
}
.placeholder {
  display: grid;
  place-items: center;
  gap: 10px;
}
.ph-text {
  font-size: 12.5px;
  color: #9aa0ab;
}
.info {
  display: flex;
  gap: 14px;
  margin-top: 18px;
  align-items: center;
}
.meta h1 {
  margin: 0 0 6px;
  font-size: 19px;
  font-weight: 700;
}
.sub {
  font-size: 12px;
  color: var(--kg-text-2);
}
.stats {
  font-size: 11.5px;
  color: var(--kg-text-3);
  margin-top: 6px;
}
.mv-extra {
  margin-top: 26px;
  border-top: 1px solid var(--kg-line);
  padding-top: 16px;
}
.extra-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
.extra-head h2 {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
}
.cnt {
  font-size: 11px;
  font-weight: 500;
  color: var(--kg-text-3);
  margin-left: 4px;
}
.toggle {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 12px;
  border-radius: 14px;
  border: 1px solid var(--kg-line-2);
  background: var(--kg-panel);
  color: var(--kg-text-2);
  font-size: 12px;
}
.mv-search {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.mv-search input {
  flex: 1;
  min-width: 180px;
  height: 30px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid var(--kg-line-2);
  background: var(--kg-panel-2);
  color: var(--kg-text);
  font-size: 12px;
  outline: none;
}
.mv-search .go {
  height: 30px;
  padding: 0 14px;
  border-radius: 8px;
  border: 0;
  background: var(--kg-accent);
  color: #fff;
  font-size: 12px;
}
.results {
  flex-basis: 100%;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.result {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 240px;
  height: 28px;
  padding: 0 10px;
  border-radius: 14px;
  border: 1px solid var(--kg-line);
  background: var(--kg-panel);
  color: var(--kg-text);
  font-size: 11.5px;
}
.r-sub {
  color: var(--kg-text-3);
  max-width: 90px;
}
.comment-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.comment {
  display: flex;
  align-items: baseline;
  gap: 10px;
  padding: 9px 12px;
  border-radius: 8px;
  background: var(--kg-panel-2);
  font-size: 12px;
}
.c-user {
  flex: 0 0 auto;
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--kg-text-2);
  font-weight: 600;
}
.c-text {
  flex: 1;
  min-width: 0;
  color: var(--kg-text);
}
.c-time {
  flex: 0 0 auto;
  font-size: 10.5px;
  color: var(--kg-text-3);
}
.c-empty {
  padding: 16px;
  text-align: center;
  font-size: 12px;
  color: var(--kg-text-3);
}
</style>
