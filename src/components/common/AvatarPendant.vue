<script setup>
/**
 * 头像挂饰层：把概念版 5.2.7 逆向接口返回的头像框（dynamic 优先、url 兜底）
 * 叠加到用户头像外圈，尺寸相对父容器自适应。
 */
defineProps({
  url: { type: String, default: '' },
  name: { type: String, default: '' },
});
</script>

<template>
  <span class="avatar-pendant" :class="{ 'has-pendant': Boolean(url) }" :title="url ? `头像挂饰 · ${name || '已佩戴'}` : ''">
    <slot />
    <img v-if="url" class="pendant-img" :src="url" :alt="name || '头像挂饰'" draggable="false" />
  </span>
</template>

<style scoped>
.avatar-pendant {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  line-height: 0;
  vertical-align: middle;
  isolation: isolate;
}
/*
 * 酷狗挂饰素材统一为 200×200 画布，但透明圆孔并不在画布正中心
 * （实测常见挂饰圆孔中心约在 x=49.5%、y=57%，直径约 126/200）。
 * 之前直接按画布居中叠放，导致圆环整体偏下、和头像不同心。
 * 这里按「圆孔中心对齐头像中心」定位，并放大到 157% 让孔径与头像直径一致。
 */
.pendant-img {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 157%;
  height: 157%;
  transform: translate(-49.6%, -58%);
  object-fit: contain;
  pointer-events: none;
  z-index: 3;
  user-select: none;
}
</style>
