<template>
	<view v-if="show" class="drawer-overlay" @tap="close">
		<view class="drawer-card animate-fade" @tap.stop>
			<view class="drawer-header">
				<text class="drawer-title">{{ editId ? '编辑衣物信息' : '添置新衣物' }}</text>
				<text class="drawer-close" @tap="close">×</text>
			</view>
			
			<scroll-view scroll-y class="drawer-body">
				<!-- 1. 上传图片 -->
				<view class="drawer-section">
					<text class="drawer-sec-title">衣物照片</text>
					<view class="image-picker-box">
						<view v-if="form.imageUrl" class="picked-image-wrap" @tap="chooseImage">
							<image class="picked-image" :src="form.imageUrl" mode="aspectFill"></image>
							<view class="repick-mask">重新上传</view>
						</view>
						<view v-else class="upload-placeholder" @tap="chooseImage">
							<text class="upload-icon">📷</text>
							<text class="upload-text">拍照或相册选择</text>
						</view>
					</view>
					
					<!-- 预设美图选择 -->
					<text class="preset-label">或者选择预设简约贴图：</text>
					<scroll-view scroll-x class="preset-scroll" :show-scrollbar="false">
						<view class="preset-images-list">
							<image 
								v-for="(img, idx) in presetClothImages" 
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

				<!-- 2. 名称 -->
				<view class="drawer-section">
					<text class="drawer-sec-title">衣服名称</text>
					<input class="drawer-input" type="text" v-model="form.name" placeholder="例如：燕麦色针织开衫" />
				</view>

				<!-- 3. 分类 -->
				<view class="drawer-section">
					<text class="drawer-sec-title">选择分类</text>
					<view class="grid-selector">
						<view 
							v-for="cat in categories" 
							:key="cat"
							class="grid-selector-item"
							:class="{ active: form.category === cat }"
							@tap="form.category = cat"
						>
							{{ cat }}
						</view>
					</view>
				</view>

				<!-- 4. 适用季节 -->
				<view class="drawer-section">
					<text class="drawer-sec-title">适用季节</text>
					<view class="grid-selector">
						<view 
							v-for="sea in seasons" 
							:key="sea"
							class="grid-selector-item"
							:class="{ active: form.season === sea }"
							@tap="form.season = sea"
						>
							{{ sea }}
						</view>
					</view>
				</view>

				<!-- 5. 购买价格 -->
				<view class="drawer-section">
					<text class="drawer-sec-title">购买价格 (选填，用于性价比分析)</text>
					<view class="price-input-row">
						<text class="price-symbol">￥</text>
						<input class="drawer-input-price" type="number" v-model.number="form.price" placeholder="如 299 (留空或 0 为未记录)" />
					</view>
				</view>
			</scroll-view>

			<view class="drawer-footer">
				<button class="btn btn-cancel" @tap="close">取消</button>
				<button class="btn btn-confirm" @tap="submit">加入衣橱</button>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, watch, defineProps, defineEmits } from 'vue';
import store from '@/store/index.js';

const { state, actions } = store;

const props = defineProps({
	show: {
		type: Boolean,
		default: false
	},
	defaultCategory: {
		type: String,
		default: '上装'
	},
	defaultSeason: {
		type: String,
		default: '四季'
	},
	editId: {
		type: String,
		default: ''
	}
});

const emit = defineEmits(['close', 'success']);

const categories = ['外套', '上装', '下装', '裙装', '鞋履', '包袋', '配饰', '帽子', '内衣/家居'];
const seasons = ['春', '夏', '秋', '冬', '四季'];

const presetClothImages = [
	'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=400',
	'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400',
	'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400',
	'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400',
	'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=400',
	'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400',
	'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=400'
];

const form = ref({
	name: '',
	imageUrl: '',
	category: '上装',
	season: '四季',
	price: ''
});

watch(() => [props.show, props.editId], ([showVal, editIdVal]) => {
	if (showVal) {
		if (editIdVal) {
			const item = state.clothings.find(c => c.id === editIdVal);
			if (item) {
				form.value = {
					name: item.name,
					imageUrl: item.imageUrl,
					category: item.category,
					season: item.season,
					price: item.price ? String(item.price) : ''
				};
				return;
			}
		}
		form.value = {
			name: '',
			imageUrl: presetClothImages[0],
			category: props.defaultCategory !== '全部' ? props.defaultCategory : '上装',
			season: props.defaultSeason !== '全部' ? props.defaultSeason : '四季',
			price: ''
		};
	}
}, { immediate: true });

const close = () => {
	emit('close');
};

const chooseImage = () => {
	uni.chooseImage({
		count: 1,
		sizeType: ['compressed'],
		sourceType: ['album', 'camera'],
		success: (res) => {
			form.value.imageUrl = res.tempFilePaths[0];
		}
	});
};

const submit = () => {
	if (!form.value.name.trim()) {
		uni.showToast({ title: '请输入衣服名称', icon: 'none' });
		return;
	}
	if (!form.value.imageUrl) {
		uni.showToast({ title: '请选择衣服图片', icon: 'none' });
		return;
	}
	
	const payload = {
		name: form.value.name.trim(),
		imageUrl: form.value.imageUrl,
		category: form.value.category,
		season: form.value.season,
		price: Number(form.value.price) || 0
	};
	
	if (props.editId) {
		actions.updateClothingDetail(props.editId, payload);
	} else {
		actions.addClothing(payload);
	}
	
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

.image-picker-box {
	width: 100%;
	height: 240rpx;
	border-radius: 24rpx;
	background-color: var(--card-bg);
	border: 1px dashed rgba(139, 126, 116, 0.2);
	overflow: hidden;
}

.upload-placeholder {
	width: 100%;
	height: 100%;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
}

.upload-icon {
	font-size: 48rpx;
	margin-bottom: 12rpx;
}

.upload-text {
	font-size: 22rpx;
	color: var(--text-light);
}

.picked-image-wrap {
	width: 100%;
	height: 100%;
	position: relative;
}

.picked-image {
	width: 100%;
	height: 100%;
}

.repick-mask {
	position: absolute;
	bottom: 0;
	left: 0;
	width: 100%;
	background: rgba(58, 53, 50, 0.6);
	color: #FFFFFF;
	font-size: 22rpx;
	text-align: center;
	padding: 10rpx 0;
	backdrop-filter: blur(2px);
}

.preset-label {
	font-size: 22rpx;
	color: var(--text-muted);
	margin-top: 16rpx;
	display: block;
}

.preset-scroll {
	width: 100%;
	margin-top: 10rpx;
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

.price-input-row {
	display: flex;
	align-items: center;
	background-color: var(--card-bg);
	border: 1px solid rgba(139, 126, 116, 0.08);
	border-radius: 20rpx;
	padding: 0 24rpx;
}

.price-symbol {
	font-size: 28rpx;
	font-weight: bold;
	color: var(--text-muted);
	margin-right: 12rpx;
}

.drawer-input-price {
	flex: 1;
	height: 88rpx;
	font-size: 26rpx;
	color: var(--text-dark);
}
</style>
