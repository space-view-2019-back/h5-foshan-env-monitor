<template>
	<div class="InformationBar" :class="{ close: !isOpen }">
		<div class="currentWeather">
			<CurrentWeather />
		</div>
		<div class="weather">
			<InformationBox
				@openChange="openChange"
				:isOpen="isOpen"
				@monthChange="weatherTimeChange"
				type="select"
				:options="monitorOptions"
				:value="monitor"
			>
				<template #title>
					<div>关键大气参数</div>
				</template>
				<div class="container">
					<div class="content" :class="{ close: !isOpen, loading: store.weatherIndexLoading }">
						<div class="index">
							<div class="select" v-if="isOpen">
								<Select
									:options="airData.options"
									@change="selectChange"
									filed="0"
									:value="airData.index[0].label"
									:disabled="[`${airData.index[0].value}`]"
								>
									<div class="name">{{ airData.index[0].label.replaceAll('_', '.') }}</div>
								</Select>
							</div>
							<div class="number">
								{{ indexData.find((i) => i.name === airData.index[0].label)?.value || '00.00' }}
							</div>
							<!-- <div class="number">{{ airData.index[0].value }}</div> -->
							<div class="info">
								质量等级 <span>{{ airData.index[0].level }}</span>
							</div>
						</div>
						<div class="split-line" v-if="isOpen"></div>
						<div class="index">
							<div class="select" v-if="isOpen">
								<Select
									:options="airData.options"
									@change="selectChange"
									filed="1"
									:value="airData.index[1].label"
									:disabled="[`${airData.index[1].value}`]"
								>
									<div class="name">{{ airData.index[1].label.replaceAll('_', '.') }}</div>
								</Select>
							</div>
							<!-- <div class="number">{{ airData.index[1].value }}</div> -->
							<div class="number">
								{{ indexData.find((i) => i.name === airData.index[1].label)?.value || '00.00' }}
							</div>
							<div class="info textLen">
								质量等级 <span>{{ airData.index[1].level }}</span>
							</div>
						</div>
					</div>
				</div>
			</InformationBox>
		</div>

		<div class="trend">
			<InformationBox
				@openChange="openChange"
				@changeConvenient="changeConvenient"
				:isOpen="isOpen"
				type="convenient"
			>
				<template #title>
					<div>大气参数趋势（{{ layersStore.currentAirNode?.name }}）</div>
				</template>
				<div class="container">
					<div class="trend-content content">
						<div class="btns" v-if="isOpen">
							<div class="dateType">
								<Select :options="dateTypes" @change="changeDateType">
									<div class="trend-type textLen">{{ dateType }}</div>
								</Select>
							</div>
						</div>
						<div class="char">
							<LineChart :isOpen="isOpen" :data="lineCharData" />
						</div>
					</div>
				</div>
			</InformationBox>
		</div>

		<div class="ranking">
			<InformationBox @openChange="openChange" :isOpen="isOpen" type="datetimerange">
				<template #title>
					<div>大气参数排名（{{ layersStore.currentAirNode?.name }}）</div>
				</template>
				<div class="trend-content content">
					<div class="btns">
						<div
							v-for="(item, index) in store.rankingOptions"
							:key="index"
							:class="{ prohibit: item.prohibit }"
						>
							<Button
								size="medium"
								@click="setCurrentType(item.label)"
								:active="store.rankingType === item.label"
								class="btn"
								v-if="item.close || isOpen"
								>{{ item.label }}</Button
							>
						</div>
					</div>
					<div class="table" id="char" :style="{ height: surplusHeight }">
						<RankingTable :is-open="isOpen" />
					</div>
				</div>
			</InformationBox>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import InformationBox from '@/components/InformationBox.vue'
import Button from '@/components/InformationButton.vue'
import LineChart from '@/components/LineChart.vue'
import { airStore } from '@/store/modules/air'
import { asyncData } from '@/store/modules/asyncData'
import Select from '@/components/Select.vue'
import CurrentWeather from '@/components/CurrentWeather.vue'
import { useGetAirLineChart, useIndexValue } from '../hooks/index'
import { MapLayersStore } from '@/store/modules/MapLayers'
import { useGetHeight } from '@/hooks/height'
import RankingTable from './RankingTable.vue'
import { useGetMonitorItem } from '../hooks/index'
import { indexData } from '../hooks/const'

const isOpen = ref<boolean>(true)
const store = airStore()
const layersStore = MapLayersStore()
const { airData } = asyncData()

// 获取曲线数据
const { lineCharData, dateTypes, dateType, changeDateType } = useGetAirLineChart()

const setCurrentType = (type: string) => {
	store.setRankingType(type)
}
// 获取指标值
useIndexValue()
// 获取监测站点
const { data: monitorOptions, monitor } = useGetMonitorItem()

// 本地缓存
let flag = false
const selectChange = (val: string, key: number) => {
	// 如果数据相同就调换
	const ids = airData.index.map((item) => item.label)

	if (ids.includes(val) && !flag) {
		flag = true
		transformationData()
		return
	} else {
		airData.index[Number(key)].label = val
	}
}

