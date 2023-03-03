<template>
	<div class="month-bar">
		<div class="operation">
			<div class="select-date" @click="showDatePicker">
				<NDatePicker v-model:value="selectDate" type="month" id="datePicker" />
			</div>
			<div class="pause" @click="playOrPause" :class="{ play: isPlay }"></div>
		</div>
		<div class="time-line">
			<div class="left" @click="setIndex(dateIndex - 1)"></div>
			<div class="line">
				<div
					class="item"
					v-for="(item, index) in props.data"
					:key="index"
					:class="[{ end: index > maxLength - 2 }, `item-${index}`]"
				>
					<div class="round" @click="setIndex(index)"></div>
					<div class="round-line" v-if="index < maxLength - 1"></div>
					<div class="text" @click="setIndex(index)">{{ item.sj.split(' ')[0] }}</div>
				</div>

				<!-- 当前指向圆点  -->
				<div class="currentRound" :style="{ left: left + 'px' }" />
			</div>
			<div class="right" @click="setIndex(dateIndex + 1)"></div>
		</div>
	</div>
</template>

<script setup lang="ts">
import {
	onMounted,
	ref,
	onUnmounted,
	defineProps,
	withDefaults,
	computed,
	watch,
	defineEmits,
} from 'vue'
import { NDatePicker } from 'naive-ui'
import { getWaterTimeListModal } from '@/api/waterEnv/modal/basicModal'
import Bus from '@/utils/eventbus'

type PropsType = {
	data: getWaterTimeListModal[]
}

const props = withDefaults(defineProps<PropsType>(), {
	data: [],
})

const Emits = defineEmits(['changTime'])

// 日期选择
const selectDate = ref()
// 指标
const dateIndex = ref(0)
// 最大长度
const maxLength = ref()
// 元素宽度
const itemWidth = ref(0)

const left = computed(() => {
	return itemWidth.value * dateIndex.value
})
watch([() => props.data], () => {
	maxLength.value = props.data.length
	setIndex(maxLength.value - 1)
})

const setIndex = (target: number) => {
	if (target < 0 || Number.isNaN(target)) return
	if (target > maxLength.value - 1) return
	if (!itemWidth.value) getItemWidth()
	dateIndex.value = target
	toTarget()
	Emits('changTime', props.data[dateIndex.value].label)
	Bus.$emit('selectHistory', props.data[dateIndex.value].label)
}

// 开始或暂停
const isPlay = ref(false)
let timer: any
const playOrPause = (): void => {
	isPlay.value = !isPlay.value
	if (isPlay.value) {
		timer = setInterval(() => {
			if (dateIndex.value >= maxLength.value - 1 || maxLength.value === 1 || !maxLength.value) {
				clearInterval(timer)
				isPlay.value = false
				setIndex(0)
				return
			}
			setIndex(dateIndex.value + 1)
		}, 1000)
		return
	}
	clearInterval(timer)
}

const showDatePicker = () => {
	const ipt = document.getElementById('datePicker')?.getElementsByTagName('input')
	try {
		const [startTime, endTime] = [...(ipt as any)]
		startTime.click()
	} catch (error) {
		console.log(error)
	}
}
// 隐藏dom元素
const hideDom = () => {
	const animationContainerAll = document.querySelectorAll(
		'.cesium-viewer-animationContainer'
	) as NodeList
	animationContainerAll.forEach((node) => {
		;(node as HTMLElement).style.display = 'none'
	})
}

// 获取目前每个节点有多大
const getItemWidth = () => {
	itemWidth.value = document.querySelector('.item')?.getBoundingClientRect().width || 0
	if (!itemWidth.value) {
		setTimeout(() => {
			getItemWidth()
		}, 10)
	}
}

const getDate = (time: string) => {
	const timeArr = time.split('~')
	if (timeArr.length) {
		let str: string = ''
		timeArr.forEach((item, index) => {
			const times = item.split('-')
			str += `${times[0]}年${times[1]}月 ${index ? '' : ' - '}`
		})
		return str
	}
	const times = time.split('-')
	return `${times[0]}年${times[1]}月`
}

