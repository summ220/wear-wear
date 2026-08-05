<template>
	<view v-if="show" class="drawer-overlay" @tap="close">
		<view class="drawer-card animate-fade" @tap.stop>
			<view class="drawer-header">
				<text class="drawer-title">今日穿搭打卡</text>
				<text class="drawer-close" @tap="close">×</text>
			</view>
			
			<scroll-view scroll-y class="drawer-body">
				<!-- 选择天气/心情 -->
				<view class="drawer-section">
					<text class="drawer-sec-title">穿衣天气与心情</text>
					<input class="drawer-input" type="text" v-model="form.weather" placeholder="如：晴天 23℃ 晴朗" />
				</view>

				<!-- 选择穿衣时段 -->
				<view class="drawer-section">
					<text class="drawer-sec-title">穿搭时段</text>
					<view class="period-selector">
						<view 
							v-for="p in ['全天', '上午', '下午', '晚上']" 
							:key="p" 
							class="period-btn" 
							:class="{ active: form.period === p }"
							@tap="form.period = p"
						>
							{{ p }}
						</view>
					</view>
				</view>

				<!-- 方式一：选择已有穿搭方案 -->
				<view class="drawer-section">
					<text class="drawer-sec-title">选择已有的穿搭方案</text>
					<scroll-view scroll-x class="outfit-select-scroll" :show-scrollbar="false">
						<view class="outfit-scroll-list">
							<view 
								v-for="item in state.outfits.filter(o => o.characterId === state.currentCharacterId)" 
								:key="item.id"
								class="outfit-select-card"
								:class="{ active: form.selectedOutfitId === item.id }"
								@tap="selectOutfit(item)"
							>
								<text class="select-outfit-name">{{ item.name }}</text>
								<text class="select-outfit-count">{{ item.clothingIds.length }} 件衣物</text>
							</view>
						</view>
					</scroll-view>
				</view>

				<!-- 方式二：自由挑选单品 -->
				<view class="drawer-section">
					<text class="drawer-sec-title">或者自由挑选单品 (已选 {{ form.clothingIds.length }} 件)</text>
					<view class="cloth-pick-grid">
						<view 
							v-for="item in getters.currentAvailableClothings" 
							:key="item.id"
							class="cloth-pick-card"
							:class="{ selected: form.clothingIds.includes(item.id) }"
							@tap="toggleCloth(item.id)"
						>
							<view class="cloth-main-info">
								<image class="pick-img" :src="item.imageUrl" mode="aspectFill"></image>
								<view class="pick-meta">
									<text class="pick-name">{{ item.name }}</text>
									<text class="pick-tag">{{ item.category }} · {{ item.season }}</text>
								</view>
								<view class="pick-checkbox">
									<text v-if="form.clothingIds.includes(item.id)">✓</text>
								</view>
							</view>
							<!-- 如果衣服被选中，展示续穿/送洗的交互条 -->
							<view v-if="form.clothingIds.includes(item.id)" class="dirty-switch-bar" @tap.stop="toggleDirty(item.id)">
								<text class="dirty-switch-icon">🧺</text>
								<text class="dirty-switch-text">{{ form.dirtyIds.includes(item.id) ? '穿完送洗 (入脏衣篓)' : '继续在库 (明天可穿)' }}</text>
							</view>
						</view>
					</view>
					<view v-if="getters.currentAvailableClothings.length === 0" class="no-available-tip">
						衣橱里没有可用的衣物，快去“衣橱”里添加，或者把脏衣服洗洗吧～
					</view>
				</view>

				<!-- 穿衣日记 -->
				<view class="drawer-section">
					<text class="drawer-sec-title">穿衣随笔</text>
					<textarea class="drawer-textarea" v-model="form.note" placeholder="记录今天穿这套衣服的感受或生活碎碎念吧..." placeholder-style="color:#C2B8B2"></textarea>
				</view>
			</scroll-view>

			<view class="drawer-footer">
				<button class="btn btn-cancel" @tap="close">取消</button>
				<button class="btn btn-confirm" @tap="submit">保存打卡</button>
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
	editRecord: {
		type: Object,
		default: null
	}
});

