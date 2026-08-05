<template>
	<view v-if="show" class="drawer-overlay" @tap="close">
		<view class="drawer-card animate-fade" @tap.stop>
			<view class="drawer-header">
				<text class="drawer-title">规划「周{{ dayName }}」的穿搭</text>
				<text class="drawer-close" @tap="close">×</text>
			</view>
			
			<scroll-view scroll-y class="drawer-body">
				<!-- 伴侣助攻规划选项 -->
				<view class="drawer-section check-section">
					<view class="partner-checkbox-row" @tap="form.byPartner = !form.byPartner">
						<view class="partner-checkbox" :class="{ checked: form.byPartner }">
							<text v-if="form.byPartner">✓</text>
						</view>
						<view class="partner-checkbox-label">
							<text class="p-title">以伴侣身份代劳规划</text>
							<text class="p-desc">勾选后，这套衣服将以伴侣身份贴心留言推荐</text>
						</view>
					</view>
				</view>

				<!-- 方式一：快速套用已有穿搭方案 -->
				<view class="drawer-section">
					<text class="drawer-sec-title">一键套用搭配方案</text>
					<scroll-view scroll-x class="outfit-select-scroll" :show-scrollbar="false">
						<view class="outfit-scroll-list">
							<view 
								v-for="item in getters.currentOutfits" 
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
					<text class="drawer-sec-title">或者自由挑选干净单品 (已选 {{ form.clothingIds.length }} 件)</text>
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
						衣橱里没有可用的衣物，快去“衣橱”里添加，或者把脏衣服洗洗吧～
					</view>
				</view>

				<!-- 规划备忘/伴侣寄语 -->
				<view class="drawer-section">
					<text class="drawer-sec-title">{{ form.byPartner ? '给对方的贴心留言' : '规划小贴士 / 备忘' }}</text>
					<textarea 
						class="drawer-textarea" 
						v-model="form.note" 
						:placeholder="form.byPartner ? '例如：这套风衣给你配好了，周一风大，记得围上围巾哦 🧣' : '例如：周一重要会议，配正装西服'"
						placeholder-style="color:#C2B8B2"
					></textarea>
				</view>
			</scroll-view>

			<view class="drawer-footer">
				<button class="btn btn-cancel" @tap="close">取消</button>
				<button class="btn btn-confirm" @tap="submit">保存规划</button>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, watch, computed, defineProps, defineEmits } from 'vue';
import store from '@/store/index.js';

const { state, getters, actions } = store;

const props = defineProps({
	show: {
		type: Boolean,
		default: false
	},
	dayOfWeek: {
		type: Number,
		default: 1
	},
	editPlan: {
		type: Object,
		default: null
	}
});

const emit = defineEmits(['close', 'success']);

const dayNames = ['一', '二', '三', '四', '五', '六', '日'];
const dayName = computed(() => dayNames[props.dayOfWeek - 1] || '一');

const form = ref({
	selectedOutfitId: null,
	clothingIds: [],
	byPartner: false,
	note: ''
});

watch(() => props.show, (newVal) => {
	if (newVal) {
		if (props.editPlan) {
			const plan = props.editPlan;
			// 判断是否是伴侣规划的（即 plannerId 不等于当前选定 characterId）
			const isByPartner = plan.plannerId && plan.plannerId !== state.currentCharacterId;
			form.value = {
				selectedOutfitId: plan.outfitId,
				clothingIds: [...plan.clothingIds],
				byPartner: isByPartner,
				note: plan.note || ''
			};
		} else {
			form.value = {
				selectedOutfitId: null,
				clothingIds: [],
				byPartner: false,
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
	} else {
		form.value.selectedOutfitId = outfit.id;
		// 自动填充该方案里的干净单品
		form.value.clothingIds = outfit.clothingIds.filter(id => {
			const c = state.clothings.find(item => item.id === id);
			return c && c.status === '在库';
		});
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
	} else {
		form.value.clothingIds.push(id);
	}
};

const submit = () => {
	if (form.value.clothingIds.length === 0) {
		uni.showToast({ title: '请至少规划一件衣物哦', icon: 'none' });
		return;
	}
	
	// 如果勾选了伴侣代劳，找到伴侣的ID作为 plannerId
	let plannerId = state.currentCharacterId;
	if (form.value.byPartner) {
		// 寻找伴侣角色
		const partner = state.characters.find(c => c.id !== state.currentCharacterId);
		if (partner) {
			plannerId = partner.id;
		}
	}

	actions.saveWeeklyPlan({
		dayOfWeek: props.dayOfWeek,
		outfitId: form.value.selectedOutfitId,
		clothingIds: form.value.clothingIds,
		note: form.value.note,
		plannerId: plannerId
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

.check-section {
	background-color: rgba(139, 126, 116, 0.03);
	border-radius: 20rpx;
	padding: 24rpx;
	border: 1px dashed rgba(139, 126, 116, 0.1);
}

.partner-checkbox-row {
	display: flex;
	align-items: center;
}

.partner-checkbox {
	width: 38rpx;
	height: 38rpx;
	border-radius: 10rpx;
	border: 2rpx solid var(--text-light);
	display: flex;
	align-items: center;
	justify-content: center;
	margin-right: 18rpx;
	font-size: 24rpx;
	color: transparent;
	background-color: var(--card-bg);
	transition: all 0.2s;
}

.partner-checkbox.checked {
	background-color: var(--primary-color);
	border-color: var(--primary-color);
	color: #FFFFFF;
}

.partner-checkbox-label {
	display: flex;
	flex-direction: column;
}

.p-title {
	font-size: 24rpx;
	font-weight: 700;
	color: var(--text-dark);
}

.p-desc {
	font-size: 18rpx;
	color: var(--text-light);
	margin-top: 4rpx;
}

.drawer-sec-title {
	font-size: 26rpx;
	font-weight: 700;
	color: var(--text-dark);
	margin-bottom: 20rpx;
	display: block;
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
