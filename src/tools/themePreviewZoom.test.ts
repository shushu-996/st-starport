import {afterEach,expect,it,vi} from 'vitest';
import {sharpThemePreview} from './themePreviewThumb';

const mock=vi.hoisted(()=>({
  read:vi.fn(), render:vi.fn(), prepare:vi.fn(), doc:vi.fn(async()=>'<html>sample</html>'),
}));
vi.mock('../st/st',()=>({ctx:()=>({accountsEnabled:false})}));
vi.mock('./studio/themeStudio',()=>({themeModsMap:{peek:()=>({})}}));
vi.mock('./sources',()=>({sourceFor:()=>({})}));
vi.mock('./themeThumbFiles',()=>({readThumbFile:mock.read,saveThumbFile:vi.fn()}));
vi.mock('../ui/pages/nativePreview/raster',()=>({rasterizePreview:mock.render}));
vi.mock('../ui/pages/nativePreview/prepare',()=>({preparePreview:mock.prepare}));
vi.mock('../ui/pages/nativePreview',()=>({nativeDocument:mock.doc}));

afterEach(()=>{vi.unstubAllGlobals();vi.clearAllMocks();});
const theme={name:'demo',custom_css:'body{background:url(https://art.example.org/a.png)}'};
function setup(isolated=true) {
  vi.stubGlobal('location',{origin:'https://local.test',hostname:'local.test'});
  vi.stubGlobal('window',{});
  vi.stubGlobal('document',{createElement:()=>isolated?{credentialless:false}:{}});
  mock.prepare.mockResolvedValue({hasStyle:true,partial:true,noPictures:true,css:'body{}',
    displayImages:[{slot:0,url:'https://art.example.org/a.png'}]});
  return new AbortController().signal;
}
it('uses an isolated online scene when only the thumbnail survived',async()=>{
  const result=await sharpThemePreview(theme,setup(),true);
  expect(result).toEqual({html:'<html>sample</html>'});
  expect(mock.render).not.toHaveBeenCalled();
});
it('never sends display-only images to a viewer without credential isolation',async()=>{
  expect(await sharpThemePreview(theme,setup(false),true)).toBeUndefined();
  expect(mock.doc).not.toHaveBeenCalled();
  expect(mock.render).not.toHaveBeenCalled();
});
it('prefers a saved full image without requesting artwork',async()=>{
  const image=new Blob(['saved']);
  mock.read.mockResolvedValueOnce({image,partial:false});
  expect(await sharpThemePreview(theme,setup(),true)).toEqual({image});
  expect(mock.prepare).not.toHaveBeenCalled();
});
