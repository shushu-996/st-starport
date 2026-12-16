/**
 * 星撰 · 对话写卡搭档「星仔」双造型离线透明贴纸组件（遵循 STARPORT_VISUAL_SPEC.md 第八章）：
 * - 内置两款 2D 平涂星空墨水小鱿鱼（墨水瓶贝雷帽款 / 星空执笔款），均为抠除背景的透明 Alpha 8-bit PNG（单张 < 6KB，12 套深浅/暖纸主题零黑框违和）；
 * - 支持欢迎卡中等尺寸（42px–46px）与回复气泡紧凑头像（26px），思考出稿时在允许动效环境下轻微浮游呼吸；
 * - 点击头像或「换造型」即可在两款小鱿鱼间无缝切换并持久化。
 */

import { WRITER_ASSISTANT_NAME } from '../core/name';
import {
  normalizeXingZaiMascotId,
  type XingZaiMascotId,
} from '../core/xingzhuan/conversation';

export interface XingZaiMascotMeta {
  id: XingZaiMascotId;
  label: string;
  shortLabel: string;
  src: string;
}

export const XINGZAI_MASCOTS: ReadonlyArray<XingZaiMascotMeta> = [
  {
    id: 'squid-inkbottle',
    label: '墨水瓶贝雷帽小鱿鱼',
    shortLabel: '墨水瓶款',
    src: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHAAAABwCAMAAADxPgR5AAADAFBMVEUAAAAAAAAAAwQAAAIAAQsDBxYBAREQESENESAUFCImJi9QSkJiWUUEBhoFCCAHDCQHCyUTFyoSFC4TGTMZHi4ZHDMqLDcdIjhdVUZ2aFERFS0bIDcdIz0hJkEgJj0iKD8hJjopLkcrMEktM00vNk8uNU5DR1hFSlyHd1mOfF2lj2g5QVo8RFxaX2+NgGu0mm4pLkU0OVM5P1o/RF9CR2FCSGJCSGJDR2JNT2BCSGRHTWhRWXRna4Brc5N6ibejk3jUtHuPmLO3tK6QodKSo9Wot9+/zuwhJkEsMEYyNlM7PFFAR2lNUWp9bVtSW4NjbZFpdad7h69+jcWMntGPodPDom/lv3+Roc7Hvqz11JKQotOPodOPodOQodSWqNmjstqru+S/zeoXHDIjKD4sMUoyOFQ7Qls8RWZIT2lFT3JKVHtWX3dVYoBXZIlaZpZkcIZicI9vfJFjcJtvfpl6hptnc6dwgal5i6aBkqdxfbd8jLh+jcWIma2Knb2LnNGOodSPocGPodOPodOPodOPodOWpbSYq7+Zp8qht8iypL+rt8Swws7ipaXrqqbpwY3OpbPQtb3oqqqQotWUpteXqd2hst+wxNuuvufG093Y4Obg7vT0+PkbIUIhJkYjKEgkKUsnLE8mLVQsMVAsM1guNl8yOV4yOWI1O1s0O2M8PlU7QF5JSVhhWFc1PGU5QGo8Q29CSWtDSnhKUW9LVHhSWHNdYHVJUYFOVoRSW4ZaY4RibYdVXo5bZZJocpBeaJtqeZpmcaZufKxue7WAcWF9d3lyeJOFho90gJ5+h552iKiAjah/lKyJl6x2g7aAkbWLmbJ9i8CImMiNoLOOo7uOodOVg2SZinSYnaqWpLiZpr6bscGpk2utoZKtrKvJr32+urPbv4722ZilrL+qsMC5u8DOyb6TpdWcq8+nusm0vc62ydPAzdbe2czt5tWXqd6mtd+8xd7D1t/J1eDO3+XX5+zp8Oz379z379z279328eD379z38N348N399+L//ef//+xXJNZUAAABAHRSTlMADBEaJSg1FjIVLR42Q1FbbVBjdlx2UHBaXIaJm5+rw96euMvX5rHHjaHA1+fm2OD8/fz///////3//P35/v//+/79////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////qfgxbgAAEkhJREFUeNrtmmtQU+e6x71U2z27anfd9px6a4va2mpPUXA2gUpLWSARBSRRR2YIl4SESwgSqCFODP1CGk2tR1eysZgruRApSQhgQsI9AkEDlAQUTLe9QKUhaArCybjHJJ5ZK4m37nOOCXpmf9j/GUjyIfmt//M+z/M+600WLfqX/ln00uvrQ0JCNqz78zLo1cvr/vxicUs27mzS6XQ6YlPu3k3rli3d0lDzYolvEZMLGnJzEYjc3IaG3C1vN4RtfqHAP+XqEGFh4T4hwnZcfHvFCzW4pikyDLFrV/gur8LxuOrQdYtfIPCVnbl+mJ+JwL/1yotLmeVvQwYf0SA6Ylfon14IbfnaTdsLcLiLCJgEyRdbBCL0+SfOktc2EWP+WlmJ34FDhvuB/ugiwrDP2+Nr2yl/jc9kA5gD2L34mp1hPiRMg2zWYJ/rOi5/qyQrnoOij8TGOlKweyPxO3IuhnmRiJ3IXeHhCDzyredpbxcznnMYBQDpaDSaPZCDQyDwObi9cGRrI+pqwnchwpC457eM6/XxlbEZlZkAgIbETs3DIhGIvaG4mrBwhPj6QWEkAoFHPj+L60vm436dycqKx8C82HSQTq7BXswNS8DikHzcT19/Kw7DI5E5oX94Pry1u+cywKysrKxKtF9AeWprTcKOizhsQvdPPx85dHkvDonMwXqBf/zjwnirdPEcelx8VnwWiHpEBOhDJEICFptw+Ycjhw7u34tD5uS8/TL8hjf/Y2HNmhCfSadnZGVVTj7iQUg0PTWluTYhO/vgwQQeEomr9nWbNz86tHUBHlfzmfEokDMyOYl6gud1mTrURVLtv8YLxSFzNvpWcOunRz54NVjc4vW5bfGTsVlZsU/TIKUBAJpuHoqo+7wrpcuw2f+mrR8FbW/lti9KMjgoIAMzEuunjIw8aRMsJ2lTh4YGUpvX+t716r8HR1u6KmR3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',
  },
  {
    id: 'squid-star',
    label: '星空墨水执笔小鱿鱼',
    shortLabel: '执笔款',
    src: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHAAAABwCAMAAADxPgR5AAADAFBMVEUAAABGRlNhYXZ4foSOlIqflYCSlaCko5GgpKmtr7e5pXu1tbuzqZS5u8HDrYTEva3BwsTDxMrIs4fDvrHAwMXFx8vR1dXS1NXMztHP0dTX2NvPuovNz9LW2NrW19na297c3d/h4eTk5Obk5efNuIzUv5Pi4+Xn5+nn5+nq6+zs7O3u7/A8OjE4Pk1GTV9iXEpfYWeEdUWok05ha4Bzd4SIjpubn6mep7qnuuHPtFnszGT62WrexIv42Xf/5nDgyp3Yx6Xv8PDDxs3T2OTx8vLk5un29/f09PT39/f6+vrB1frt8fn5+vr+/v7///8XHTIoL0Q+R15fZXNkc5eHjZuFlLCLn8+PptyRqN6SqN+SqN2TqN+TqN+TqN+qq7CfsNOXrN+YruOjtuKmu+u3yu+/yuC/0O3B0vDN0Njx6M7G1fL09PPF2f3f6v3///////8FCh0PFSgXHjMgJz4kLkwsM0kuOls2PVM2Q2hAR1tQVWM6SXFGUnNMW4JVZZZnbX59f4hkdqR7hqNxhL12isuFmMeHnNOModmRqN6Sqd+SqdySqN6Sqd+Sqd+TqN+VmKGVosGTqd6Tqt6TqN+Tqd+VrOKnqa63t8fExceasOenu+ebsuumu+2+0fjQyM3Q09zd3+Ht7/P7+/v///8WHDUdJkQuMkEvNkwqNFc4P1c1QGM5RW1HSlZJTmBFUHJTWWtpX0pcW15sZ19cX2ttamtjZ3VpbHd7eHRIVYBMXI1faIFaapZxdX91e4yChIqMj5hgcattfrJvgsV7hqyNlKx8jb92icqAlMl8kdGLodiRp96RqN6Sqd+VhGOfmYmbmZuYmqKnmnyjnJOvooXQpn39qaGcoK2mp6/up6m8s6Kxrq6zsrT5qqXVwID/rKX5243fsq/czrSiqsizs8O7vMC6uMy9w9PLtsHIyMnOzMrj2MLa2NTz48H37M+Tqd+Vq+CYreC0vt7FzeDV2N/m5N399t6asemvxPLT2Obg4ujp6uvy8u/29fL5+PH9/Pn///8uFWAlAAABAHRSTlMACgsOECETEhgaNSI+JSUgIilCPzU6IDQ8QU1zbFtrYHhpeIeZsZiUqaOxvv/////////////////////W+//g9s7//+P/0N3l8//+/f7/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////85g5XQAAEpBJREFUeNrtmntQU9fWwL219bPtZ6d19Lbaen3QikKj1xfW9l5bqgixYYGkek5PZpBgqrbYGUJi5C1IDMP9B86Zc5R4YAoMCIaXFomgSEjkEc5MW29nKtV4W5GIIDjHogSTEOabkxAI1EKs1fn+uEsGIST7d9baa6/H3nvGjP/K/w+Zt3zFwmfJe40PAIufIXA5XD4Mwc8QGBx65t2vYd4z482H7jVrP4Ulz4o3ayVcXPv+GQh+7ZngFq4MgU8q3t+8+haE+i/+y1Pn+QJ8ElCxdvMHmyoatwAEvviUeW+ALW31mk0ffPDBB++vPX3246c+kYugI2zT5s0ccPPm99+thRVPGfhyDHRpV6/hgGtX/71DAE894CwMAbCuX7N589rE/QB8n6fvpTMXrgiFxE2bV1vB/2+zn81CXAYb1m6qBf9nFmnmFG05vSYAlj67WBoIZ94NErz87IBL4P7xZ2jRGTNmrODzA2c9K9js1xYsfmuFv89bixe89tzThr26eOU2Ltu7JcTfZ8HT03TOssBQALD1HNOtb9A2NGab9sdw0KdU3ixYwQcoyK7hHdpRfX6dUChcl1J1qjRBaxIABC/509V8ww+gMHtVaVV6jmT7gQPbt+fnb9++XfJejnDHoQgzQMiERTn3if1kJUCBNnzVzr0Htg9Fi6MIHGNQFMUpdV7+9veEB3kdANsWjL//w1eeMCeFQExDeMp7B/JPREcxCMKgKIbhOI4zDMIQ0RLJzkM8M4Dv6NtfeXvwnSfS0QegI7z61wND9xCEwf7FoTAXkPsPZRB2aPvO8JoY8HfFnrf7R+6+8z9/PDv4gaBGlvOV5B6SiTBItOQeTuKj4uSSJMmQQ5JkWS5sdVWOc/vf/OPq/TUQCkqT9+VHIdEnJCeikBOSeyg+SUiSRMT5l+KuAP8N54eeQL9Z26BHduSrPZnI0L59+74cQhh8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',
  },
];

