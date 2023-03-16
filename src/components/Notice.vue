<template>
	<div class="notice" v-show="lists.length">
		<div class="remind">
			<img src="@/assets/images/remind.png" alt="" />
			<span class="textLen">实时报警: </span>
		</div>
		<div id="notice-board-wrapper" ref="noticeBoard">
			<ul id="notice-board">
				<li v-for="(item, index) in lists" :key="index">{{ item }}</li>
			</ul>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useWarning } from '@/views/app/hooks/useWarning'
import { timeStore } from '@/store/modules/time'
import { toDate } from '@/utils/Date'
import EventBus from '@/utils/eventbus'

const time = timeStore()
const { showWarning, data } = useWarning(3)

const lists = ref<string[]>([])
const noticeBoard = ref()
let timer: any = null

const init = () => {
	let width: any =
		document.getElementById('notice-board') && document.getElementById('notice-board')?.scrollWidth
	let wrap: any =
		document.getElementById('notice-board-wrapper') &&
		document.getElementById('notice-board-wrapper')?.offsetWidth
	let notice: any = document.getElementById('notice-board')

	if (width > wrap) {
		let speed = 0 // 位移距离
		// 设置位移
		timer = setInterval(function () {
			speed = speed - 1
			// 如果位移超过文字宽度，则回到起点
			if (-speed >= width) {
				speed = wrap
			}
			notice.style.transform = 'translateX(' + speed + 'px)'
		}, 12)

		// 鼠标移入移除的滚动暂停事件
		noticeBoard.value.onmouseover = function () {
			clearInterval(timer)
		}
		noticeBoard.value.onmouseout = function () {
			timer = setInterval(function () {
				speed = speed - 1
				// 如果位移超过文字宽度，则回到起点
				if (-speed >= width) {
					speed = wrap
				}
				notice.style.transform = 'translateX(' + speed + 'px)'
			}, 12)
		}
	} else {
		timer = null
	}
}

// watch([() => data.value], () => {
// 	lists.value = []
// 	lists.value = data.value.records.map((item: any) => {
// 		return item.content
// 	})
// 	setTimeout(() => {
// 		init()
// 	}, 0)
// })

let showWarningTimer: any
watch([() => time.timing], () => {
	showWarning.value = false
	clearInterval(timer)
	clearTimeout(showWarningTimer)
	showWarningTimer = setTimeout(() => {
		showWarning.value = true
	}, 500)
})

onUnmounted(() => {
	clearInterval(timer)
	EventBus.$off('onWSMessage')
})

const getDate = (start: string, end: string) => {
	const time = new Date(end).getTime() - new Date(start).getTime()
	return toDate(time)
}

onMounted(() => {
	EventBus.$on('onWSMessage', (data: any) => {
		try {
			lists.value = data.content.map(
				(item: any) =>
					`${item.content}， 参数峰值为${item.peakValue}，持续时长约为${getDate(
						item.scheduledEndTime,
						item.startTime
					)}，报警时间： ${item.startTime}`
			)
			clearInterval(timer)
			clearTimeout(showWarningTimer)
			showWarningTimer = setTimeout(() => {
				init()
			}, 0)
		} catch (error) {}
	})

	/* ---------------------------------------------------------------------------------- */
	lists.value = [
		'实时报警：南海气象局 PM2.5 浓度值为83.0000 ug/m3，为轻度污染',
		'实时报警：南海气象局 PM10 浓度值为151.0000 ug/m3，为轻度污染，预计将持续至03月01日22:00',
	]
	showWarningTimer = setTimeout(() => {
		init()
	}, 0)
})
</script>

<style lang="scss" scoped>
.notice {
	display: flex;
	align-items: center;
	position: fixed;
	top: 105px;
	left: 55%;
	width: 60%;
	transform: translateX(-50%);
	z-index: 99999;

	.remind {
		display: flex;
		align-items: center;
		img {
			width: 36px;
		}

		span {
			padding-right: 10px;
			font-size: 20px;
			margin-left: 10px;
			color: #fff;
			font-weight: bold;
			font-style: oblique;
			font-family: auto;
			letter-spacing: 6px;
			text-shadow: 0 0 10px #7c6b49, 0 0 20px #7c6b49, 0 0 30px #7c6b49, 0 0 40px #7c6b49;
		}
	}

	#notice-board-wrapper {
		font-size: 14px;
		color: #fff;
		overflow: hidden;
	}
	#notice-board {
		white-space: nowrap;
		li {
			height: 100%;
			list-style: none;
			margin-right: 100px;
			display: inline-block;
		}
	}
}
</style>
