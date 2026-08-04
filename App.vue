<script>
	export default {
		onLaunch: function() {
			console.log('App Launch')
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		}
	}
</script>

<style>
	/* 每个页面公共css */
	
	/* 全局颜色变量定义 */
	page {
		--bg-color: #FAF9F5;
		--card-bg: #FFFFFF;
		--primary-color: #8B7E74;
		--primary-light: #F1DEC9;
		--text-dark: #3A3532;
		--text-muted: #A29994;
		--text-light: #C2B8B2;
		
		/* 状态色 */
		--status-in: #95A792;
		--status-dirty: #C89595;
		--status-lend: #8AA6A3;
		
		background-color: var(--bg-color);
		color: var(--text-dark);
		font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", "PingFang SC", "Microsoft YaHei", sans-serif;
		font-size: 28rpx;
		line-height: 1.5;
		box-sizing: border-box;
	}
	
	view, scroll-view, swiper, button, input, textarea {
		box-sizing: border-box;
	}

	/* 隐藏所有滚动条 */
	::-webkit-scrollbar {
		display: none !important;
		width: 0 !important;
		height: 0 !important;
		background: transparent !important;
	}
	
	/* 微交互动画定义 */
	@keyframes fadeIn {
		from { opacity: 0; transform: translateY(10rpx); }
		to { opacity: 1; transform: translateY(0); }
	}
	
	@keyframes scaleIn {
		from { transform: scale(0.95); opacity: 0; }
		to { transform: scale(1); opacity: 1; }
	}

	@keyframes swing {
		0%, 100% { transform: rotate(0deg); }
		20% { transform: rotate(8deg); }
		40% { transform: rotate(-6deg); }
		60% { transform: rotate(4deg); }
		80% { transform: rotate(-2deg); }
	}

	.animate-fade {
		animation: fadeIn 0.4s ease-out both;
	}

	.animate-scale {
		animation: scaleIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) both;
	}

	.animate-swing {
		animation: swing 0.6s ease-in-out;
	}
	
	/* 玻璃悬浮卡片效果 */
	.glass-card {
		background: rgba(255, 255, 255, 0.85);
		backdrop-filter: blur(10px);
		border: 1px solid rgba(255, 255, 255, 0.5);
		box-shadow: 0 8px 32px 0 rgba(139, 126, 116, 0.05);
	}
</style>
