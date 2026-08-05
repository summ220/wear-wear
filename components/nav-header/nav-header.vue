<template>
	<view class="nav-header-container" :class="{ 'glass-card': glass }" :style="{ height: navBarHeight + 'px', paddingTop: statusBarHeight + 'px', backgroundColor: background }">
		<!-- 导航内容区 -->
		<view class="nav-content" :style="{ height: menuButtonHeight + 'px' }">
			<!-- 左侧：返回按钮 -->
			<view class="left-action">
				<view v-if="showBack" class="back-btn" @tap="handleBack">
					<text class="back-icon">←</text>
				</view>
				<slot name="left"></slot>
			</view>

			<!-- 中间：标题 -->
			<view class="title-area">
				<text class="title-text">{{ title }}</text>
				<slot name="title"></slot>
			</view>

			<!-- 右侧：占位或自定义插槽 -->
			<view class="right-action" :style="{ marginRight: isWeixin ? (menuButtonWidth + 10) + 'px' : '0px' }">
				<slot name="right"></slot>
			</view>
		</view>
	</view>
	<!-- 占位垫高，防止内容被定位遮挡 -->
	<view v-if="placeholder" :style="{ height: navBarHeight + 'px' }"></view>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const props = defineProps({
	title: {
		type: String,
		default: ''
	},
	showBack: {
		type: Boolean,
		default: true
	},
	placeholder: {
		type: Boolean,
		default: true
	},
	glass: {
		type: Boolean,
		default: true
	},
	background: {
		type: String,
		default: ''
	},
	customBack: {
		type: Function,
		default: null
	}
});

const emit = defineEmits(['back']);

const statusBarHeight = ref(20);
const menuButtonHeight = ref(32);
const menuButtonWidth = ref(87);
const navBarHeight = ref(64);
const isWeixin = ref(false);

onMounted(() => {
	const sysInfo = uni.getSystemInfoSync();
	statusBarHeight.value = sysInfo.statusBarHeight || 20;
	
	// #ifdef MP-WEIXIN
	isWeixin.value = true;
	const menuButton = uni.getMenuButtonBoundingClientRect();
	menuButtonHeight.value = menuButton.height;
	menuButtonWidth.value = menuButton.width;
	navBarHeight.value = menuButton.bottom + (menuButton.top - statusBarHeight.value);
	// #endif
	
	// #ifndef MP-WEIXIN
	menuButtonHeight.value = 44;
	navBarHeight.value = statusBarHeight.value + 44;
	// #endif
});

const handleBack = () => {
	if (props.customBack) {
		props.customBack();
	} else {
		const pages = getCurrentPages();
		if (pages.length > 1) {
			uni.navigateBack();
		} else {
			// 如果没有上一页，默认返回首页
			uni.reLaunch({
				url: '/pages/index/index'
			});
		}
	}
	emit('back');
};
</script>

<style scoped>
.nav-header-container {
	position: fixed;
	top: 0;
	left: 0;
	width: 100%;
	z-index: 999;
	border-bottom: 1px solid rgba(255, 255, 255, 0.4);
	border-radius: 0 0 32rpx 32rpx;
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	justify-content: flex-end;
}

.nav-content {
	display: flex;
	align-items: center;
	padding: 0 30rpx;
	width: 100%;
	position: relative;
	box-sizing: border-box;
}

/* 左侧返回区域 */
.left-action {
	display: flex;
	align-items: center;
	z-index: 10;
}

.back-btn {
	width: 64rpx;
	height: 64rpx;
	border-radius: 50%;
	background-color: rgba(139, 126, 116, 0.04);
	display: flex;
	align-items: center;
	justify-content: center;
	border: 1px solid rgba(139, 126, 116, 0.08);
	transition: all 0.2s cubic-bezier(0.25, 1, 0.5, 1);
}

.back-btn:active {
	background-color: rgba(139, 126, 116, 0.1);
	transform: scale(0.9);
}

.back-icon {
	font-size: 32rpx;
	color: var(--text-dark, #3A3532);
	font-weight: bold;
}

/* 中间标题区域 */
.title-area {
	position: absolute;
	left: 50%;
	transform: translateX(-50%);
	display: flex;
	align-items: center;
	justify-content: center;
	max-width: 50%;
	pointer-events: none;
}

.title-text {
	font-size: 32rpx;
	font-weight: 800;
	color: var(--text-dark, #3A3532);
	letter-spacing: 2rpx;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

/* 右侧操作区域 */
.right-action {
	margin-left: auto;
	display: flex;
	align-items: center;
	z-index: 10;
}
</style>
