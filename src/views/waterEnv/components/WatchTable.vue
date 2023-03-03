<template>
	<div class="watchTable">
		<div class="item">测点名称：滩子口</div>
		<div class="item">具体位置：綦江区职教中心培训楼楼顶</div>
		<div class="item">所属区域：城区</div>
		<div class="item">所属功能区域：2级</div>
		<div class="item">相对高度：15m</div>
		<div class="item">海拔高度：285m</div>
		<div class="item">测点经度：E106.647916</div>
		<div class="item">测点维度：N29.024436</div>
	</div>
</template>

<script setup lang="ts">
const data = {
	key1: '滩子口',
	key2: '綦江区职教中心培训楼楼顶',
	key3: '城区',
	key4: '2级',
	key5: '15m',
	key6: '285m',
	key7: 'E106.647916',
	key8: 'N29.024436',
}
</script>

<style lang="scss" scoped>
.watchTable {
  padding: 25px 48px;
	font-size: 16px;
	color: rgba(153, 179, 200, 1);
  background-color: rgba(14, 32, 51, 1);
  .item {
    margin-bottom: 21px;
  }
}
</style>
