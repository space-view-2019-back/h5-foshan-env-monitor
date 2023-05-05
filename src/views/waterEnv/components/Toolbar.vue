<template>
	<div class="tool-bar">
		<div class="region">
			<FunctionBox>
				<div class="switch">
					<SystemCheckBox
						v-for="item in layersRef.funcLayers.value"
						:key="item.name"
						:active="item.active"
						@click="
							() => {
								item.active = !item.active
								funcChecked(item.key, item.active)
							}
						"
						>{{ item.name }}</SystemCheckBox
					>
				</div>
			</FunctionBox>
		</div>

		<div class="parameter">
			<FunctionBox>
				<div class="content">
					<Button
						v-for="item in layersStore.waterLayers"
						:active="item.active"
						@click="waterLayerClicked(layersStore.waterLayers, item.key, item.name)"
						:key="item.id"
						:disabled="item.disabled"
						>{{ item.name }}</Button
					>
				</div>
			</FunctionBox>
		</div>

		<div class="location">
			<FunctionBox align="center" type="medium">
				<Button @click="setPosition('相对值')" :active="water.position === '相对值'">
					相对值
				</Button>
				<Button
					:disabled="true"
					@click="setPosition('绝对值')"
					:active="water.position === '绝对值'"
				>
					绝对值
				</Button>
			</FunctionBox>
		</div>

		<div class="report">
			<FunctionBox>
				<div class="content">
					<div class="prohibit">
						<Button>报告</Button>
					</div>
					<div>
						<Button type="watch" align="left" @click="showInfo" :disabled="true">监测点</Button>
					</div>
					<div>
						<Button :disabled="true">河长排名</Button>
					</div>
				</div>
			</FunctionBox>
		</div>
		<!-- 微站大气参数实时显示曲线 -->
		<NModal
			v-model:show="cuveChartVisible"
			class="cuve-chart"
			preset="card"
			size="huge"
			:bordered="false"
			style="width: 55%"
		>
			<CurveChart :visible="cuveChartVisible" @close="cuveChartVisible = false" />
		</NModal>

		<!-- modal -->
		<NModal
			v-model:show="showModal"
			class="warning-table"
			preset="card"
			size="huge"
			:bordered="false"
			style="width: 74.625rem"
		>
			<template #header>
				<div class="title">
					<div class="mack">
						<img src="@/assets/images/mack.png" alt="" />
					</div>
					<div class="content">
						<div class="title">微站大气参数指标总览</div>
						<div class="btns">
							<!-- <div class="btn type">
								<Select :options="air.rankingOptions" @change="indexChange" :value="typeValue">
									<span class="text">{{ typeValue ? typeValue : air.currentIndex }}</span>
								</Select>
							</div> -->
							<div class="btn prohibit">时间选择</div>
						</div>
					</div>
				</div>
			</template>
			<NCard>
				<ParameterIndex />
			</NCard>
		</NModal>
	</div>
</template>

<script setup lang="ts">
import { onUnmounted, reactive, ref, watch } from 'vue'
import { NModal, NCard, NCheckbox } from 'naive-ui'
import CurveChart from './CurveChart.vue'
import Radio from '@/components/Radio.vue'
import Button from '@/components/Button.vue'
import FunctionBox from '@/components/FunctionBox.vue'
import Select from '@/components/Select.vue'
import { MapLayersStore } from '@/store/modules/MapLayers'
import { storeToRefs } from 'pinia'
import MapUtility from '@/utils/MapUtility'
import Bus from '@/utils/eventbus'
import { waterStore } from '@/store/modules/water'
import { airStore } from '@/store/modules/air'
import ParameterIndex from './ParameterIndex.vue'
import SystemCheckBox from '@/components/SystemCheckBox.vue'

const air = airStore()
const layersStore = MapLayersStore()
const layersRef = storeToRefs(layersStore)
const water = waterStore()

const radioIndex = ref<string>('0')
const radioConfig = ['水质热力图', '河道分段', '遥感图层']

const checked = ref(true)

const typeValue = ref<string>('AQI')
const indexChange = (val: string) => {
	typeValue.value = val
}

