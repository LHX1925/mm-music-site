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
  flex: none;
  isolation: isolate;
}
.pendant-img {
  position: absolute;
  inset: -24%;
  width: 148%;
  height: 148%;
  object-fit: contain;
  pointer-events: none;
  z-index: 3;
  user-select: none;
}
</style>
