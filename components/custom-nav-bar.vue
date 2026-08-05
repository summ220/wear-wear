<template>
	<view class="nav-bar-container glass-card" :style="{ height: navBarHeight + 'px', paddingTop: statusBarHeight + 'px' }">
		<!-- 导航内容区 -->
		<view class="nav-content" :style="{ height: menuButtonHeight + 'px' }">
			<!-- 1. 左侧：情侣/双角色快捷滑块切换 -->
			<view class="couples-switch-row">
				<view 
					v-for="char in mainCharacters" 
					:key="char.id"
					class="avatar-pill"
					:class="{ active: state.currentCharacterId === char.id }"
					@tap="switchCharacter(char.id)"
				>
					<view class="avatar-wrapper">
						<image class="pill-avatar" :src="char.avatar" mode="aspectFill"></image>
						<!-- 伴侣状态小红点：若其衣橱有脏衣且未选定它时显示🧺微动效 -->
						<view 
							v-if="char.id !== state.currentCharacterId && getCharacterDirtyCount(char.id) > 0" 
							class="dirty-badge animate-swing"
						>
							🧺
						</view>
					</view>
					<text class="pill-name">{{ char.name.split('(')[0] }}</text>
				</view>
				
				<!-- 如果角色多于两个，显示管理按钮 -->
				<view v-if="state.characters.length > 2" class="more-indicator" @tap="toggleMoreDropdown">
					<text class="more-dots">•••</text>
				</view>
			</view>

			<!-- 2. 中间：标题 -->
			<view class="title-text">拾衣</view>

			<!-- 3. 右侧：群组/成员管理入口 -->
			<view class="right-actions" :style="{ marginRight: menuButtonWidth + 10 + 'px' }">
				<view class="action-btn" @tap="showAddDialog">
					<text class="action-icon">👥</text>
				</view>
			</view>
		</view>

		<!-- 更多成员下拉浮窗 -->
		<view v-if="showMoreDropdown" class="dropdown-overlay" @tap="closeMoreDropdown">
			<view class="dropdown-menu glass-card animate-scale" :style="{ top: navBarHeight + 6 + 'px' }" @tap.stop>
				<view class="menu-title">所有成员衣橱</view>
				<scroll-view scroll-y class="menu-list" style="max-height: 300rpx;">
					<view 
						v-for="item in state.characters" 
						:key="item.id" 
						class="menu-item"
						:class="{ active: item.id === state.currentCharacterId }"
						@tap="selectCharacterFromMenu(item.id)"
					>
						<image class="menu-avatar" :src="item.avatar" mode="aspectFill"></image>
						<text class="menu-name">{{ item.name }}</text>
						<text v-if="item.id === state.currentCharacterId" class="menu-check">✓</text>
					</view>
				</scroll-view>
			</view>
		</view>

		<!-- 新增/管理成员模态弹窗 -->
		<view v-if="showAddModal" class="modal-overlay" @tap="closeAddModal">
			<view class="modal-card animate-scale" @tap.stop>
				<view class="modal-header">
					<text class="modal-title">成员衣橱管理</text>
					<text class="modal-close" @tap="closeAddModal">×</text>
				</view>
				
				<view class="modal-body">
					<!-- 成员列表（支持删除） -->
					<text class="sec-label">当前成员列表 (长按可删除成员)</text>
					<view class="members-row">
						<view 
							v-for="item in state.characters" 
							:key="item.id" 
							class="member-badge"
							@longpress="confirmDeleteCharacter(item)"
						>
							<image class="badge-avatar" :src="item.avatar" mode="aspectFill"></image>
							<text class="badge-name">{{ item.name.split('(')[0] }}</text>
						</view>
					</view>
					
					<view class="divider"></view>
					
					<!-- 新增成员 -->
					<text class="sec-label">添置新成员衣橱</text>
					<view class="input-group">
						<input class="input" type="text" v-model="newChar.name" placeholder="请输入成员昵称，如：妈妈" placeholder-style="color:#C2B8B2" />
					</view>
					<view class="input-group">
						<view class="gender-selector">
							<view class="gender-btn" :class="{ active: newChar.gender === '女' }" @tap="newChar.gender = '女'">女生</view>
							<view class="gender-btn" :class="{ active: newChar.gender === '男' }" @tap="newChar.gender = '男'">男生</view>
							<view class="gender-btn" :class="{ active: newChar.gender === '保密' }" @tap="newChar.gender = '保密'">其他</view>
						</view>
					</view>
					<view class="input-group">
						<text class="label">选择头像贴图</text>
						<view class="avatar-list">
							<image 
								v-for="(img, idx) in presetAvatars" 
								:key="idx" 
								class="avatar-option" 
								:class="{ selected: newChar.avatar === img }"
								:src="img" 
								mode="aspectFill"
								@tap="newChar.avatar = img"
							></image>
							
							<!-- 自定义上传头像的预览 -->
							<image 
								v-if="customUploadedAvatar"
								class="avatar-option" 
								:class="{ selected: newChar.avatar === customUploadedAvatar }"
								:src="customUploadedAvatar" 
								mode="aspectFill"
								@tap="newChar.avatar = customUploadedAvatar"
							></image>
							
							<!-- 上传自定义头像触发按钮 -->
							<view class="avatar-option btn-upload-avatar" @tap="chooseCustomAvatar">
								<text class="upload-avatar-plus">+</text>
								<text class="upload-avatar-txt">自定义</text>
							</view>
						</view>
					</view>
				</view>
				
				<view class="modal-footer">
					<button class="btn btn-cancel" @tap="closeAddModal">取消</button>
					<button class="btn btn-confirm" @tap="submitCharacter">确认新增</button>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import store from '@/store/index.js';