export function getXingZaiMascotMeta(id?: unknown): XingZaiMascotMeta {
  const norm = normalizeXingZaiMascotId(id);
  return XINGZAI_MASCOTS.find((m) => m.id === norm) ?? XINGZAI_MASCOTS[0];
}

export interface XingZaiAvatarProps {
  mascotId?: XingZaiMascotId;
  size?: 'sm' | 'md' | 'lg';
  thinking?: boolean;
  onToggle?: () => void;
  className?: string;
}

export function XingZaiAvatar({
  mascotId,
  size = 'sm',
  thinking = false,
  onToggle,
  className = '',
}: XingZaiAvatarProps) {
  const meta = getXingZaiMascotMeta(mascotId);
  const cls = `stm-xz-avatar is-${size}${thinking ? ' is-thinking' : ''}${className ? ` ${className}` : ''}`;

  if (onToggle) {
    return (
      <button
        type="button"
        class={`${cls} is-interactive`}
        title={`${WRITER_ASSISTANT_NAME}（当前：${meta.label}）· 点击切换另一款小鱿鱼造型`}
        aria-label={`切换${WRITER_ASSISTANT_NAME}小鱿鱼造型（当前：${meta.shortLabel}）`}
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
      >
        <img
          class="stm-xz-avatar-img"
          src={meta.src}
          alt={`${WRITER_ASSISTANT_NAME} · ${meta.shortLabel}`}
          decoding="async"
          draggable={false}
        />
      </button>
    );
  }

  return (
    <span class={cls} aria-hidden="true">
      <img
        class="stm-xz-avatar-img"
        src={meta.src}
        alt=""
        decoding="async"
        draggable={false}
      />
    </span>
  );
}
