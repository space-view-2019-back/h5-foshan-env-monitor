<template>
	<div class="GEP-toolbar">
		<div class="total-gep">
			<FunctionBox align="center" title="" type="atmosphere">
				<Button
					:active="GEP.currentType.value === GEP.totalGep.value"
					:disabled="GEP.totalGep.disabled"
					@click="ItemClick(GEP.totalGep)"
				>
					{{ GEP.totalGep.label }}
				</Button>
			</FunctionBox>
		</div>
		<div class="substance">
			<FunctionBox align="center" title="物质产品" type="atmosphere">
				<Button
					v-for="(item, index) in GEP.substanceBtns"
					:active="GEP.currentType.value === item.value"
					:disabled="item.disabled"
					@click="ItemClick(item)"
					:key="index"
				>
					{{ item.label }}
				</Button>
			</FunctionBox>
		</div>
		<div class="adjust">
			<FunctionBox align="center" title="调节服务" type="atmosphere">
				<Button
					v-for="(item, index) in GEP.adjustBtns"
					:active="GEP.currentType.value === item.value"
					:disabled="item.disabled"
					@click="ItemClick(item)"
					:key="index"
				>
					{{ item.label }}
				</Button>
			</FunctionBox>
		</div>
		<div class="culture">
			<FunctionBox align="center" title="物质产品" type="atmosphere">
				<Button
					v-for="(item, index) in GEP.cultureBtns"
					:active="GEP.currentType.value === item.value"
					:disabled="item.disabled"
					@click="ItemClick(item)"
					:key="index"
				>
					{{ item.label }}
				</Button>
			</FunctionBox>
		</div>
	</div>
</template>
<script lang="ts" setup>
import { ref, onMounted, toRaw, nextTick, onUnmounted } from 'vue'
import FunctionBox from '@/components/FunctionBox.vue'
import Button from '@/components/Button.vue'
import { gepStore } from '@/store/modules/GEP'
import Service from '@/service'
import MapUtility from '@/utils/MapUtility'
import { wmsHost as host } from '@/service/request/config'

const GEP = gepStore()

const ItemClick = (item: any) => {
	if (item.value == GEP.currentType.value) {
		removeAll()
		GEP.currentType = {
			id: '',
			label: '',
			value: '',
		}
		return
	}
	Service.get({
		url: '/gmd',
		params: {
			name: item.value,
		},
	}).then((res) => {
		console.log(res)

		if (res.data.code === 1) {
			removeAll()
			item.layer = MapUtility.instance().addWmsLayer({
				host,
				layerName: res.data.data.element,
				styles: res.data.data.element + '_2020',
				index: 2,
			})
		}
	})

	GEP.setCurrentType(item)
}
const removeAll = () => {
	if (GEP.totalGep.layer) {
		const layer = toRaw(GEP.totalGep.layer)
		MapUtility.instance().MapControl?.removeLayer(layer)
		GEP.totalGep.layer = null
	}
	removeLayer(GEP.adjustBtns)
	removeLayer(GEP.cultureBtns)
	removeLayer(GEP.substanceBtns)
}
const removeLayer = (list: any) => {
	for (let i = 0; i < list.length; i++) {
		if (list[i].layer) {
			const layer = toRaw(list[i].layer)
			MapUtility.instance().MapControl?.removeLayer(layer)
			list[i].layer = null
		}
	}
}

onMounted(() => {
	ItemClick(GEP.totalGep)
})
onUnmounted(() => {
	GEP.$reset()
})
</script>

<style lang="scss" scoped>
.GEP-toolbar {
	position: absolute;
	top: 85px;
	right: 25px;
	width: 105px;
	max-height: calc(100% - 200px);
	z-index: 1;

	&::-webkit-scrollbar {
		width: 0;
		height: 10px;
	}

	&::-webkit-scrollbar-thumb {
		border-radius: 10px;
	}

	.total-gep,
	.substance,
	.adjust,
	.culture {
		margin-top: 13px;
		width: 100%;
		height: 265px;
		.function-box {
			background-image: url(@/assets/images/atmosphereParams.png);
			::v-deep .content {
				padding-top: 0px;
				button {
					margin-bottom: 10px;
					font-size: 12px;
				}
			}
		}
	}

	.substance {
		height: 255px;
	}

	.total-gep {
		height: 60px;
		.function-box {
			padding-top: 15px;
			background-image: url(@/assets/ecology/min-border.png);
		}
	}
	.adjust {
		height: 341px;
	}
	.culture {
		height: 90px;
		.function-box {
			background-image: url(@/assets/images/atmosphere-small.png);
		}
	}
}
</style>