const emit = defineEmits(['close', 'success']);

const form = ref({
	weather: '晴天 22℃',
	period: '全天',
	selectedOutfitId: null,
	clothingIds: [],
	dirtyIds: [], // 送洗的单品ID列表
	note: ''
});

const getDefaultWeather = () => {
	const suggestions = [
		'☀️ 晴天 24℃',
		'☁️ 多云转晴 22℃',
		'🌧️ 小雨 18℃',
		'🍂 微风 21℃',
		'💨 阴天有风 19℃'
	];
	const d = new Date();
	const index = (d.getFullYear() + d.getMonth() + d.getDate() + 3) % suggestions.length;
	return suggestions[index];
};

watch(() => props.show, (newVal) => {
	if (newVal) {
		if (props.editRecord) {
			const rec = props.editRecord;
			const recordDirtyIds = rec.clothingIds.filter(id => {
				const c = state.clothings.find(item => item.id === id);
				return c && c.status === '脏衣篓';
			});
			form.value = {
				weather: rec.weather,
				period: rec.period || '全天',
				selectedOutfitId: rec.outfitId,
				clothingIds: [...rec.clothingIds],
				dirtyIds: recordDirtyIds,
				note: rec.note || ''
			};
		} else {
			form.value = {
				weather: getDefaultWeather(),
				period: '全天',
				selectedOutfitId: null,
				clothingIds: [],
				dirtyIds: [],
				note: ''
			};
		}
	}
});

const close = () => {
	emit('close');
};

const selectOutfit = (outfit) => {
	if (form.value.selectedOutfitId === outfit.id) {
		form.value.selectedOutfitId = null;
		form.value.clothingIds = [];
		form.value.dirtyIds = [];
	} else {
		form.value.selectedOutfitId = outfit.id;
		// 复制穿搭里的单品，但只加入“在库”状态的衣服，排除在脏衣篓的
		form.value.clothingIds = outfit.clothingIds.filter(id => {
			const c = state.clothings.find(item => item.id === id);
			return c && c.status === '在库';
		});
		form.value.dirtyIds = []; // 默认在库
		if (form.value.clothingIds.length < outfit.clothingIds.length) {
			uni.showToast({
				title: '已自动过滤脏衣篓单品',
				icon: 'none'
			});
		}
	}
};

const toggleCloth = (id) => {
	form.value.selectedOutfitId = null;
	const idx = form.value.clothingIds.indexOf(id);
	if (idx > -1) {
		form.value.clothingIds.splice(idx, 1);
		// 取消勾选时，自动从送洗列表中移除
		const dIdx = form.value.dirtyIds.indexOf(id);
		if (dIdx > -1) {
			form.value.dirtyIds.splice(dIdx, 1);
		}
	} else {
		form.value.clothingIds.push(id);
	}
};

const toggleDirty = (id) => {
	const idx = form.value.dirtyIds.indexOf(id);
	if (idx > -1) {
		form.value.dirtyIds.splice(idx, 1);
	} else {
		form.value.dirtyIds.push(id);
	}
	// #ifdef MP-WEIXIN
	uni.vibrateShort({ type: 'light' });
	// #endif
};

const getTodayString = () => {
	const d = new Date();
	const month = String(d.getMonth() + 1).padStart(2, '0');
	const date = String(d.getDate()).padStart(2, '0');
	return `${d.getFullYear()}-${month}-${date}`;
};

