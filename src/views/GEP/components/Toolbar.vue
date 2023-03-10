<template>
	<div class="GEP-toolbar">
		<div class="substance">
			<FunctionBox align="center" title="物质产品" type="atmosphere">
				<Button
					v-for="(item, index) in GEP.substanceBtns"
					:active="GEP.currentType.value === item.value"
					:disabled="item.disabled"
					@click="GEP.setCurrentType(item)"
					:key="index"
				>
					{{ item.value }}
				</Button>
			</FunctionBox>
		</div>
		<div class="adjust">
			<FunctionBox align="center" title="调节服务" type="atmosphere">
				<Button
					v-for="(item, index) in GEP.adjustBtns"
					:active="GEP.currentType.value === item.value"
					:disabled="item.disabled"
					@click="GEP.setCurrentType(item)"
					:key="index"
				>
					{{ item.value }}
				</Button>
			</FunctionBox>
		</div>
		<div class="culture">
			<FunctionBox align="center" title="物质产品" type="atmosphere">
				<Button
					v-for="(item, index) in GEP.cultureBtns"
					:active="GEP.currentType.value === item.value"
					:disabled="item.disabled"
					@click="GEP.setCurrentType(item)"
					:key="index"
				>
					{{ item.value }}
				</Button>
			</FunctionBox>
		</div>
	</div>
</template>
<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import FunctionBox from '@/components/FunctionBox.vue'
import Button from '@/components/Button.vue'
import { gepStore } from '@/store/modules/GEP'

const GEP = gepStore()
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