function waterLayerClicked(layers: LayerNode[], key: string, name: string) {
	water.setCurrentIndex({ key, label: name })
	if (layersStore.HideLayer(layers, key)) {
		return
	}
	layersStore.SelectLayer(layers, key)

	// const host = '/wms'
	// MapUtility.instance().addWmsLayer({
	// 	host,
	// 	layerName: 'FOSHAN:20220409T025551_CDOM',
	// 	// styles: 'CDOM',
	// 	index: 0,
	// })
}
function funcChecked(key: string, checked: boolean) {
	switch (key) {
		case 'region':
			MapUtility.instance().setRegionVisible(checked, MapUtility.instance().regionLayer)
			MapUtility.instance().setRegionVisible(checked, MapUtility.instance().saroundingRegionLayer)
			break
		case 'CIA':
			layersStore.CheckLayer(layersStore.funcLayers, key, checked)
			break
		default:
			break
	}
}
const cuveChartVisible = ref<boolean>(false)
Bus.$on('curveChart', () => {
	// cuveChartVisible.value = true
})

const showModal = ref<boolean>(false)

const showInfo = () => {
	showModal.value = true
}

const setPosition = (position: string) => {
	water.setPosition(position)
	// layersStore.isRelative = position == '相对值'
	// layersStore.mapType = position == '相对值' ? 0 : 1
}
watch(
	() => layersStore.mapType,
	() => {
		layersStore.SelectLayer(layersStore.waterLayers, layersStore.currentAirNode?.key!)
	}
)
onUnmounted(() => {
	Bus.$off('curveChart')
})
</script>

<style lang="scss" scoped>
.tool-bar {
	position: absolute;
	top: 85px;
	padding-bottom: 40px;
	right: 25px;
	width: 105px;
	bottom: 36px;
	z-index: 1;
	overflow-y: scroll;
	overflow-x: hidden;
	// background-color: rgba($color: #000, $alpha: 0.9);

	&::-webkit-scrollbar {
		width: 0;
		/*高宽分别对应横竖滚动条的尺寸*/
		height: 10px;
	}

	&::-webkit-scrollbar-thumb {
		border-radius: 10px;
		// -webkit-box-shadow: inset 0 0 5px rgba(0, 0, 0, 0.2);
		// background: #19315e;
	}

	.region {
		width: 100%;
		// height: 113px;
		.function-box {
			padding-top: 6px;
			background-image: url(@/assets/imagesWater/water-query.png);
		}

		::v-deep(.n-checkbox-box-wrapper) {
			width: 16px;
		}
		::v-deep(.n-checkbox__label) {
			padding: 0 !important;
			margin-left: 3px;
			white-space: nowrap;
		}
		.switch {
			padding: 0 4px;
			.check-box {
				margin-top: 8px;
			}
		}
	}

	.watch {
		margin-top: 9px;
		width: 100%;
		height: 114px;

		.content {
			margin: 0 auto;
			margin-top: 20px;
			width: 74px;
			height: 34px;
			button {
				width: 74px;
				height: 33px;
				line-height: 33px;
				margin-bottom: 7px;
				font-size: 12px;
				::v-deep(.text) {
					display: inline-block;
					font-size: 12px;
					transform: scale(0.81, 0.81);
				}
				img {
					height: 17px;
				}
			}
		}
	}

	.parameter {
		margin-top: 8px;
		width: 100%;
		height: 532px;
		.function-box {
			background-image: url(@/assets/imagesWater/parameter.png);
			background-size: 100% 100%;
		}
		.content {
			margin: 0 auto;
			margin-top: 25px;
			width: 74px;
			button {
				margin-bottom: 8px;
			}
		}
	}

	.location {
		margin-top: 13px;
		width: 100%;
		height: 100px;

		::v-deep .content {
			padding-top: 3px;
			button {
				margin-bottom: 10px;
				font-size: 12px;
			}
		}
	}

	.report {
		margin-top: 8px;
		width: 100%;
		height: 143px;

		::v-deep(.function-box) {
			background-image: url(@/assets/imagesWater/report.png) !important;
		}
		.content {
			width: 74px;
			margin: 0 auto;
			margin-top: 5px;
		}
		button {
			margin-bottom: 11px;
		}
	}
}
</style>