const submit = () => {
	if (form.value.clothingIds.length === 0 && !form.value.note.trim()) {
		uni.showToast({ title: '至少选择一件衣服或写点日记吧', icon: 'none' });
		return;
	}
	
	// 如果是编辑已有的打卡记录，且修改了“时段”字段，应当先删除原本旧时段的那条记录防止重复
	if (props.editRecord && props.editRecord.period !== form.value.period) {
		actions.deleteRecord(props.editRecord.id);
	}
	
	actions.addRecord({
		date: getTodayString(),
		period: form.value.period,
		outfitId: form.value.selectedOutfitId,
		clothingIds: form.value.clothingIds,
		weather: form.value.weather,
		note: form.value.note
	});
	
	// 更新送洗的衣服状态
	if (form.value.dirtyIds.length > 0) {
		form.value.dirtyIds.forEach(id => {
			actions.updateClothingStatus(id, '脏衣篓');
		});
	}
	
	// 处理在编辑过程中被“取消送洗”的衣服（从脏衣篓变回在库干净）
	if (props.editRecord) {
		const originalDirtyIds = props.editRecord.clothingIds.filter(id => {
			const c = state.clothings.find(item => item.id === id);
			return c && c.status === '脏衣篓';
		});
		originalDirtyIds.forEach(id => {
			if (!form.value.dirtyIds.includes(id)) {
				actions.updateClothingStatus(id, '在库');
			}
		});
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

.drawer-textarea {
	width: 100%;
	height: 160rpx;
	background-color: var(--card-bg);
	border-radius: 20rpx;
	padding: 24rpx;
	font-size: 26rpx;
	border: 1px solid rgba(139, 126, 116, 0.08);
	line-height: 1.5;
}

.outfit-select-scroll {
	width: 100%;
}

.outfit-scroll-list {
	display: flex;
	gap: 20rpx;
	padding: 4rpx 0;
}

.outfit-select-card {
	flex-shrink: 0;
	width: 260rpx;
	background-color: var(--card-bg);
	border: 1px solid rgba(139, 126, 116, 0.08);
	border-radius: 20rpx;
	padding: 20rpx;
	display: flex;
	flex-direction: column;
	transition: all 0.2s;
}

.outfit-select-card.active {
	background-color: var(--primary-light);
	border-color: var(--primary-color);
}

.select-outfit-name {
	font-size: 24rpx;
	font-weight: 700;
	color: var(--text-dark);
	margin-bottom: 6rpx;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.select-outfit-count {
	font-size: 20rpx;
	color: var(--text-muted);
}

.cloth-pick-grid {
	display: flex;
	flex-wrap: wrap;
	gap: 16rpx;
}

/* 时段选择器 */
.period-selector {
	display: flex;
	gap: 16rpx;
}

.period-btn {
	flex: 1;
	height: 72rpx;
	background-color: var(--card-bg);
	border: 1px solid rgba(139, 126, 116, 0.08);
	border-radius: 16rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 24rpx;
	color: var(--text-muted);
	transition: all 0.2s;
}

.period-btn.active {
	background-color: var(--primary-color);
	color: #FFFFFF;
	border-color: var(--primary-color);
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
	padding: 16rpx 12rpx;
	display: flex;
	flex-direction: column;
	border: 1px solid rgba(139, 126, 116, 0.08);
	position: relative;
	transition: all 0.2s;
}

.cloth-main-info {
	display: flex;
	align-items: center;
	width: 100%;
}

.cloth-pick-card.selected {
	background-color: rgba(139, 126, 116, 0.03);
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

.dirty-switch-bar {
	display: flex;
	align-items: center;
	justify-content: center;
	background-color: var(--bg-color);
	border-radius: 12rpx;
	margin-top: 14rpx;
	padding: 8rpx 0;
	width: 100%;
	border: 1px dashed rgba(139, 126, 116, 0.15);
	transition: all 0.2s;
}

.dirty-switch-bar:active {
	transform: scale(0.97);
	background-color: rgba(139, 126, 116, 0.05);
}

.dirty-switch-icon {
	font-size: 22rpx;
	margin-right: 6rpx;
}

.dirty-switch-text {
	font-size: 18rpx;
	color: var(--text-dark);
	font-weight: bold;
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
