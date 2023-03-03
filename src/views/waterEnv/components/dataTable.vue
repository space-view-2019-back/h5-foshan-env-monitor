<template>
	<vxe-table
		border
		max-height="500"
		:row-config="{ isCurrent: true, isHover: true }"
		:data="demo2.tableData"
		stripe
	>
		<vxe-column type="seq" width="60" title="排名"></vxe-column>
		<vxe-column field="name" title="公司排名"></vxe-column>
		<vxe-column field="pm" title="PM2.5"></vxe-column>
		<vxe-column field="quality" title="空气质量"></vxe-column>
		<vxe-column field="info" title="详情" show-overflow>
			<template #default="{ row }">
				<span v-if="row.info"> {{ row.info }}</span>
				<span class="btn" quaternary v-else @click="showInfo"> 详情 </span>
			</template>
		</vxe-column>
	</vxe-table>
</template>

<script lang="ts" setup>
import { reactive, defineEmits } from 'vue'

const Emits = defineEmits(['showInfo'])

const demo2 = reactive({
	tableData: [
		{ id: 10001, name: '巴山公司', pm: 'Develop', quality: 'Man', info: 0 },
		{ id: 10002, name: '巴北公司', pm: 'Test', quality: 'Women', info: 22 },
		{ id: 10003, name: '巴西分公司', pm: 'PM', quality: 'Man', info: 32 },
		{ id: 10004, name: '东山分公司', pm: 'Designer', quality: 'Women', info: 23 },
		{ id: 10005, name: '南山分公司', pm: 'Develop', quality: 'Women', info: 0 },
		{ id: 10006, name: '巴山分公司', pm: 'Designer', quality: 'Women', info: 21 },
		{ id: 10007, name: '西南分公司', pm: 'Test', quality: 'Man', info: 29 },
		{ id: 10008, name: '东北分公司', pm: 'Develop', quality: 'Man', info: 0 },
		{ id: 10008, name: '华西分公司', pm: 'Develop', quality: 'Man', info: 35 },
		{ id: 10008, name: '北方分公司', pm: 'Develop', quality: 'Man', info: 0 },
	],
})

const showInfo = () => {
	Emits('showInfo')
}
</script>

<style lang="scss" scoped>
.btn {
	user-select: none;
	cursor: pointer;

	&:hover {
		color: rgb(0, 131, 254) !important;
	}
}
</style>
