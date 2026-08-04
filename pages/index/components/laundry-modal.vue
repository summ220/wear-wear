<template>
	<view v-if="show" class="modal-overlay" @tap="close">
		<view class="modal-card animate-scale" @tap.stop>
			<view class="modal-header">
				<text class="modal-title">脏衣篓清单 ({{ getters.currentDirtyClothings.length }}件)</text>
				<text class="modal-close" @tap="close">×</text>
			</view>
			
			<scroll-view scroll-y class="laundry-list-scroll">
				<view class="laundry-grid">
					<view v-for="item in getters.currentDirtyClothings" :key="item.id" class="laundry-item">
						<image class="laundry-img" :src="item.imageUrl" mode="aspectFill"></image>
						<view class="laundry-item-info">
							<text class="laundry-item-name">{{ item.name }}</text>
							<text class="laundry-item-time">入篓：{{ getFriendlyDirtyTime(item.dirtyTime) }}</text>
						</view>
					</view>
				</view>
			</scroll-view>
			
			<view class="modal-footer" style="margin-top: 30rpx;">
				<button class="btn btn-cancel" @tap="close">取消</button>
				<button class="btn btn-confirm" @tap="washAll">一键全部洗净归库</button>
			</view>
		</view>
	</view>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue';
import store from '@/store/index.js';

const { getters, actions } = store;

const props = defineProps({
	show: {
		type: Boolean,
		default: false
	}
});

const emit = defineEmits(['close', 'success']);

const close = () => {
	emit('close');
};

const getFriendlyDirtyTime = (time) => {
	if (!time) return '刚刚';
	const diff = Date.now() - time;
	const days = Math.floor(diff / (24 * 3600 * 1000));
	if (days === 0) return '今天';
	return `${days}天前`;
};

const washAll = () => {
	actions.washAllCurrentDirty();
	emit('success');
	close();
};
</script>

<style scoped>
.modal-overlay {
	position: fixed;
	top: 0;
	left: 0;
	width: 100vw;
	height: 100vh;
	background: rgba(58, 53, 50, 0.4);
	backdrop-filter: blur(4px);
	z-index: 1000;
	display: flex;
	align-items: center;
	justify-content: center;
}

.modal-card {
	width: 600rpx;
	background: var(--card-bg);
	border-radius: 32rpx;
	padding: 40rpx;
	box-shadow: 0 24rpx 64rpx rgba(0, 0, 0, 0.1);
}

.modal-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 30rpx;
}

.modal-title {
	font-size: 30rpx;
	font-weight: 700;
	color: var(--text-dark);
}

.modal-close {
	font-size: 44rpx;
	color: var(--text-light);
	line-height: 1;
	padding: 10rpx;
}

.laundry-list-scroll {
	max-height: 480rpx;
}

.laundry-grid {
	display: flex;
	flex-direction: column;
	gap: 20rpx;
}

.laundry-item {
	display: flex;
	align-items: center;
}

.laundry-img {
	width: 90rpx;
	height: 90rpx;
	border-radius: 16rpx;
	background-color: var(--bg-color);
}

.laundry-item-info {
	margin-left: 20rpx;
}

.laundry-item-name {
	font-size: 26rpx;
	font-weight: 700;
	color: var(--text-dark);
	display: block;
}

.laundry-item-time {
	font-size: 20rpx;
	color: var(--status-dirty);
	font-weight: 500;
}

.modal-footer {
	display: flex;
	gap: 20rpx;
}

.btn {
	flex: 1;
	height: 88rpx;
	border-radius: 22rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 28rpx;
	font-weight: 600;
	border: none;
}

.btn-cancel {
	background-color: var(--bg-color);
	color: var(--text-muted);
}

.btn-confirm {
	background-color: var(--primary-color);
	color: #FFFFFF;
	box-shadow: 0 10rpx 24rpx rgba(139, 126, 116, 0.2);
}
</style>
