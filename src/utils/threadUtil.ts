export default {
	sleep(time: number) {
		return new Promise((resolve) => setTimeout(resolve, time))
	},
}
