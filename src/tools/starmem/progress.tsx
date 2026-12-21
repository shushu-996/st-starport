import { shellActive } from '../../ui/views';
import { effect, signal } from '@preact/signals';
import { render } from 'preact';
import { ActionFeedback, TaskProgress } from '../../ui/common';
import { starMemTick, starMemWork, starMemStatusText, starMemVectorProgress, starMemActiveArchive,
  currentStarMemChatKey, getStarMemConfig, abortStarMemAccounting, abortStarMemVectorSync, memoryTiming } from './engine';

export function installMemoryProgress() {
  const bar = document.createElement('div');
  bar.id = 'stn-memory-progress';
  bar.className = 'stn-scope';
  bar.setAttribute('role','status');
  const tick=signal(Date.now());
  effect(() => {
    if (!shellActive.value) {
      if (bar.isConnected) { render(null,bar); bar.remove(); }
      return;
    }
    void starMemTick.value;
    const work = starMemWork.value;
    const progress = work ?? starMemVectorProgress.value;
    const form = document.getElementById('send_form');
    if (!form || !progress || !getStarMemConfig().composerProgress ||
        (work?.chatKey ?? starMemActiveArchive.value?.chatKey) !== currentStarMemChatKey()) {
      if (bar.isConnected) { render(null,bar); bar.remove(); }
      return;
    }
    if (bar.parentNode !== form) form.prepend(bar);
    const clock=memoryTiming.value;
    const timing=work && clock?.work===work ? ' · '+(clock.first===undefined
      ? '等待 '+Math.max(0,Math.floor((tick.value-clock.start)/1000))+' 秒' : '首字 '+(clock.first/1000).toFixed(1)+' 秒'):'';
    const label = work ? '星忆 · '+starMemStatusText.value.replace(/（第 \d+\/\d+ 批）| · 第 \d+ \/ \d+ 批/,'')+timing : '星忆 · 同步索引';
    render(<>
      {progress.total ? <TaskProgress label={label} done={progress.done} total={progress.total}/> :
        <ActionFeedback tone="loading" text={label}/>}
      <button type="button" class="stm-text-btn" data-stn-action="text" data-stn-intent="stop"
        onClick={work ? abortStarMemAccounting : abortStarMemVectorSync}>停止</button>
    </>,bar);
    if(work && clock?.work===work && clock.first===undefined) {
      const timer=setTimeout(()=>{tick.value=Date.now()},1000);
      return ()=>clearTimeout(timer);
    }
  });
}
