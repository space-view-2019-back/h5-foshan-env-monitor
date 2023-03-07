
<template>
	<div class="InformationBar" :class="{ close: !isOpen }">
		<div class="water-quality">
			<InformationBox
				@openChange="openChange"
				:isOpen="isOpen"
				type="select"
				:value="water.waterParam.label"
				:options="water.waterParamOptions"
				@selectChange="water.setWaterParam"
			>
				<template #title>
					<div>水质详情</div>
				</template>
				<div class="content">
					<Category v-if="isOpen" />
					<div v-else class="min-box">
						<div class="title">类别</div>
						<div class="name">IV类</div>
						<div class="number">4.2</div>
					</div>
				</div>
			</InformationBox>
		</div>

		<div class="parameters-trend">
			<InformationBox @openChange="openChange" :isOpen="isOpen" type="daterange">
				<template #title>
					<div class="title">
						水质参数趋势（{{ water.currentIndex.label }}）
						<Select :options="water.waterParamOptions" :value="paramValue" class="select" @change="water.setWaterParam">{{
							water.waterParam.label
						}}</Select>
					</div>
				</template>
				<div class="content">
					<LineChart :is-open="isOpen" type="water" :data="lineData" />
				</div>
			</InformationBox>
		</div>

		<div class="water-quality-category">
			<InformationBox
				@openChange="openChange"
				:isOpen="isOpen"
				@month-change="changeStatisticsTIme"
				type="month"
			>
				<template #title>
					<div>水质类别（{{ water.currentIndex.label }}）</div>
				</template>
				<div class="content">
					<PieChart :is-open="isOpen" :data="PieData" idIndex="1">
						<div class="statistics" @click="checkoutType">
							<img src="@/assets/imagesWater/checkout.png" alt="切换" /> {{ water.statisticsType }}
						</div>
					</PieChart>
					<PieChart :is-open="isOpen" :data="PieData" idIndex="2">
						<div class="statistics">水库统计</div>
					</PieChart>
				</div>
			</InformationBox>
		</div>

		<div class="ranking">
			<InformationBox
				@openChange="openChange"
				@date-change="rankingTimeChange"
				:isOpen="isOpen"
				type="date"
			>
				<template #title>
					<div>水质参数排名（{{ water.currentIndex.label }}）</div>
				</template>
				<div class="content">
					<div class="btns">
						<Button
							size="medium"
							@click="setRankingType('街镇')"
							:active="water.rankingType === '街镇'"
							>街镇</Button
						>
						<Button
							size="medium"
							@click="setRankingType('断面')"
							:active="water.rankingType === '断面'"
							>断面</Button
						>
						<Button
							size="medium"
							v-if="isOpen"
							@click="setRankingType('水库')"
							:active="water.rankingType === '水库'"
							>水库</Button
						>
						<Button
							size="medium"
							v-if="isOpen"
							@click="setRankingType('重点企业排名')"
							:active="water.rankingType === '重点企业排名'"
							>重点企业排名</Button
						>
					</div>
					<div class="table" :style="{ height: surplusHeight }">
						<RankingTable :is-open="isOpen" />
					</div>
				</div>
			</InformationBox>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted } from 'vue'
import InformationBox from '@/components/InformationBox.vue'
import Category from './Category.vue'
import LineChart from '@/components/LineChart.vue'
import RankingTable from './RankingTable.vue'
import PieChart from '@/components/PieChart.vue'
import Button from '@/components/InformationButton.vue'
import { timeStore } from '@/store/modules/time'
import { waterStore } from '@/store/modules/water'
import { asyncData } from '@/store/modules/asyncData'
import { useGetPicData, useGetWaterParamData } from '../hooks/index'
import { defaultParamValue } from '@/config/index'
import { useGetHeight } from '@/hooks/height'
import Select from '@/components/Select.vue'

const time = timeStore()
const water = waterStore()

const lineData = ref()

const paramValue = ref(defaultParamValue)
useGetWaterParamData({ save: true })

onMounted(() => {
	lineData.value = {
		time: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
		value: [120, 132, 101, 134, 90, 230, 200, 300, 120],
		type: 'month',
	}
})

setTimeout(() => {
	time.setCurrentDate('2022-11-03')
	time.setCurrentTime('08:00:00')
}, 1)

//
const PieData = useGetPicData()

const showModal = ref<boolean>(false)
const isOpen = ref<boolean>(true)
const showInfo = () => {
	console.log('showInfo')
	showModal.value = true
}

const openChange = (open: boolean) => {
	isOpen.value = !open
	water.setOpen(isOpen.value)
}

const rankingTimeChange = (time: string) => {
	water.setRankingTime(time)
}

const changeStatisticsTIme = (time: string) => {
	water.setStatisticsTime(time)
}

onMounted(() => {
	changeStatisticsTIme('2022-08-01')
})
onUnmounted(() => {
	water.setStatisticsTime('')
})

const checkoutType = () => {
	const type = water.statisticsType === '街镇统计' ? '断面统计' : '街镇统计'
	water.setStatisticsType(type)
}

const setRankingType = (type: string) => {
	water.setRankingType(type)
}