const { state, getters, actions } = store;

const statusBarHeight = ref(20);
const menuButtonHeight = ref(32);
const menuButtonWidth = ref(87);
const navBarHeight = ref(64);

const showMoreDropdown = ref(false);
const showAddModal = ref(false);

const newChar = ref({
	name: '',
	gender: '女',
	avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
});

const presetAvatars = [
	'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
	'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
	'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
	'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
	'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150'
];

// 计算前两个核心展示的成员（如我、伴侣）
const mainCharacters = computed(() => {
	return state.characters.slice(0, 2);
});

// 计算某个角色的脏衣件数
const getCharacterDirtyCount = (id) => {
	return state.clothings.filter(c => c.characterId === id && c.status === '脏衣篓').length;
};

onMounted(() => {
	const sysInfo = uni.getSystemInfoSync();
	statusBarHeight.value = sysInfo.statusBarHeight || 20;
	
	// #ifdef MP-WEIXIN
	const menuButton = uni.getMenuButtonBoundingClientRect();
	menuButtonHeight.value = menuButton.height;
	menuButtonWidth.value = menuButton.width;
	navBarHeight.value = menuButton.bottom + (menuButton.top - statusBarHeight.value);
	// #endif
	
	// #ifndef MP-WEIXIN
	menuButtonHeight.value = 32;
	navBarHeight.value = statusBarHeight.value + 44;
	// #endif
});

const switchCharacter = (id) => {
	actions.switchCharacter(id);
	// #ifdef MP-WEIXIN
	uni.vibrateShort({ type: 'light' });
	// #endif
	uni.showToast({
		title: `已呈现 ${getters.currentCharacter.name} 的衣橱`,
		icon: 'none'
	});
};

const toggleMoreDropdown = () => {
	showMoreDropdown.value = !showMoreDropdown.value;
};

const closeMoreDropdown = () => {
	showMoreDropdown.value = false;
};

const selectCharacterFromMenu = (id) => {
	switchCharacter(id);
	closeMoreDropdown();
};

const showAddDialog = () => {
	newChar.value = {
		name: '',
		gender: '女',
		avatar: presetAvatars[0]
	};
	showAddModal.value = true;
};

const customUploadedAvatar = ref('');

const chooseCustomAvatar = () => {
	console.log('--- 自定义头像上传按钮被点击 ---');
	
	// 优先尝试微信最新推荐的 chooseMedia API，若没有则平滑降级使用 chooseImage
	if (uni.chooseMedia) {
		uni.chooseMedia({
			count: 1,
			mediaType: ['image'],
			sizeType: ['compressed'],
			sourceType: ['album', 'camera'],
			success: (res) => {
				console.log('chooseMedia 成功获取资源:', res);
				const tempFilePath = res.tempFiles[0]?.tempFilePath;
				if (tempFilePath) {
					customUploadedAvatar.value = tempFilePath;
					newChar.value.avatar = tempFilePath;
				}
			},
			fail: (err) => {
				console.error('chooseMedia 调起失败，尝试降级 chooseImage:', err);
				fallbackChooseImage();
			}
		});
	} else {
		fallbackChooseImage();
	}
};

