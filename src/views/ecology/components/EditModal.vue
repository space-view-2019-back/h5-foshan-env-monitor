<template>
	<div class="EditModal" :class="{ close: !ecology.showEditModal, show: ecology.showEditModal }">
		<div class="herder">
			<Button size="medium" @click="changeType('详情')" :active="type === '详情'"> 详情</Button>
			<Button size="medium" @click="changeType('编辑')" :active="type === '编辑'"> 编辑</Button>

			<img src="@/assets/images/close.png" @click="changeShow" alt="隐藏" title="隐藏" />
		</div>
		<div class="body">
			<div v-if="type === '详情'" class="edit-data-info scrollbar">
			 <pre	 v-html="info"></pre>
			</div>

			<div v-else class="edit">
				<Edit @change="change" :value="info" />
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import Button from '@/components/InformationButton.vue'
import { ecologyStore } from '@/store/modules/ecology'
import Edit from '@/components/Edit.vue'

const type = ref('详情')
const info = ref(localStorage.getItem('info'))

const ecology = ecologyStore()

const changeType = (val: string) => {
	info.value = localStorage.getItem('info')
	type.value = val
}

const changeShow = () => {
	ecology.setShowEditModal(!ecology.showEditModal)
}

const change = (data: { text: string, html: string }) => {
	window.localStorage.setItem('info', data.html)
}
</script>

<style lang="scss" scoped>
.EditModal {
	position: fixed;
	right: 0;
	bottom: 45px;
	width:  505px;
	height: 390px;
	color: #fff;
	z-index: 1111;
	transition: all 1.5s;

	.herder {
		position: relative;
		padding-top: 10px;
		background: rgba(11, 40, 83, 1);
		border: 2px solid rgba(23, 96, 174, 1);
		border-bottom-width: 0px;
		button {
			user-select: none;
			border-top-left-radius: 4px;
			border-top-right-radius: 4px;
			margin-left: 15px;
			border-radius: 3px 3px, 0px, 0px;
			background: linear-gradient(180deg, rgba(12, 53, 111, 0) 0%, rgba(39, 100, 186, 1) 100%);
			border: 1px solid rgba(23, 96, 174, 1);
		}

		img {
			position: absolute;
			top: 50%;
			right: 5px;
			width: 14px;
			transform: translateY(-50%);
			cursor: pointer;
		}
	}
	.body {
		height: 355px;
		text-indent: 2em;
		background: rgba(11, 29, 58, 0.9);

	}

  .edit-data-info {
    padding: 10px;
		height: 100%;
		overflow-x: hidden;
		overflow-y: auto;
		color: #fff;
  }

  .edit {
    height: 100%;
  }
}

.close {
	transition: all 1.5s;
	right: -520px;
}

.show {
	right: 0;
	transition: all 1.5s;
}
</style>
