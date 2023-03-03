import JulianDate from '@/components/CesiumTimeLine/JulianDate.js'
import Clock from '@/components/CesiumTimeLine/Clock.js'
import { plusDay, accessTimeInAnHour, getTimeInAnHour, format } from './Date'
import { timeStore } from '@/store/modules/time'

const storeTime = timeStore()

export const getTime = (time?: any) => {
	const currentTime = time ? time : JulianDate.fromIso8601(new Date().toISOString())
	const { start, end } = storeTime.timeLine
	
	return {
		currentTime,
		startTime: JulianDate.fromIso8601(plusDay(new Date(start), 0).toISOString()),
		stopTime: JulianDate.fromIso8601(new Date(end).toISOString()),
		endTime: end,
		canAnimate: true,
	}
}

export const getNewTime = (time?: number) => {
	if (time) {
		const currentTime = JulianDate.fromIso8601(new Date(time).toISOString())
		// @ts-ignore
		return new Clock(getTime(currentTime))
	}
	// @ts-ignore
	return new Clock(getTime())
}

export const time = {
	currentTime: JulianDate.fromIso8601(new Date().toISOString()),
	startTime: JulianDate.fromIso8601(plusDay(new Date(), -1).toISOString()),
	stopTime: JulianDate.fromIso8601(accessTimeInAnHour(6).toISOString()),
	endTime: accessTimeInAnHour(6),
	canAnimate: true,
}

// 设置开始时间
export const setStartTime = (startTime?: number[], currentTime?: number) => {
	// 获取固定开始时间
	const getStartConfig = (startTime: number[]) => {
		const [start, endTime] = startTime
		return {
			currentTime: JulianDate.fromIso8601(
				new Date(currentTime ? currentTime : endTime).toISOString()
			),
			startTime: JulianDate.fromIso8601(plusDay(new Date(start), 0).toISOString()),
			stopTime: JulianDate.fromIso8601(getTimeInAnHour(endTime).toISOString()),
			endTime: getTimeInAnHour(endTime),
			canAnimate: true,
		}
	}

	// @ts-ignore
	return new Clock(getStartConfig(startTime))
}

// @ts-ignore
export default new Clock(time)