const container = '.water'
const parent = '.InformationBar'
const boxClass = [
	'.water-quality',
	'.parameters-trend',
	'.water-quality-category',
	'.ranking .head',
	'.ranking .btns',
	'.ranking .btns',
	'.ranking .btns',
]

const surplusHeight = useGetHeight(container, parent, boxClass)
</script>

<style lang="scss" scoped>
.InformationBar {
	position: absolute;
	top: 78px;
	left: 25px;
	bottom: 36px;
	width: 434.5px;
	padding-right: 20px;
	// background-color: rgba($color: #000000, $alpha: 1);
	overflow-y: scroll;
	overflow-x: hidden;
	transition: all 0.2s;
	user-select: none;
	z-index: 2;

	&::-webkit-scrollbar {
		width: 10px;
		/*高宽分别对应横竖滚动条的尺寸*/
		height: 10px;
	}

	&::-webkit-scrollbar-thumb {
		border-radius: 10px;
		// -webkit-box-shadow: inset 0 0 5px rgba(0, 0, 0, 0.2);
		// background: rgba(25, 49, 94, 0.6);
	}

	.water-quality {
		.content {
			margin: 0 auto;
			margin-top: 6px;
			width: 390px;
			height: 180px;
			// background: url(@/assets/imagesWater/water-info/bg.png);
			background: rgba($color: #0c263b, $alpha: 0.48);
			background-size: 100% 100%;
		}
	}

	.water-quality-category {
		margin-top: 11px !important;

		.content {
			margin: 0 auto;
			margin-top: 9px;
			width: 404.81px;
			height: 200.83px;
			// background: url(@/assets/imagesWater/water-info/bg.png);
			background: rgba($color: #0c263b, $alpha: 0.48);
			background-size: 100% 100%;

			.statistics {
				position: absolute;
				left: 50%;
				top: -5px;
				width: 80px;
				height: 18px;
				font-size: 12px;
				line-height: 18px;
				transform: translateX(-30%);
				color: #fff;
				cursor: pointer;
				user-select: none;
				z-index: 111;

				img {
					width: 11px;
					height: 11px;
				}
			}
		}
	}

	.parameters-trend {
		margin-top: 10px !important;
		display: flex;
		height: 206px;

		.title {
			position: relative;
			display: flex;
			::v-deep(.select) {
				position: relative;
				line-height: 35px;
				display: flex;
				z-index: 9999;
			}
		}

		.content {
			margin-top: 10px;
			height: 162px;
			width: 100%;

			::v-deep(#chart-box) {
				height: 100%;
				width: 100%;
			}

			::v-deep(#water) {
				width: 404.81px;
				height: 100%;
			}
		}
	}

	.ranking {
		margin-top: 10px !important;

		.content {
			margin-top: 5px;
			width: 408px;
			height: 182px;

			::v-deep(.vxe-body--column) {
				height: 29px !important;
				line-height: 29px !important;
				.vxe-cell {
					max-height: 29px !important;
				}
			}

			::v-deep(.vxe-header--column) {
				height: 29px !important;
				line-height: 29px !important;
			}

			.btns {
				margin-bottom: 6px;

				button {
					border-width: 1px;
					margin-right: 3px;
				}
			}

			.table {
				height: 100%;
			}
		}
	}
}

.close {
	width: 237px;

	transition: all 0.2s;

	.water-quality {
		height: 160px;
		.content {
			margin: 0;
			margin-top: 7px;
			margin-left: 37px;
			width: 174px;
			height: 123px;
			text-align: center;
			color: #fff;
		}

		.min-box {
			padding-top: 4px;
			width: 100%;
			height: 100%;
			font-size: 17px;
			font-weight: 600;

			.name,
			.number {
				color: #ffc300;
				font-size: 26px;
			}
		}
	}

	.water-quality-category {
		margin-top: 23px !important;
		margin-bottom: 8px;
		height: 215px;
		.content {
			margin: 0;
			margin-top: 7px;
			margin-left: 37px;
			width: 189px;
			height: 155px;
			.statistics {
				top: 10px;
			}
		}
	}

	.parameters-trend {
		margin-top: 0;
		height: 146px;
		.content {
			margin: 0;
			margin-top: 17px;
			margin-left: 37px;
			width: 154px;
			height: 98px;

			::v-deep(#min-chart) {
				width: 100%;
				height: 100%;
			}
		}
	}

	.ranking {
		margin-top: 19px;
		height: 392px;

		.content {
			margin: 0;
			margin-top: 7px;
			margin-left: 37px;
			width: 161px;
			height: 354px;

			.btns {
				display: flex;
				justify-content: center;

				button {
					min-width: 70px;
				}
			}
		}
	}

	.water-quality,
	.water-quality-category,
	.parameters-trend,
	.ranking {
		position: relative;
		&::after {
			position: absolute;
			content: '';
			top: 34px;
			left: 17px;
			height: 100%;
			border-left: 1px solid rgba(14, 48, 91, 1);
			box-shadow: 0px 0px 12px 0px rgba(63, 145, 216, 1);
		}
	}

	.ranking {
		&::after {
			height: calc(100% - 37px);
		}
	}
}
</style>
