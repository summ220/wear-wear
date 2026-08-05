<template>
	<view v-if="show" class="drawer-overlay" @tap="close">
		<view class="drawer-card animate-fade" @tap.stop>
			<view class="drawer-header">
				<text class="drawer-title">许愿新衣物</text>
				<text class="drawer-close" @tap="close">×</text>
			</view>
			
			<scroll-view scroll-y class="drawer-body">
				<!-- 1. 衣服名称 -->
				<view class="drawer-section">
					<text class="drawer-sec-title">想买的衣服名称</text>
					<input class="drawer-input" type="text" v-model="form.name" placeholder="例如：法式纯白棉麻衬衫" />
				</view>

				<!-- 2. 预算 -->
				<view class="drawer-section">
					<text class="drawer-sec-title">预算价格 (元)</text>
					<input class="drawer-input" type="number" v-model="form.price" placeholder="请输入大致价格" />
				</view>

				<!-- 3. 分类 -->
				<view class="drawer-section">
					<text class="drawer-sec-title">选择品类</text>
					<view class="grid-selector">
						<view 
							v-for="cat in ['外套', '上装', '下装', '裙装', '鞋履', '包袋', '配饰', '帽子', '内衣/家居']" 
							:key="cat"
							class="grid-selector-item"
							:class="{ active: form.category === cat }"
							@tap="form.category = cat"
						>
							{{ cat }}
						</view>
					</view>
				</view>

				<!-- 4. 适合季节 -->
				<view class="drawer-section">
					<text class="drawer-sec-title">适合季节</text>
					<view class="grid-selector">
						<view 
							v-for="sea in ['春', '夏', '秋', '冬', '四季']" 
							:key="sea"
							class="grid-selector-item"
							:class="{ active: form.season === sea }"
							@tap="form.season = sea"
						>
							{{ sea }}
						</view>
					</view>
				</view>

				<!-- 5. 参考图选择 -->
				<view class="drawer-section">
					<text class="drawer-sec-title">参考图 (点击切换)</text>
					<scroll-view scroll-x class="preset-scroll" :show-scrollbar="false">
						<view class="preset-images-list">
							<image 
								v-for="(img, idx) in presetWishImages" 
								:key="idx"
								class="preset-img-option"
								:class="{ active: form.imageUrl === img }"
								:src="img"
								mode="aspectFill"
								@tap="form.imageUrl = img"
							></image>
						</view>
					</scroll-view>
				</view>
			</scroll-view>

			<view class="drawer-footer">
				<button class="btn btn-cancel" @tap="close">取消</button>
				<button class="btn btn-confirm" @tap="submit">写入心愿单</button>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, watch, defineProps, defineEmits } from 'vue';
import store from '@/store/index.js';

const { actions } = store;

const props = defineProps({
	show: {
		type: Boolean,
		default: false
	}
});

const emit = defineEmits(['close', 'success']);

const presetWishImages = [
	'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400',
	'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
	'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400',
	'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=400',
	'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400'
];

const form = ref({
	name: '',
	price: '',
	category: '上装',
	season: '四季',
	imageUrl: ''
});

watch(() => props.show, (newVal) => {
	if (newVal) {
		form.value = {
			name: '',
			price: '',
			category: '上装',
			season: '四季',
			imageUrl: presetWishImages[0]
		};
	}
});

const close = () => {
	emit('close');
};

const submit = () => {
	if (!form.value.name.trim()) {
		uni.showToast({ title: '请输入衣服名称', icon: 'none' });
		return;
	}
	if (!form.value.price) {
		uni.showToast({ title: '请输入预算价格', icon: 'none' });
		return;
	}
	
	actions.addWish({
		name: form.value.name.trim(),
		price: form.value.price,
		category: form.value.category,
		season: form.value.season,
		imageUrl: form.value.imageUrl
	});
	
	emit('success');
	close();
};
</script>

<style scoped>
.drawer-overlay {
	position: fixed;
	top: 0;
	left: 0;
	width: 100vw;
	height: 100vh;
	background: rgba(58, 53, 50, 0.4);
	backdrop-filter: blur(4px);
	z-index: 1000;
	display: flex;
	align-items: flex-end;
}

.drawer-card {
	width: 100%;
	max-height: 85vh;
	background-color: var(--bg-color);
	border-radius: 40rpx 40rpx 0 0;
	padding: 40rpx 40rpx 0 40rpx;
	display: flex;
	flex-direction: column;
	box-shadow: 0 -12rpx 36rpx rgba(0,0,0,0.08);
}

.drawer-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding-bottom: 24rpx;
	border-bottom: 1px solid rgba(139, 126, 116, 0.1);
}

.drawer-title {
	font-size: 32rpx;
	font-weight: 700;
	color: var(--text-dark);
}

.drawer-close {
	font-size: 48rpx;
	color: var(--text-light);
	padding: 10rpx;
	line-height: 1;
}

.drawer-body {
	flex: 1;
	overflow-y: scroll;
	padding: 30rpx 0 60rpx 0;
}

.drawer-section {
	margin-bottom: 40rpx;
}

.drawer-sec-title {
	font-size: 26rpx;
	font-weight: 700;
	color: var(--text-dark);
	margin-bottom: 20rpx;
	display: block;
}

.drawer-input {
	width: 100%;
	height: 80rpx;
	background-color: var(--card-bg);
	border-radius: 20rpx;
	padding: 0 24rpx;
	font-size: 26rpx;
	border: 1px solid rgba(139, 126, 116, 0.08);
}

.grid-selector {
	display: flex;
	flex-wrap: wrap;
	gap: 16rpx;
}

.grid-selector-item {
	padding: 16rpx 36rpx;
	background-color: var(--card-bg);
	border-radius: 20rpx;
	font-size: 24rpx;
	color: var(--text-muted);
	border: 1px solid rgba(139, 126, 116, 0.08);
	transition: all 0.2s;
	font-weight: 500;
}

.grid-selector-item.active {
	background-color: var(--primary-color);
	color: #FFFFFF;
	border-color: var(--primary-color);
	box-shadow: 0 6rpx 16rpx rgba(139, 126, 116, 0.15);
}

.preset-scroll {
	width: 100%;
}

.preset-images-list {
	display: flex;
	gap: 16rpx;
	padding: 6rpx 0;
}

.preset-img-option {
	flex-shrink: 0;
	width: 100rpx;
	height: 100rpx;
	border-radius: 16rpx;
	border: 4rpx solid transparent;
	transition: all 0.2s;
}

.preset-img-option.active {
	border-color: var(--primary-color);
	transform: scale(1.05);
}

.drawer-footer {
	padding: 20rpx 0 40rpx 0;
	display: flex;
	gap: 20rpx;
	background-color: var(--bg-color);
	border-top: 1px solid rgba(139, 126, 116, 0.08);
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
