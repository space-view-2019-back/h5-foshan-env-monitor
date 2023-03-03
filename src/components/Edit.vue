<template>
	<div style="border: 1px solid #ccc" class="Edit">
		<Toolbar
			style="border-bottom: 1px solid #ccc"
			:editor="editorRef"
			:defaultConfig="toolbarConfig"
			:mode="mode"
		/>
		<Editor
			style=" overflow-y: hidden"
			v-model="valueHtml"
			:defaultConfig="editorConfig"
			:mode="mode"
			@onCreated="handleCreated"
			@onChange="onChange"
		/>
	</div>
</template>

<script lang="ts" setup>
import '@wangeditor/editor/dist/css/style.css' // 引入 css

import {
	onBeforeUnmount,
	ref,
	shallowRef,
	onMounted,
	defineEmits,
	watch,
	defineProps,
	withDefaults,
} from 'vue'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'

type propsType = {
	value: string | null
}

const props = withDefaults(defineProps<propsType>(), {})
const Emits = defineEmits(['change'])
let first = true
let init = false
const mode = 'default'

// 编辑器实例，必须用 shallowRef
const editorRef = shallowRef()

// 内容 HTML
const valueHtml = ref(props.value)

// 模拟 ajax 异步获取内容
onMounted(() => {
	init = true
})

const toolbarConfig = {}
const editorConfig = { placeholder: '请输入内容...' }

// 组件销毁时，也及时销毁编辑器
onBeforeUnmount(() => {
	const editor = editorRef.value
	if (editor == null) return
	editor.destroy()
})

const handleCreated = (editor: any) => {
	editorRef.value = editor // 记录 editor 实例，重要！
}

const onChange = () => {
	if (first && !init) {
		first = false
		return
	}

	const text = editorRef.value.getText()
	Emits('change', { text, html: valueHtml.value })
}
</script>

<style lang="scss" scoped>
.Edit {
	display: flex;
	flex-direction: column;
	height: 100%;
	background-color: #000;
}
</style>
