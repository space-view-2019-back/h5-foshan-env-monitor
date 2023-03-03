<template>
	<span></span>
</template>

<script lang="ts" setup>
import { onMounted, ref, onUnmounted } from 'vue'
import TimeLine from './CesiumTimeLine/index.js'
import ClockTime, { getNewTime, getTime, setStartTime } from '@/utils/clock'
import { timeStore } from '@/store/modules/time'
import EvenBus from '@/utils/eventbus'

const clockStore = timeStore()
let timer: any
onMounted(() => {
	initTimeline()
	EvenBus.$on('hoursChange', () => {
		onHoursChange()
		clockStore.setTimeType('system')
	})
	EvenBus.$on('resetTime', () => {
		onHoursChange()
		clockStore.setTimeType('system')
	})
	EvenBus.$on('setCurrentTime', (time: number) => {
		clockStore.setTimeType('user')
		onSetCurrentTime(time)
	})
	EvenBus.$on('setStartTime', (time: number[]) => {
		// 停止时间大于北京时间则停止后续的时间条数据刷新
		const [start, end] = time
		if (end < Date.now()) {
			clockStore.setRefreshTime({ time: end, index: 1 })
		}

		clockStore.setTimeLine({ start: time[0], end: time[1] })

		onSetStartTime(time)
	})

	EvenBus.$on('syncCallback', () => {
		const { start, end } = clockStore.timeLine
		onSetStartTime([start, end], clockStore.timeLine.currentTime)
	})
})

onUnmounted(() => {
	EvenBus.$off('hoursChange')
	EvenBus.$off('resetTime')
	EvenBus.$off('setCurrentTime')
	EvenBus.$off('setStartTime')
	EvenBus.$off('syncCallback')
	timeline.value = null
	window.Timeline = null
})

// 设置新的开始时间
const onSetStartTime = (time: number[], currentTime?: number | undefined) => {
	const newTime = setStartTime(time, currentTime)
	initTimeline(newTime)
	EvenBus.$emit('changeTime', newTime)
}

const onSetCurrentTime = (time: number) => {
	const newTime = getNewTime(time)
	initTimeline(newTime)
	EvenBus.$emit('changeTime', newTime)
}

const onHoursChange = () => {
	const newTime = getNewTime()
	clockStore.currentDateTime = new Date()
	initTimeline(newTime)
	EvenBus.$emit('changeTime', newTime)
}

const timeline = ref()
const initTimeline = (date?: any) => {
	try {
		const container = document.getElementById('footer-timeLine') as HTMLElement
		// Timeline
		const timelineContainer = document.createElement('div')
		timelineContainer.className = 'cesium-viewer-timelineContainer'
		container.appendChild(timelineContainer)
		// @ts-ignore
		timeline.value = new TimeLine(timelineContainer, date ? date : ClockTime)
		// @ts-ignore
		timeline.value.addEventListener('settime', onTimelineScrubfunction, false)

		const time = getTime()
	} catch (error) {
		setTimeout(() => {
			initTimeline()
			console.log('error: initTimeline')
		}, 1000)
	}
	// timeline.value.zoomTo(time.startTime, ClockTime.stopTime)
}

function onTimelineScrubfunction(e: any) {
	const clock = e.clock
	clock.currentTime = e.timeJulian
	clock.shouldAnimate = false
	clearTimeout(timer)
	timer = setTimeout(() => {
		clockStore.currentDateTime = new Date(e.timeJulian.toString())
	}, 300)
}
</script>

<style lang="scss" scoped>
.time-line {
	position: absolute;
	bottom: 0;
	left: 0;
	width: 100%;
	height: 84px;
	background-color: #ffffff;
}
</style>
