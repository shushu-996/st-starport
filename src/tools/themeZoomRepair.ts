import type { Saved } from './themeThumbFiles';

export type ZoomPicture={image:Blob;issue?:string;artwork?:number};

/** Never trade a complete preview for a partial one, or lose known artwork. */
export function canRepairThumbnail(old:Saved, zoom:ZoomPicture) {
  if (zoom.issue && !old.partial) return false;
  return (zoom.artwork??0)>=(old.artwork??0);
}

// The two WebP encodes are normally a few RGB levels apart. Compare at
// list scale so that codec noise alone never causes a write on every zoom.
export async function repairThumbnail(old:Saved, zoom:ZoomPicture):Promise<Blob|undefined> {
  if (!canRepairThumbnail(old,zoom) || typeof createImageBitmap!=='function') return;
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  if (!ctx) return;
  const a=await createImageBitmap(old.image);
  try {
    if (a.width!==150 || a.height!==360) return;
    const b=await createImageBitmap(zoom.image);
    try {
      if (b.width!==390 || b.height!==936) return;
      canvas.width=30;canvas.height=72;
      const sample=(img:ImageBitmap)=>{
        ctx.clearRect(0,0,30,72);
        ctx.imageSmoothingQuality='high';
        ctx.drawImage(img,0,0,30,72);
        return ctx.getImageData(0,0,30,72).data;
      };
      const before=sample(a),after=sample(b);
      let delta=0;
      for (let i=0;i<after.length;i++) delta+=Math.abs(after[i]-before[i]);
      if (delta < 6*after.length) return;
      canvas.width=150;canvas.height=360;
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(b,0,0,150,360);
      for (const quality of [.84,.68,.5]) {
        const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/webp',quality));
        if (blob && blob.size && blob.size<=36*1024 && /^image\/(webp|png)$/.test(blob.type)) return blob;
      }
    } finally { b.close(); }
  } finally { a.close(); canvas.width=canvas.height=1; }
}
