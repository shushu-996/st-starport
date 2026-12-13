import {expect,it} from 'vitest';
import {canRepairThumbnail} from './themeZoomRepair';

const image=new Blob(['synthetic']);
it('only accepts non-downgrading zoom candidates',()=>{
  expect(canRepairThumbnail({image},{image,issue:'missing',artwork:3})).toBe(false);
  expect(canRepairThumbnail({image,partial:true,artwork:2},{image,issue:'missing',artwork:1})).toBe(false);
  expect(canRepairThumbnail({image,artwork:2},{image,artwork:1})).toBe(false);
  expect(canRepairThumbnail({image,partial:true,artwork:1},{image,artwork:2})).toBe(true);
  expect(canRepairThumbnail({image,partial:true,artwork:1},{image,issue:'missing',artwork:2})).toBe(true);
  expect(canRepairThumbnail({image},{image,artwork:1})).toBe(true);
});
