<template>
	<div class="foot">
		<div class="content">
			<div class="btn" @click="changeImage" :class="{ active: btn1 }">历史影像</div>
			<div class="btn" @click="changeCurtain" :class="{ active: btn2 }">拉帘对比</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { nanhaiStore } from '@/store/modules/nanhai'
import Bus from '@/utils/eventbus'

const NHStore = nanhaiStore()

const btn1 = ref(NHStore.showImage)
const btn2 = ref(false)

const changeImage = () => {
	btn1.value = true
	btn2.value = false
	NHStore.setShowImage(true)
	NHStore.setOpen(true)

	//
	Bus.$emit('removeSwipe')
	Bus.$emit('SwipeDataVisible', false)
}

const changeCurtain = () => {
	btn2.value = true
	btn1.value = false
	NHStore.setShowImage(false)
	NHStore.setOpen(false)

	//
	Bus.$emit('swipe')
	Bus.$emit('SwipeDataVisible', true)
}
</script>

<style lang="scss" scoped>
.foot {
	position: fixed;
	left: 50%;
	width: 100%;
	bottom: 15px;
	height: 68px;
	width: 1530px;
	transform: translateX(-50%);
	background: url(@/assets/ecology/foot.png) no-repeat;
	background-size: cover;

	.content {
		position: absolute;
		left: 50.55%;
		bottom: 20px;
		width: 263px;
		height: 28px;
		display: flex;
		align-items: center;
		transform: translateX(-50%);
		.btn {
			width: 133px;
			height: 28px;
			line-height: 28px;
			font-size: 12px;
			background: url(@/assets/ecology/foot-button.png) no-repeat;
			background-size: contain;
			text-align: center;
			color: #fff;
			margin-right: 17px;
			cursor: pointer;

			&:hover {
				background-image: url(@/assets/ecology/foot-button-active.png);
			}
		}

		.active {
			background-image: url(@/assets/ecology/foot-button-active.png);
		}
	}
}
</style>