const fallbackChooseImage = () => {
	uni.chooseImage({
		count: 1,
		sizeType: ['compressed'],
		sourceType: ['album', 'camera'],
		success: (res) => {
			console.log('chooseImage 成功获取图片:', res);
			const tempFilePath = res.tempFilePaths[0];
			if (tempFilePath) {
				customUploadedAvatar.value = tempFilePath;
				newChar.value.avatar = tempFilePath;
			}
		},
		fail: (err) => {
			console.error('chooseImage 最终获取图片失败:', err);
		}
	});
};

const closeAddModal = () => {
	showAddModal.value = false;
	customUploadedAvatar.value = '';
};

const submitCharacter = () => {
	if (!newChar.value.name.trim()) {
		uni.showToast({ title: '请输入角色名字', icon: 'none' });
		return;
	}
	const added = actions.addCharacter({
		name: newChar.value.name.trim(),
		gender: newChar.value.gender,
		avatar: newChar.value.avatar
	});
	switchCharacter(added.id);
	closeAddModal();
};

const confirmDeleteCharacter = (char) => {
	uni.showModal({
		title: '解散衣橱',
		content: `确认解散「${char.name}」的衣橱吗？其下所有衣服、搭配、历史记录都将一并删除，且不可恢复。`,
		success: (res) => {
			if (res.confirm) {
				actions.deleteCharacter(char.id);
				uni.showToast({ title: '已移除', icon: 'none' });
			}
		}
	});
};
</script>

<style scoped>
.nav-bar-container {
	position: fixed;
	top: 0;
	left: 0;
	width: 100%;
	z-index: 999;
	border-bottom: 1px solid rgba(255, 255, 255, 0.4);
	border-radius: 0 0 32rpx 32rpx;
}

.nav-content {
	display: flex;
	align-items: center;
	padding: 0 30rpx;
	width: 100%;
	position: relative;
}

/* 双人头像药丸切换 */
.couples-switch-row {
	display: flex;
	align-items: center;
	gap: 16rpx;
	height: 100%;
}

.avatar-pill {
	display: flex;
	align-items: center;
	background-color: rgba(139, 126, 116, 0.05);
	padding: 4rpx 14rpx 4rpx 6rpx;
	border-radius: 30rpx;
	transition: all 0.3s cubic-bezier(0.25, 1, 0.5, 1);
	border: 1px solid transparent;
}

.avatar-pill.active {
	background-color: var(--card-bg);
	border-color: rgba(139, 126, 116, 0.15);
	box-shadow: 0 4rpx 12rpx rgba(139, 126, 116, 0.06);
	transform: scale(1.05);
}

.avatar-wrapper {
	position: relative;
	width: 44rpx;
	height: 44rpx;
}

.pill-avatar {
	width: 100%;
	height: 100%;
	border-radius: 50%;
	background-color: var(--primary-light);
	filter: grayscale(80%) opacity(70%);
	transition: all 0.3s;
}

.avatar-pill.active .pill-avatar {
	filter: none;
}

.dirty-badge {
	position: absolute;
	top: -6rpx;
	right: -6rpx;
	font-size: 20rpx;
	line-height: 1;
	z-index: 3;
}

.pill-name {
	font-size: 20rpx;
	font-weight: 600;
	color: var(--text-light);
	margin-left: 8rpx;
	transition: color 0.3s;
}

.avatar-pill.active .pill-name {
	color: var(--text-dark);
	font-weight: 700;
}

.more-indicator {
	width: 44rpx;
	height: 44rpx;
	border-radius: 50%;
	background-color: rgba(139, 126, 116, 0.05);
	display: flex;
	align-items: center;
	justify-content: center;
	transition: all 0.2s;
}

.more-indicator:active {
	background-color: rgba(139, 126, 116, 0.1);
}

.more-dots {
	font-size: 16rpx;
	color: var(--text-muted);
	font-weight: bold;
}

/* 标题 */
.title-text {
	position: absolute;
	left: 50%;
	transform: translateX(-50%);
	font-size: 32rpx;
	font-weight: 800;
	color: var(--text-dark);
	letter-spacing: 4rpx;
	pointer-events: none;
}

/* 右侧管理操作 */
.right-actions {
	margin-left: auto;
	display: flex;
	align-items: center;
}

.action-btn {
	width: 52rpx;
	height: 52rpx;
	border-radius: 50%;
	background-color: rgba(139, 126, 116, 0.04);
	display: flex;
	align-items: center;
	justify-content: center;
	border: 1px solid rgba(139, 126, 116, 0.08);
	transition: all 0.2s;
}

.action-btn:active {
	background-color: rgba(139, 126, 116, 0.08);
	transform: scale(0.95);
}

