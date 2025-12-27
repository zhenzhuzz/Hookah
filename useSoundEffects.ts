import { useRef, useCallback } from 'react';

/**
 * 使用 Web Audio API 合成音效的 Hook
 * 每个操作都有独特的、符合情感的音效设计
 */
export function useSoundEffects() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const isEnabledRef = useRef(true);

  const initAudio = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
    return audioContextRef.current;
  }, []);

  /**
   * 收藏音效 - 温暖上升的和弦
   * 表达喜悦、收获的情感
   */
  const playAddFavorite = useCallback(() => {
    if (!isEnabledRef.current) return;

    try {
      const ctx = initAudio();
      const now = ctx.currentTime;

      // C大调上升和弦 (C-E-G)
      const notes = [
        { freq: 523.25, delay: 0, duration: 0.3 },      // C5
        { freq: 659.25, delay: 0.05, duration: 0.25 },  // E5
        { freq: 783.99, delay: 0.10, duration: 0.2 },   // G5
      ];

      notes.forEach(({ freq, delay, duration }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + delay);

        gain.gain.setValueAtTime(0, now + delay);
        gain.gain.linearRampToValueAtTime(0.08, now + delay + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + duration);

        osc.connect(gain).connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + duration + 0.05);
      });
    } catch (e) {}
  }, [initAudio]);

  /**
   * 取消收藏音效 - 柔和下降的音符
   * 表达轻放、释然，不带负面情绪
   */
  const playRemoveFavorite = useCallback(() => {
    if (!isEnabledRef.current) return;

    try {
      const ctx = initAudio();
      const now = ctx.currentTime;

      // 下降音符 (G-E-C)，更轻柔
      const notes = [
        { freq: 783.99, delay: 0, duration: 0.15 },     // G5
        { freq: 659.25, delay: 0.08, duration: 0.15 },  // E5
        { freq: 523.25, delay: 0.16, duration: 0.2 },   // C5
      ];

      notes.forEach(({ freq, delay, duration }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + delay);

        gain.gain.setValueAtTime(0, now + delay);
        gain.gain.linearRampToValueAtTime(0.05, now + delay + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + duration);

        osc.connect(gain).connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + duration + 0.05);
      });
    } catch (e) {}
  }, [initAudio]);

  /**
   * 加入购物车 - 清脆的玻璃碰撞声
   * 表达成交、愉悦
   */
  const playAddToCart = useCallback(() => {
    if (!isEnabledRef.current) return;

    try {
      const ctx = initAudio();
      const now = ctx.currentTime;

      // 多谐波玻璃声
      const frequencies = [1800, 2400, 3200];

      frequencies.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.7, now + 0.15);

        filter.type = 'highpass';
        filter.frequency.setValueAtTime(1000, now);

        const volume = 0.06 / (i + 1);
        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        osc.connect(filter).connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.15);
      });
    } catch (e) {}
  }, [initAudio]);

  /**
   * 从购物车移除 - 轻柔的气流声
   * 表达移除，中性不负面
   */
  const playRemoveFromCart = useCallback(() => {
    if (!isEnabledRef.current) return;

    try {
      const ctx = initAudio();
      const now = ctx.currentTime;

      // 创建柔和的 "whoosh" 音效
      const bufferSize = ctx.sampleRate * 0.15;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }

      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2000, now);
      filter.frequency.exponentialRampToValueAtTime(500, now + 0.15);
      filter.Q.setValueAtTime(2, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      noise.connect(filter).connect(gain).connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.2);
    } catch (e) {}
  }, [initAudio]);

  /**
   * 下单成功 - 欢快的庆祝音效
   * 上升琶音 + 轻柔铃声
   */
  const playOrderSuccess = useCallback(() => {
    if (!isEnabledRef.current) return;

    try {
      const ctx = initAudio();
      const now = ctx.currentTime;

      // 欢快的上升琶音
      const notes = [
        { freq: 523.25, delay: 0 },      // C5
        { freq: 659.25, delay: 0.08 },   // E5
        { freq: 783.99, delay: 0.16 },   // G5
        { freq: 1046.50, delay: 0.24 },  // C6
        { freq: 1318.51, delay: 0.32 },  // E6
      ];

      notes.forEach(({ freq, delay }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + delay);

        gain.gain.setValueAtTime(0, now + delay);
        gain.gain.linearRampToValueAtTime(0.1, now + delay + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.4);

        osc.connect(gain).connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + 0.5);
      });

      // 添加高音铃声点缀
      setTimeout(() => {
        try {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(2093, ctx.currentTime); // C7

          gain.gain.setValueAtTime(0.05, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

          osc.connect(gain).connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.35);
        } catch (e) {}
      }, 400);
    } catch (e) {}
  }, [initAudio]);

  /**
   * 点击/交互音效 - 轻微的触感反馈
   */
  const playClick = useCallback(() => {
    if (!isEnabledRef.current) return;

    try {
      const ctx = initAudio();
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, now);
      osc.frequency.exponentialRampToValueAtTime(800, now + 0.03);

      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    } catch (e) {}
  }, [initAudio]);

  /**
   * 启用/禁用音效
   */
  const setEnabled = useCallback((enabled: boolean) => {
    isEnabledRef.current = enabled;
  }, []);

  return {
    playAddFavorite,
    playRemoveFavorite,
    playAddToCart,
    playRemoveFromCart,
    playOrderSuccess,
    playClick,
    setEnabled
  };
}

export default useSoundEffects;
