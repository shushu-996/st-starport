import { describe, expect, it } from 'vitest';
import {
  buildDirectorPrompt, DirectorAnchorError, DirectorIncompleteJsonError, parseDirectorPlans,
} from './illust';

const tail = '他在落雨的码头点亮了最后一盏灯。';
const story = '风吹过空无一人的长街。\n' + tail;
const strict = { requireStoryAnchor: true };
const scene = { anchorText: tail, sceneTags: 'rain, pier, lantern' };
const reply = JSON.stringify({ scenes: [scene] });

describe('自动正文配图', () => {
  it('完整保留长楼中段和结尾，剥离思考，不引导照搬样例', () => {
    const body = '长街'.repeat(3000) + '路口的风铃' + '雨声'.repeat(3000) + tail;
    const req = buildDirectorPrompt({
      messageText: '<think>旧场景</think>' + body, charName: '甲', userName: '乙',
      autoStory: true, backend: 'novelai', enableNaiThinking: false,
    });
    expect(req.user).toContain(body);
    expect(req.user).not.toContain('旧场景');
    expect(req.system).not.toContain('同构示例');
    expect(req.user).not.toContain('请先以 <thinking>');
  });
  it('精简重试去掉背景和推理要求，保留当前故事与自定义要求', () => {
    const opts = {
      messageText: story, charName: '甲', userName: '乙', autoStory: true,
      recentContext: '旧楼参考', liveMemoryContext: '旧楼状态', cardDesc: '初始人物',
      userPersonaDesc: '玩家设定', worldInfoContext: '旧世界书条目A382', directorCustomPrompt: '长镜头'.repeat(600) + '指定镜头',
    };
    const first = buildDirectorPrompt(opts);
    const retry = buildDirectorPrompt({ ...opts, compactRetry: true });
    for (const text of ['旧楼参考', '旧楼状态', '初始人物', '玩家设定', '旧世界书条目A382', '请先以 <thinking>']) {
      expect(first.system + first.user).toContain(text);
      expect(retry.system + retry.user).not.toContain(text);
    }
    expect(retry.user).toContain(story);
    expect(retry.system).toContain('长镜头'.repeat(600) + '指定镜头');
  });
  it('只接受思考块外的最终分镜', () => {
    for (const raw of ['<thinking>' + reply, '<think>' + reply + '</think>']) {
      expect(() => parseDirectorPlans(raw, story, strict)).toThrow(/思考标签未闭合|没有返回正文中的 JSON 画面方案/);
    }
    expect(parseDirectorPlans('<think>草稿</think>' + reply, story, strict)[0].anchorText).toBe(tail);
  });
  it('识别输出截断', () => {
    expect(() => parseDirectorPlans('{"scenes":[{"sceneTags":"rain', story, strict)).toThrow(DirectorIncompleteJsonError);
  });
  it.each(['旧楼层的房间里堆满了礼物。', '他', '', '！！！'])('拒绝错误原句 %s，保留手动容错', anchorText => {
    const raw = JSON.stringify({ scenes: [{ ...scene, anchorText }] });
    expect(() => parseDirectorPlans(raw, story, strict)).toThrow(DirectorAnchorError);
    expect(parseDirectorPlans(raw, story)).toHaveLength(1);
  });
  it('兼容柏宝绘有效段落号，越界不夹到首尾', () => {
    const raw = (position: string) => JSON.stringify({ position, tag: 'rain, pier' });
    expect(parseDirectorPlans(raw('P2'), story, strict)[0].anchorText).toBe(tail);
    for (const position of ['P0', 'P3']) {
      expect(() => parseDirectorPlans(raw(position), story, strict)).toThrow(DirectorAnchorError);
    }
  });
  it('允许零张跳过', () => {
    expect(parseDirectorPlans('{"scenes":[]}', story, { ...strict, minImages: 0 })).toEqual([]);
  });
});
