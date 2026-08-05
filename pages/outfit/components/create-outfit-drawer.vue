<template>
	<view v-if="show" class="drawer-overlay" @tap="close">
		<view class="drawer-card animate-fade" @tap.stop>
			<view class="drawer-header">
				<text class="drawer-title">{{ editId ? '编辑搭配方案' : '新建搭配方案' }}</text>
				<text class="drawer-close" @tap="close">×</text>
			</view>
			
			<scroll-view scroll-y class="drawer-body">
				<!-- 1. 方案名称 -->
				<view class="drawer-section">
					<text class="drawer-sec-title">方案名称</text>
					<input class="drawer-input" type="text" v-model="form.name" placeholder="例如：日系秋日元气风" />
				</view>

				<!-- 2. 适用季节 -->
				<view class="drawer-section">
					<text class="drawer-sec-title">适合季节</text>
					<view class="grid-selector">
						<view 
							v-for="sea in ['春', '夏', '秋', '冬', '通用']" 
							:key="sea"
							class="grid-selector-item"
							:class="{ active: form.season === sea }"
							@tap="form.season = sea"
						>
							{{ sea }}
						</view>
					</view>
				</view>

				<!-- 3. 选择衣服单品 -->
				<view class="drawer-section">
					<text class="drawer-sec-title">挑选单品 (已选 {{ form.clothingIds.length }} 件)</text>
					<view class="cloth-pick-grid">
						<view 
							v-for="item in getters.currentAvailableClothings" 
							:key="item.id"
							class="cloth-pick-card"
							:class="{ selected: form.clothingIds.includes(item.id) }"
							@tap="toggleCloth(item.id)"
						>
							<image class="pick-img" :src="item.imageUrl" mode="aspectFill"></image>
							<view class="pick-meta">
								<text class="pick-name">{{ item.name }}</text>
								<text class="pick-tag">{{ item.category }} · {{ item.season }}</text>
							</view>
							<view class="pick-checkbox">
								<text v-if="form.clothingIds.includes(item.id)">✓</text>
							</view>
						</view>
					</view>
					<view v-if="getters.currentAvailableClothings.length === 0" class="no-available-tip">
						衣橱里没有可选择的“在库”衣服，快去洗洗或添加一些衣服吧～
					</view>
				</view>
			</scroll-view>

			<view class="drawer-footer">
				<button class="btn btn-cancel" @tap="close">取消</button>
				<button class="btn btn-confirm" @tap="submit">确认搭配</button>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, watch, defineProps, defineEmits } from 'vue';
import store from '@/store/index.js';

const { state, getters, actions } = store;

const props = defineProps({
	show: {
		type: Boolean,
		default: false
	},
	editId: {
		type: String,
		default: ''
	}
});

const emit = defineEmits(['close', 'success']);

const form = ref({
	name: '',
	season: '春',
	clothingIds: []
});

watch(() => [props.show, props.editId], ([showVal, editIdVal]) => {
	if (showVal) {
		if (editIdVal) {
			const o = state.outfits.find(item => item.id === editIdVal);
			if (o) {
				form.value = {
					name: o.name,
					season: o.season,
					clothingIds: [...o.clothingIds]
				};
				return;
			}
		}
		form.value = {
			name: '',
			season: '春',
			clothingIds: []
		};
	}
}, { immediate: true });

const close = () => {
	emit('close');
};

const toggleCloth = (id) => {
	const idx = form.value.clothingIds.indexOf(id);
	if (idx > -1) {
		form.value.clothingIds.splice(idx, 1);
	} else {
		form.value.clothingIds.push(id);
	}
};

const submit = () => {
	if (!form.value.name.trim()) {
		uni.showToast({ title: '请输入搭配名称', icon: 'none' });
		return;
	}
	if (form.value.clothingIds.length === 0) {
		uni.showToast({ title: '至少挑选一件衣服加入搭配', icon: 'none' });
		return;
	}
	
	const payload = {
		name: form.value.name.trim(),
		clothingIds: form.value.clothingIds,
		season: form.value.season
	};
	
	if (props.editId) {
		actions.updateOutfit(props.editId, payload);
	} else {
		actions.addOutfit(payload);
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

.cloth-pick-grid {
	display: flex;
	flex-wrap: wrap;
	gap: 16rpx;
}

.cloth-pick-card {
	width: calc(50% - 8rpx);
	background-color: var(--card-bg);
	border-radius: 20rpx;
	padding: 12rpx;
	display: flex;
	align-items: center;
	border: 1px solid rgba(139, 126, 116, 0.08);
	position: relative;
	transition: all 0.2s;
}

.cloth-pick-card.selected {
	background-color: rgba(139, 126, 116, 0.05);
	border-color: var(--primary-color);
}

.pick-img {
	width: 80rpx;
	height: 80rpx;
	border-radius: 12rpx;
	background-color: var(--bg-color);
}

.pick-meta {
	margin-left: 16rpx;
	flex: 1;
	overflow: hidden;
}

.pick-name {
	font-size: 22rpx;
	font-weight: 700;
	color: var(--text-dark);
	display: block;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.pick-tag {
	font-size: 18rpx;
	color: var(--text-light);
}

.pick-checkbox {
	width: 32rpx;
	height: 32rpx;
	border-radius: 50%;
	border: 2rpx solid var(--text-light);
	display: flex;
	align-items: center;
	justify-content: center;
	margin-left: 10rpx;
	font-size: 20rpx;
	color: transparent;
}

.cloth-pick-card.selected .pick-checkbox {
	background-color: var(--primary-color);
	border-color: var(--primary-color);
	color: #FFFFFF;
}

.no-available-tip {
	font-size: 22rpx;
	color: var(--text-light);
	text-align: center;
	padding: 30rpx 0;
	width: 100%;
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
