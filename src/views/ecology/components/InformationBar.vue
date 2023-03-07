<template>
	<div class="InformationBar" :class="{ close: !isOpen }">
		<div class="currentWeather">
			<CurrentWeather />
		</div>
		<div class="land-use">
			<InformationBox @openChange="openChange" :isOpen="isOpen" type="none">
				<template #title>
					<div>土地利用与覆盖变化统计</div>
				</template>
				<div class="container">
					<div class="content" :class="{ close: !isOpen }">
						<PieChart :is-open="isOpen" />
					</div>
				</div>
			</InformationBox>
		</div>

		<div class="environment">
			<InformationBox @openChange="openChange" :isOpen="isOpen" type="none">
				<template #title>
					<div>
						生态环境监测点
						<span class="reset">
							<img
								src="@/assets/ecology/reset.png"
								alt="重置"
								title="重置"
								@click="ecology.setStreetTown('')"
						/></span>
					</div>
				</template>
				<div class="container">
					<div class="content">
						<!--  -->
						<div class="btns">
							<span v-for="(item, index) in ecology.environmentTypeOptions" :key="index"
								><Button
									size="medium"
									v-if="item.close || isOpen"
									@click="setEnvironmentType(item.value)"
									:active="ecology.ecologyTableType === item.value"
									>{{ item.label }}</Button
								>
							</span>
						</div>
						<div class="table">
							<EnvironmentTable :is-open="isOpen" />
						</div>
					</div>
				</div>
			</InformationBox>
		</div>

		<div class="landUseRanking">
			<InformationBox @openChange="openChange" :isOpen="isOpen" type="none">
				<template #title>
					<div class="textLen text-overflow">
						土地利用与覆盖变化
						<Tooltip :title="`（${ecology.streetTown ? ecology.streetTown : ' 佛山市 '}）`" />
					</div>
				</template>
				<div class="content">
					<div class="btns">
						<span v-for="(item, index) in ecology.landUseTypeOptions" :key="index">
							<Button
								v-if="item.close || isOpen"
								size="medium"
								@click="setLandUseType(item.value)"
								class="btn"
								:active="item.value === ecology.landUseTableType"
								>{{ item.label }}</Button
							>
						</span>
					</div>
					<div class="table" :style="{ height: surplusHeight }">
						<LandUseRankingTable :is-open="isOpen" />
					</div>
				</div>
			</InformationBox>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref, watch, onMounted, Ref } from 'vue'
import InformationBox from '@/components/InformationBox.vue'
import Button from '@/components/InformationButton.vue'
import { ecologyStore } from '@/store/modules/ecology'
import CurrentWeather from '@/components/CurrentWeather.vue'
import PieChart from './PieChart.vue'
import EnvironmentTable from './EnvironmentTable.vue'
import LandUseRankingTable from './LandUseRankingTable.vue'
import { useGetHeight } from '@/hooks/height'
import Tooltip from '@/components/Tooltip.vue'

const isOpen = ref<boolean>(true)
const ecology = ecologyStore()

watch([() => ecology.isOpen], () => {
	isOpen.value = ecology.isOpen
})

const landUseType = []

const openChange = (open: boolean) => {
	isOpen.value = !open
	ecology.setOpen(isOpen.value)
}

const setEnvironmentType = (value: string) => {
	ecology.setEnvironmentType(value)
}

const setLandUseType = (value: string) => {
	ecology.setLandUseType(value)
}

const container = '.ecology'
const parent = '.InformationBar'
const boxClass = [
	'.currentWeather',
	'.land-use',
	'.environment',
	'.landUseRanking .head',
	'.landUseRanking .btns',
]

const surplusHeight = useGetHeight(container, parent, boxClass)
</script>

<style lang="scss" scoped>
.InformationBar {
	position: absolute;
	padding-right: 20px;
	top: 75px;
	left: 25px;
	width: 405px;
	bottom: 100px;
	overflow-y: scroll;
	overflow-x: hidden;
	z-index: 2;
	transition: all 0.2s;
	user-select: none;

	&::-webkit-scrollbar {
		width: 10px;
		height: 10px;
	}

	&::-webkit-scrollbar-thumb {
		border-radius: 10px;
	}

	.land-use {
		.content {
			margin: 10px 0;
			height: 212px;
			transition: all 0.2s;
			background: url(@/assets/images/box-mask.png);
		}

		.close {
			padding: 17px;
			width: 262px;
			height: 111px;
			transition: all 0.2s;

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
	.environment {
		margin-top: 17px;
		height: 322px;
		.content {
			margin-top: 7px;
			background: url(@/assets/images/box-mask.png);
			background-size: 100% 100%;
			.btns {
				margin-bottom: 8px;
				button {
					margin-right: 3px;
				}
			}
			.table {
				height: 246px;
			}
		}
		.reset {
			margin-left: 5px;
			cursor: pointer;
			vertical-align: middle;
			img {
				width: 12px;
				transform: translateY(2px);
			}
		}
	}

	.landUseRanking {
		margin-top: 13px;
		background-size: 100% 100%;
		transition: all 0;

		.content {
			background: url(@/assets/images/box-mask.png);
			background-size: 100% 100%;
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
			min-height: 196px !important;
		}
	}
}

.close {
	width: 300px;
	transition: all 0.2s;
	.land-use,
	.environment,
	.landUseRanking {
		margin-top: 0;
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

	.land-use {
		.content {
			margin: 10px 0;
			padding: 5px 0;
			margin-left: 34px;
			height: 155px;
			width: 240px !important;
			.index {
				padding: 0;
				margin-right: 5px;
				.number {
					text-align: center;
				}
				.info {
					font-size: 12px;
				}
			}
		}
	}

	.environment {
		border-bottom: 1px solid transparent;
		.content {
			margin: 10px 0;
			margin-left: 30px;
		}
	}

	.landUseRanking {
		margin-top: 20px;
		&::after {
			height: calc(100% - 34px);
		}
		.content {
			margin-top: 10px;
			margin-left: 30px;
		}
	}
}
</style>
