<template>
	<div class="foot">
		<div class="content">
			<div class="btn" @click="changeImage" :class="{ active: btn1 }">历史影像</div>
			<div class="btn" @click="changeCurtain" :class="{ active: btn2 }">拉帘对比</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { industrialParkStore } from '@/store/modules/industrialPark'
import Bus from '@/utils/eventbus'

const IPStore = industrialParkStore()

const btn1 = ref(IPStore.showImage)
const btn2 = ref(false)

const changeImage = () => {
	btn1.value = true
	btn2.value = false
	IPStore.setShowImage(true)
	IPStore.setOpen(true)

	//
	Bus.$emit('removeSwipe')
	Bus.$emit('SwipeDataVisible', false)
}

const changeCurtain = () => {
	btn2.value = true
	btn1.value = false
	IPStore.setShowImage(false)
	IPStore.setOpen(false)

	//
	Bus.$emit('swipe')
	Bus.$emit('SwipeDataVisible', true)
}

// onMounted(changeCurtain)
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