const toTarget = () => {
	// 判断是否有滚动条
	const timeBox: HTMLElement = document.querySelector('.time-line') as HTMLElement
	const line: HTMLElement = document.querySelector(`.time-line .line `) as HTMLElement

	setTimeout(() => {
		try {
			const lastItem: HTMLElement = document.querySelector(
				`.time-line .line .item-${props.data.length - 1}`
			) as HTMLElement
			const scrollWidth = lastItem.offsetLeft - timeBox.clientWidth

			const compensate = props.data.length / 2 > dateIndex.value ? -50 : 50

			const target =
				(scrollWidth / (props.data.length - 1)) * dateIndex.value + itemWidth.value + compensate

			line.scrollTo(target, 0)
		} catch (error) {
			toTarget()
		}
	}, 500)
}

onMounted(() => {
	hideDom()
	getItemWidth()
	toTarget()
})
</script>

<style lang="scss" scoped>
$BaseHeight: 56px;
.month-bar {
	position: fixed;
	bottom: 20px;
	left: 50%;
	height: 50px;
	display: flex;
	flex-wrap: nowrap;
	align-items: center;
	transform: translateX(-50%);
	z-index: 111;

	.operation {
		display: flex;
		align-items: center;
		margin-bottom: 10px;
		justify-content: space-between;
		width: 56px;
		height: 100%;
		margin-right: 15px;

		.select-date {
			position: relative;
			cursor: pointer;
			width: 16px;
			height: 16px;
			margin-right: 17px;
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

		.pause {
			cursor: pointer;
			width: 19px;
			height: 19px;
		}
		.pause {
			background: url(@/assets/images/pause.png) no-repeat;
			background-size: 100% 100%;
		}
		.play {
			background: url(@/assets/images/play.png) no-repeat;
			background-size: 100% 100%;
		}
	}
	.time-line {
		display: flex;
		align-items: center;
		flex: 1;
		.left {
			margin-bottom: 10px;
			width: 16px;
			height: 16px;
			background: url(@/assets/imagesWater/left.png);
			background-size: cover;
			cursor: pointer;
		}
		.right {
			margin-bottom: 10px;
			width: 16px;
			height: 16px;
			background: url(@/assets/imagesWater/right.png);
			background-size: cover;
			cursor: pointer;
		}
		.line {
			margin-left: 2px;
			padding-left: 50px;
			position: relative;
			display: flex;
			align-items: center;
			max-width: 950px;
			flex-wrap: nowrap;
			flex: 1;
			overflow-x: auto;
			overflow-y: hidden;

			&::-webkit-scrollbar {
				width: 8px;
				height: 8px;
				background: rgba(11, 29, 58, 0.9);
			}

			&::-webkit-scrollbar-thumb {
				border-radius: 8px;
				background-color: #475a7a;
			}

			.item {
				position: relative;
				display: flex;
				align-items: center;
				min-width: 71px;
				height: $BaseHeight;

				.round {
					width: 10px;
					height: 10px;
					border: 1px solid #448df2;
					border-radius: 50%;
					cursor: pointer;

					&:hover {
						background-color: #fff;
					}
				}
				.round-line {
					flex: 1;
					height: 2px;
					background-color: #448df2;
				}
				.text {
					position: absolute;
					top: 60%;
					left: 0;
					font-size: 12px;
					color: #7c9abd;
					white-space: nowrap;
					transform: translateX(-50%);
					cursor: pointer;
					user-select: none;
					z-index: 999;

					&:hover {
						color: #fff;
					}
				}
			}
			.end {
				width: 16px;
			}
			.currentRound {
				position: absolute;
				top: 50%;
				margin-left: 50px;
				left: 0;
				width: 10px;
				height: 10px;
				border-radius: 50%;
				transform: translateY(-50%);
				background-color: #fff;
				transition: all 0.3s;
			}
		}
	}
}
</style>
