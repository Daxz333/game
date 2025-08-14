import React, { useCallback } from 'react';
import GameCanvas from './components/GameCanvas';
import { useResponsive } from './hooks/useResponsive';

export default function App() {
    useResponsive(); // 设置 rem 基准

    return (
        <div className="game-wrap" role="application" aria-label="测试题">
            <h1 style={{ margin: 0, fontSize: '1.2rem' }}>避障小球（点击屏幕跳跃）</h1>
            <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                <div style={{ width: '100%', maxWidth: 420 }}>
                    <GameCanvas />
                </div>
            </div>
            <div className="controls" style={{ alignSelf: 'center' }}>
                <button onClick={() => location.reload()}>重置（刷新）</button>
                <button onClick={() => alert('点击鼠标，跳得更高。')}>说明</button>
            </div>
            <small style={{ opacity: 0.8, marginTop: '0.4rem' }}>适配：使用 rem / vw / canvas 高 DPI 缩放</small>
        </div>
    );
}
