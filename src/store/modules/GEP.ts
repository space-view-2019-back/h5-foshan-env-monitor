import { defineStore } from 'pinia'

interface GEP {
	substanceBtns: OptionType[]
	substance: OptionType
	adjustBtns: OptionType[]
	adjust: OptionType
	cultureBtns: OptionType[]
	culture: OptionType
	defaultValue: OptionType
}

export const gepStore = defineStore('GEP', {
	state: (): GEP => {
		return {
			substanceBtns,
			// 默认 | 选中的物质产品
			substance: {
				id: '',
				label: '农业',
				value: '农业',
			},
			adjustBtns,
			// 默认 | 选中的调节服务
			adjust: {
				id: '',
				label: '水源涵养',
				value: '水源涵养',
			},
			cultureBtns,
			// 默认 | 选中的文化服务
			culture: {
				id: '',
				label: '',
				value: '',
			},
			defaultValue: {
				id: '',
				label: '',
				value: '',
			},
		}
	},
	actions: {
		setSubstance(substance: OptionType): void {
			const equals = this.substance.value === substance.value
			this.substance = equals ? this.defaultValue : substance
		},
		setAdjust(adjust: OptionType): void {
			const equals = this.adjust.value === adjust.value
			this.adjust = equals ? this.defaultValue : adjust
		},
		setCulture(culture: OptionType): void {
			const equals = this.culture.value === culture.value
			this.culture = equals ? this.defaultValue : culture
		},
	},
})

const substanceBtns = [
	{
		id: '',
		label: '农业',
		value: '农业',
	},
	{
		id: '',
		label: '林业',
		value: '林业',
	},
	{
		id: '',
		label: '生态能源',
		value: '生态能源',
	},
	{
		id: '',
		label: '渔业',
		value: '渔业',
	},
	{
		id: '',
		label: '畜牧业',
		value: '畜牧业',
	},
]

const adjustBtns = [
	{
		id: '',
		label: '水源涵养',
		value: '水源涵养',
	},
	{
		id: '',
		label: '土壤保持',
		value: '土壤保持',
	},

	{
		id: '',
		label: '洪水调蓄',
		value: '洪水调蓄',
	},
	{
		id: '',
		label: '空气净化',
		value: '空气净化',
	},
	{
		id: '',
		label: '水质净化',
		value: '水质净化',
	},
	{
		id: '',
		label: '固氮释氧',
		value: '固氮释氧',
	},
	{
		id: '',
		label: '气候调节',
		value: '气候调节',
	},
]

const cultureBtns = [
	{
		id: '',
		label: '旅游休息',
		value: '旅游休息',
	},
]
