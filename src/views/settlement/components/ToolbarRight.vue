<template>
	<div class="tool-bar">
		<div class="region tool-bar-item">
			<FunctionBox align="center">
				<SystemCheckBox :active="active" @click="showCheckBox">显隐图层</SystemCheckBox>
			</FunctionBox>
		</div>
	</div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount } from 'vue'
import FunctionBox from '@/components/FunctionBox.vue'
import SystemCheckBox from '@/components/SystemCheckBox.vue'

defineProps({
	active: {
		type: Boolean,
		default: true,
	},
})
const emit = defineEmits(['changeVisible'])
const showCheckBox = () => {
	emit('changeVisible')
}

onMounted(() => {})
onBeforeUnmount(() => {})
</script>

<style lang="scss" scoped>
.tool-bar {
	position: absolute;
	top: 110px;
	right: 25px;
	width: 110px;
	height: calc(100% - 160px);
	overflow-y: auto;
	overflow-x: hidden;
	z-index: 1;
	user-select: none;
}
.tool-bar-item {
	margin-bottom: 13px;
	width: 100%;
	.function-box {
		background-image: url(@/assets/images/atmosphereParams.png);
		padding: 6px !important;
		:deep(.content) {
			width: 100%;
			padding-top: 0px;
			.check-box {
				.check {
					margin-bottom: 0;
				}
			}
			button {
				margin-bottom: 10px;
				font-size: 12px;
			}
		}
		:deep(.n-slider .n-slider-rail .n-slider-rail__fill) {
			background-color: #00e6ff !important;
		}
	}
}
</style>
