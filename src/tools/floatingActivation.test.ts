import { describe, expect, it } from 'vitest';
import { activation, acuPet, stablePetPath } from './floatingActivation';

function button(pet=false, ariaLabel='', shortcut='') {
  return {
    matches:(selector:string)=>selector===acuPet ? pet : true,
    ariaLabel, title:'', getAttribute:()=>shortcut,
  } as unknown as HTMLElement;
}

describe('悬浮球原生菜单',()=>{
  it('旧桌宠记录不再依赖动作文案',()=>{
    expect(stablePetPath('div[aria-label="桌宠：开心，按\\ Enter\\ 打开动作菜单"]')).toBe(acuPet);
    expect(stablePetPath('#other-pet')).toBe('#other-pet');
  });
  it('数据库和明确声明回车菜单的入口使用按键',()=>{
    expect(activation(button(true))).toBe('enter');
    expect(activation(button(false,'按回车打开菜单'))).toBe('enter');
    expect(activation(button(false,'','Enter'))).toBe('enter');
  });
  it('普通入口只点击，个人设置优先',()=>{
    expect(activation(button(false,'按回车发送'))).toBe('click');
    expect(activation(button(true),'pointer')).toBe('pointer');
    expect(activation(button(true),'click')).toBe('click');
  });
});
