<template>
	<div class="animation">
		<div class="select-date" @click="showDatePicker">
			<NDatePicker
				v-model:value="selectDate"
				type="daterange"
				id="datePicker"
				@change="dateChange"
			/>
		</div>
		<!-- <div class="shift-down" @click="shiftDown"></div> -->
		<div class="pause" @click="playOrPause" :class="{ play: isPlay }"></div>
		<!-- <div class="quicken" @click="quicken"></div> -->
		<div class="reset" @click="resetTime"></div>
	</div>
</template>

<script lang="ts" setup>
import { onMounted, ref, onUnmounted, watch, defineEmits } from 'vue'
import { NDatePicker } from 'naive-ui'
import Animation from './CesiumTimeLine/Animation.js'
import JulianDate from '@/components/CesiumTimeLine/JulianDate'
import AnimationViewModel from './CesiumTimeLine/AnimationViewModel.js'
import ClockViewModel from './CesiumTimeLine/ClockViewModel.js'
import MyClock from '../utils/clock'
import EvenBus from '@/utils/eventbus'
import { timeStore } from '@/store/modules/time'
import { useDataPicker } from '@/hooks/useDatePicker'

const clockStore = timeStore()
let clockModel = MyClock

const animation = ref()
const clockViewModel = ref()
const usePicker = useDataPicker()

const Emits = defineEmits(['changeTime'])

const selectDate = ref()
watch([() => selectDate.value], () => {
	EvenBus.$emit('setStartTime', selectDate.value)
	//时间指针默认在开始位置
	clockStore.currentDateTime = new Date(selectDate.value[0])
})

const showDatePicker = () => {
	const ipt = document.getElementById('datePicker')?.getElementsByTagName('input')
	try {
		const [startTime, endTime] = [...(ipt as any)]
		startTime.click()
		usePicker()
	} catch (error) {
		console.log(error)
	}
}

const dateChange = (data) => {
	// console.log(data, 'data')
}

let changeTimeAnimationFrame = 0
EvenBus.$on('changeTime', (newTime: any) => {
	window.cancelAnimationFrame(changeTimeAnimationFrame)
	clockModel = newTime
	init()
	hideDom()
	function tick() {
		clockModel.tick()
		changeTimeAnimationFrame = requestAnimationFrame(tick)
	}
	changeTimeAnimationFrame = requestAnimationFrame(tick)
})

// 注销事件
onUnmounted(() => {
	window.cancelAnimationFrame(changeTimeAnimationFrame)
	EvenBus.$off('changeTime')
})

// 减速
const shiftDown = (): void => {
	clockViewModel.value.multiplier /= 2
}

// 加速
const quicken = (): void => {
	clockViewModel.value.multiplier *= 2
}

// 重置时间
const resetTime = (): void => {
	clockStore.reset()
	clockModel.currentTime = JulianDate.fromIso8601(new Date().toISOString())
	EvenBus.$emit('resetTime')
	isPlay.value = false
}

// 开始或暂停
const isPlay = ref(false)
const playOrPause = (): void => {
	isPlay.value = !isPlay.value
	clockModel.shouldAnimate = isPlay.value
	clockStore.isPlay = isPlay.value
}

// 隐藏时间dom元素
const hideDom = () => {
	const animationContainerAll = document.querySelectorAll(
		'.cesium-viewer-animationContainer'
	) as NodeList
	animationContainerAll.forEach((node) => {
		;(node as HTMLElement).style.display = 'none'
	})

	// 隐藏时间选择框
	const datePicker = document.querySelector(' #datePicker .n-input') as HTMLElement
	datePicker.style.opacity = '0'
	datePicker.style.height = '0'
	datePicker.style.width = '0'
}

// 初始化
const init = () => {
	const container = document.getElementById('EnvMonitor') as HTMLElement
	const animationContainer = document.createElement('div')
	animationContainer.className = 'cesium-viewer-animationContainer'
	container.appendChild(animationContainer)

	clockViewModel.value = new ClockViewModel(clockModel)

	animation.value = new Animation(animationContainer, new AnimationViewModel(clockViewModel.value))

	clockViewModel.value.multiplier *= 1440 // 3600 / 2.5 表示每2.5秒跑一个小时
}

let tickAnimationFrame = 0
onMounted(() => {
	window.cancelAnimationFrame(tickAnimationFrame)
	init()
	// 时间控件
	hideDom()
	function tick() {
		clockModel.tick()
		tickAnimationFrame = requestAnimationFrame(tick)
	}
	tickAnimationFrame = requestAnimationFrame(tick)
})

// 注销事件
onUnmounted(() => {
	window.cancelAnimationFrame(tickAnimationFrame)
})
</script>

<style lang="scss" scoped>
.animation {
	display: flex;
	align-items: center;
	position: absolute;
	bottom: 0;
	left: 20px;
	width: 151px;
	height: 34px;
	z-index: 100;

	.select-date {
		position: relative;
		cursor: pointer;
		margin-right: 25px;
		width: 16px;
		height: 16px;
		background: url(@/assets/images/date.png) no-repeat;
		background-size: 100% 100%;

		#datePicker {
			position: absolute;
			top: -100%;

			:v-deep(input) {
				height: 0 !important;
				visibility: hidden !important;
			}
			::v-deep(.n-input-wrapper) {
				height: 0 !important;
			}
			::v-deep(.n-input__suffix) {
				display: none;
			}
		}
	}
	.shift-down,
	.play,
	.quicken,
	.pause,
	.reset {
		cursor: pointer;
		margin-right: 8px;
		width: 18px;
		height: 18px;
	}
	.shift-down {
		background: url(@/assets/images/shift-down.png) no-repeat;
		background-size: 100% 100%;
	}

	.quicken {
		background: url(@/assets/images/quicken.png) no-repeat;
		background-size: 100% 100%;
	}
	.reset {
		background: url(@/assets/images/reset.png) no-repeat;
		background-size: 100% 100%;
	}
	.pause {
		margin-right: 18px;
		background: url(@/assets/images/pause.png) no-repeat;
		background-size: 100% 100%;
	}
	.play {
		background: url(@/assets/images/play.png) no-repeat;
		background-size: 100% 100%;
	}
}
</style>

<style lang="scss">
.hideMonth {
	height: 0;
	overflow: hidden;
}

.showMonth {
	height: auto;
	overflow: auto;
}
.month-year-mask {
	position: relative !important;
	&::before {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		z-index: 1000;
		border: 1px solid red;
	}
}
</style>