const changeConvenient = (text: string) => {
	store.setTrendLatelyTime(text)
}

const weatherTimeChange = (time: string) => {
	store.weatherIndexTime = time
}

const transformationData = () => {
	let val1 = airData.index[0].label
	let val2 = airData.index[1].label
	airData.index[0].label = val2
	airData.index[1].label = val1
	setTimeout(() => {
		flag = false
	}, 0)
}

// 获取表格高度
const container = '.air'
const parent = '.InformationBar'
const boxClass = [
	'.currentWeather',
	'.weather',
	'.trend',
	'.InformationBox .head',
	'.InformationBox .btns',
	'.InformationBox .btns',
]
const surplusHeight = useGetHeight(container, parent, boxClass)

const openChange = (open: boolean) => {
	console.log(open)

	isOpen.value = !open
	store.setOpen(isOpen.value)
}
</script>

<style lang="scss" scoped>
.InformationBar {
	position: absolute;
	top: 22px;
	left: 25px;
	width: 422px;
	bottom: 72px;
	z-index: 2;
	transition: all 0.5s;
	overflow-y: scroll;
	overflow-x: hidden;
	user-select: none;

	&::-webkit-scrollbar {
		width: 10px;
		height: 10px;
	}

	&::-webkit-scrollbar-thumb {
		border-radius: 10px;
	}

	.currentWeather {
		height: 50px;
	}

	.weather {
		width: 400px;
		.content {
			display: flex;
			width: 400px;
			margin: 0 auto;
			height: 151px;
			margin-top: 8px;
			transition: all 0.5s;
			padding: 10px 0;
			background: url(@/assets/images/box-mask.png);
			background-size: 100% 100%;

			.index {
				padding-top: 10px;
				color: #fff;
				width: calc(50% - 1px);
				padding-left: 10%;

				::v-deep(.name) {
					font-size: 24px !important;
					font-weight: 700;
				}
				.select {
					height: 30px;
					line-height: 30px;

					::v-deep(.NSelect) {
						height: 100%;
						.n-select {
							top: -10px;
							left: -10px;
						}
					}
				}

				.number {
					font-size: 36px;
					height: 50px;
					line-height: 50px;
					font-weight: 700;
					color: #f4c332;
				}
				.info {
					span {
						color: #f4c332;
					}
				}
			}
			.split-line {
				width: 2px;
				background: url(@/assets/images/split-line.png);
				background-size: 100% 100%;
			}
		}

		.close {
			padding: 17px;
			width: 262px;
			height: 111px;
			transition: all 0.5s;

			.excellent,
			.concentration {
				flex: none;
				width: 92px;
				padding-left: 0;
				text-align: center;

				.number {
					font-size: 30px;
				}
				.name {
					font-size: 20px;
				}
			}
			.excellent {
				margin-right: 40px;
			}
		}
	}
	.trend {
		margin-top: 17px;
		width: 400px;

		::v-deep(.date-select) {
			.n-select {
				left: -10px !important;
			}
		}
		.trend-content {
			margin: 0 auto;
			width: 400px;

			.btns {
				margin-top: 5px;
				padding-top: 5px;

				.dateType {
					min-width: 100px;
					width: 100px;
					height: 30px;
					line-height: 20px;
					max-width: 150px;
					color: #6f9bb4;
					font-size: 12px;
					margin-left: 30px;

					::v-deep(.NSelect) {
						height: 100%;
						.n-select {
							top: -10px;
							left: -10px !important;
						}
					}
				}
			}
		}

		.content {
			background: url(@/assets/images/box-mask.png);
			background-size: 100% 100%;
		}
	}

	.ranking {
		margin-top: 13px;
		background-size: 100% 100%;
		transition: all 0;
		width: 400px;
		::v-deep(.datetimerange .n-input) {
			transform: translateY(10px);
		}
		.btns {
			margin-top: 5px;
			div {
				display: inline-block;
			}
			.btn {
				margin-left: 5px;
			}
		}
		.table {
			margin-top: 12px;
			width: 400px;
			height: 350px;
		}
		::v-deep(.show-text) {
			width: 237px;
			span {
				font-size: 12px;
			}
		}
	}
}

.close {
	width: 300px;
	transition: all 0.5s;
	.currentWeather {
		width: 460px;
	}
	.weather,
	.trend,
	.ranking {
		margin-top: 0;
		position: relative;
		width: 270px;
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

	.weather {
		width: 270px !important;
		.content {
			margin: 35px 0;
			margin-left: 34px;
			height: 111px;
			.index {
				padding: 0;
				text-align: center;
				margin-right: 5px;
				.number {
				}
				.info {
					font-size: 12px;
				}
			}
		}
	}

	.trend {
		border-bottom: 1px solid transparent;
		.content {
			margin: 53px 0 56px;
			margin-left: 34px;
			width: 215px;
		}
	}

	.ranking {
		&::after {
			height: calc(100% - 34px);
		}
		.content {
			margin-top: 25px;
			margin-left: 34px;
		}
	}
}
</style>