.action-icon {
	font-size: 24rpx;
}

/* 下拉菜单 */
.dropdown-overlay {
	position: fixed;
	top: 0;
	left: 0;
	width: 100vw;
	height: 100vh;
	background: transparent;
	z-index: 998;
}

.dropdown-menu {
	position: absolute;
	left: 30rpx;
	width: 320rpx;
	border-radius: 24rpx;
	padding: 20rpx;
	box-shadow: 0 16rpx 48rpx rgba(139, 126, 116, 0.1);
	z-index: 999;
}

.menu-title {
	font-size: 20rpx;
	color: var(--text-light);
	margin-bottom: 12rpx;
	padding-left: 8rpx;
	font-weight: bold;
}

.menu-item {
	display: flex;
	align-items: center;
	padding: 12rpx 8rpx;
	border-radius: 16rpx;
	margin-bottom: 2rpx;
}

.menu-item:active {
	background: rgba(139, 126, 116, 0.05);
}

.menu-item.active {
	background: rgba(139, 126, 116, 0.08);
}

.menu-avatar {
	width: 38rpx;
	height: 38rpx;
	border-radius: 50%;
	background-color: var(--primary-light);
}

.menu-name {
	font-size: 24rpx;
	color: var(--text-dark);
	margin-left: 12rpx;
	flex: 1;
	font-weight: 600;
}

.menu-check {
	font-size: 22rpx;
	color: var(--primary-color);
	font-weight: bold;
}

/* 模态弹窗 */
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
	width: 580rpx;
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

.modal-body {
	margin-bottom: 40rpx;
}

.sec-label {
	font-size: 22rpx;
	color: var(--text-muted);
	font-weight: 700;
	margin-bottom: 16rpx;
	display: block;
}

.members-row {
	display: flex;
	flex-wrap: wrap;
	gap: 16rpx;
	margin-bottom: 30rpx;
}

.member-badge {
	display: flex;
	align-items: center;
	background-color: var(--bg-color);
	border-radius: 20rpx;
	padding: 6rpx 16rpx 6rpx 8rpx;
	border: 1px solid rgba(139, 126, 116, 0.08);
}

.badge-avatar {
	width: 36rpx;
	height: 36rpx;
	border-radius: 50%;
	background-color: var(--primary-light);
}

.badge-name {
	font-size: 22rpx;
	font-weight: 600;
	color: var(--text-dark);
	margin-left: 8rpx;
}

.divider {
	height: 1px;
	background-color: rgba(139, 126, 116, 0.08);
	margin: 24rpx 0;
}

.input-group {
	margin-bottom: 20rpx;
}

.input-group:last-child {
	margin-bottom: 0;
}

.label {
	font-size: 22rpx;
	color: var(--text-muted);
	margin-bottom: 10rpx;
	display: block;
	font-weight: 600;
}

.input {
	width: 100%;
	height: 80rpx;
	background-color: var(--bg-color);
	border-radius: 20rpx;
	padding: 0 24rpx;
	font-size: 26rpx;
	color: var(--text-dark);
	border: 1px solid rgba(139, 126, 116, 0.1);
}

.gender-selector {
	display: flex;
	gap: 16rpx;
}

.gender-btn {
	flex: 1;
	height: 72rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background-color: var(--bg-color);
	border-radius: 16rpx;
	font-size: 24rpx;
	color: var(--text-muted);
	border: 1px solid rgba(139, 126, 116, 0.08);
	transition: all 0.2s;
}

.gender-btn.active {
	background-color: var(--primary-color);
	color: #FFFFFF;
	border-color: var(--primary-color);
}

.avatar-list {
	display: flex;
	justify-content: space-between;
	margin-top: 10rpx;
}

.avatar-option {
	width: 76rpx;
	height: 76rpx;
	border-radius: 50%;
	border: 4rpx solid transparent;
	transition: all 0.2s;
	background-color: var(--bg-color);
}

.avatar-option.selected {
	border-color: var(--primary-color);
	transform: scale(1.1);
}

.btn-upload-avatar {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	border: 2rpx dashed rgba(139, 126, 116, 0.3);
	background-color: rgba(139, 126, 116, 0.03);
	box-sizing: border-box;
}

.upload-avatar-plus {
	font-size: 20rpx;
	font-weight: bold;
	color: var(--text-muted);
	line-height: 1;
}

.upload-avatar-txt {
	font-size: 14rpx;
	color: var(--text-light);
	margin-top: 2rpx;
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

.btn::after {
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
