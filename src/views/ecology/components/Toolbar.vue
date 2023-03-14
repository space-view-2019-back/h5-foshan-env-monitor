<template>
	<div class="tool-bar">
		<div class="siteType s-width">
			<FunctionBox>
				<SystemCheckBox
					v-for="node in siteType"
					:key="node.label"
					:active="node.value"
					@click="
						() => {
							checkLayer(node, !node.value)
							node.value = !node.value
						}
					"
				>
					<span class="f11 textLen"> {{ node.label }}</span>
				</SystemCheckBox>
			</FunctionBox>
		</div>
		<div class="data-type s-width">
			<FunctionBox>
				<div
					class="switch"
					v-for="node in dataType"
					:key="node.label"
					:class="{ prohibit: node.prohibit }"
				>
					<SystemCheckBox
						:active="node.value"
						@click="
							() => {
								node.value = !node.value
								checkDataLayer(node, node.value)
							}
						"
					>
						<span class="textLen">{{ node.label }}</span>
					</SystemCheckBox>
				</div>
			</FunctionBox>
		</div>

		<div class="atmosphereParams">
			<FunctionBox align="center">
				<div class="prohibit">
					<Button
						><template #icon>
							<img src="@/assets/ecology/water-station.png" alt="" />
						</template>
						水站</Button
					>
				</div>

				<div class="prohibit">
					<Button
						><template #icon> <img src="@/assets/ecology/air-station.png" alt="" /> </template
						>空气站</Button
					>
				</div>
				<div class="prohibit">
					<Button class="icon-none">水源地区保护</Button>
				</div>
			</FunctionBox>
		</div>

		<div class="report">
			<FunctionBox align="center" type="medium">
				<Button @click="report"> 报告 </Button>
			</FunctionBox>
		</div>

		<div class="contaminationStatus"></div>
	</div>
	<div class="change-legend">
		<div class="item">
			<div class="color-p pink"></div>
			<span>拆除房屋用地</span>
		</div>
		<div class="item">
			<div class="color-p light-blue"></div>
			<span>交通建设</span>
		</div>
		<div class="item">
			<div class="color-p"></div>
			<span>新建房屋用地</span>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref, onUnmounted } from 'vue'
import Button from '@/components/Button.vue'
import FunctionBox from '@/components/FunctionBox.vue'
import { MapLayersStore } from '@/store/modules/MapLayers'
import { ecologyStore } from '@/store/modules/ecology'
import MapUtility from '@/utils/MapUtility'
import Bus from '@/utils/eventbus'
import { Icon, Style } from 'ol/style'
import waterIcon from '@/assets/imagesWater/map-water.png'
import airIcon from '@/assets/imagesWater/map-air.png'
import SystemCheckBox from '@/components/SystemCheckBox.vue'

const ecology = ecologyStore()
const layersStore = MapLayersStore()

const siteType = ref([
	{
		label: '水站',
		value: true,
		layer: null as any,
		regionLayer: null as any,
	},
	{
		label: '空气站',
		value: true,
		layer: null,
	},
	{
		label: '影像注记',
		value: false,
		layer: null,
	},
	{
		label: '饮用水保护地',
		value: true,
		layer: null,
	},
])

const dataType = ref([
	{
		label: '实拍数据',
		value: false,
	},
	{
		label: '土地利用分类',
		value: false,
		prohibit: true,
	},
	{
		label: '三维地形展示',
		value: false,
		prohibit: true,
	},
])

const report = () => {
	ecology.setShowEditModal(!ecology.showEditModal)
}

const checkLayer = async (node: any, checked: boolean) => {
	node.layer.setVisible(checked)
	node.regionLayer.setVisible(checked)
}
const checkDataLayer = (node: any, checked: boolean) => {
	if (node.label == '实拍数据') {
		Bus.$emit('checkLocations', checked)
		layersStore.isPicLayerChecked = checked
	}
}
// onMounted(loadLayers)
Bus.$on('loadEnvLayers', loadLayers)
async function loadLayers() {
	const style1 = new Style({
		image: new Icon({
			src: airIcon,
			scale: 0.6,
		}),
	})
	const style2 = new Style({
		image: new Icon({
			src: waterIcon,
			scale: 0.6,
		}),
	})
	for (let i = 0; i < siteType.value.length; i++) {
		const node = siteType.value[i]
		let myLayer: any = {}
		switch (node.label) {
			case '水站':
				node.layer = await MapUtility.instance().addRiverSection(style2, true, myLayer)
				node.regionLayer = myLayer.layer
				break
			case '空气站':
				node.layer = await MapUtility.instance().addMicrostation(style1, true, myLayer)
				node.regionLayer = myLayer.layer
				break
			case '饮用水保护地':
				node.layer = await MapUtility.instance().addWaterProtection()
				break
			case '影像注记':
				node.layer = await MapUtility.instance().addTianditu('cia', 4)
				node.layer.setVisible(false)
				break
			default:
				break
		}
	}
}
onUnmounted(() => {
	Bus.$off('loadEnvLayers')
})
</script>

<style lang="scss" scoped>
.tool-bar {
	position: absolute;
	top: 85px;
	right: 25px;
	width: 120px;
	max-height: calc(100% - 200px);
	z-index: 1;

	&::-webkit-scrollbar {
		width: 0;
		height: 10px;
	}

	&::-webkit-scrollbar-thumb {
		border-radius: 10px;
	}

	.siteType {
		width: 100%;
		height: 132px;
		font-size: 13px;
		::v-deep(.function-box) {
			padding-left: 15px;
			background-image: url(@/assets/ecology/siteType.png);
			.content {
				.check-box {
					margin-bottom: 10px;
				}
			}
		}
		.switch {
			margin-top: 5px;
			margin-bottom: 14px;

			::v-deep(.n-checkbox-box-wrapper) {
				width: 16px;
				height: 14px;
				.n-checkbox-box {
					width: 14px;
					height: 14px;
					border-radius: 3px;
				}
			}
			::v-deep(.n-checkbox__label) {
				flex: 1;
				display: inline-block;
				text-align: center;
				padding: 0 !important;
				height: 14px;
				line-height: 14px;
			}
		}
		span {
			margin-left: 5px;
		}
	}
}

.data-type {
	margin-top: 13px;
	width: 100%;
	height: 114px;
	font-size: 14px;
	.function-box {
		padding-left: 15px;
		background-image: url(@/assets/ecology/siteType.png);
		::v-deep(.title) {
			font-size: 16px;
		}
		::v-deep .content {
			padding-top: 0px;

			.check-box {
				margin-bottom: 5px;
			}

			.monitor {
				margin-top: 10px;
			}
		}
		.switch {
			margin: 10px 0;
		}
		span {
			margin-left: 5px;
		}
	}
}

.atmosphereParams {
	margin-top: 13px;
	width: 100%;
	height: 136px;
	.function-box {
		background-image: url(@/assets/ecology/siteType.png);
		::v-deep .content {
			padding-top: 0px;
			button {
				margin-bottom: 10px;
				font-size: 12px;
				width: 89px !important;
				height: 33px;
			}

			.img {
				display: inline-block;
				width: 40%;
				img {
					width: 22px;
					height: 22px;
					transform: scale(2);
				}
			}
			.text {
				display: inline-block;
				width: 60%;
			}
		}
		.icon-none {
			::v-deep(.img) {
				display: none;
			}
			::v-deep(.text) {
				width: 100%;
			}
		}
	}
}

.report {
	margin-top: 13px;
	width: 100%;
	height: 58px;
	font-size: 16px;

	.function-box {
		background-image: url(@/assets/ecology/min-border.png);
	}
	::v-deep .content {
		padding-top: 5px;
		button {
			margin-bottom: 12px;
		}
	}
}

.change-legend {
	position: absolute;
	padding: 10px;
	right: 50px;
	bottom: 70px;
	// height: 100px;
	// width: 200px;
	border: 2px solid white;
	border-radius: 5px;
	display: flex;
	flex-direction: column;
	.item {
		margin: auto 5px;
		display: flex;
		color: white;
		font-size: 1rem;
		.color-p {
			height: 20px;
			width: 50px;
			background-color: red;
			margin: auto 10px auto 0;
		}
		.pink {
			background-color: rgb(232, 86, 174);
		}
		.light-blue {
			background-color: rgb(80, 93, 208);
		}
	}
}
</style>
