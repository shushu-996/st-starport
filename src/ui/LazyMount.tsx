import { Component, type ComponentChildren, type ComponentType } from 'preact';
import { useCallback, useEffect, useState } from 'preact/hooks';

/* eslint-disable @typescript-eslint/no-explicit-any */
const resolvedCache = new Map<() => Promise<{ default: ComponentType<any> }>, ComponentType<any>>();

export interface LazyLoadState<P> {
  Comp: ComponentType<P> | null;
  error: string | null;
  retry: () => void;
}

/**
 * 按需懒加载组件状态钩子（带自动单次重试与错误透出，杜绝分包缓存失配导致静默白页）。
 */
export function useLazyState<P = Record<string, never>>(
  active: boolean,
  loader: () => Promise<{ default: ComponentType<P> }>,
): LazyLoadState<P> {
  const [Comp, setComp] = useState<ComponentType<P> | null>(() => resolvedCache.get(loader) ?? null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!active || Comp) return;
    let alive = true;
    setError(null);

    const loadWithRetry = async () => {
      try {
        return await loader();
      } catch (firstErr) {
        await new Promise((r) => setTimeout(r, 220));
        try {
          return await loader();
        } catch {
          throw firstErr;
        }
      }
    };

    void loadWithRetry()
      .then((m) => {
        resolvedCache.set(loader, m.default);
        if (alive) {
          setError(null);
          setComp(() => m.default);
        }
      })
      .catch((e) => {
        console.error('[StarNav] lazy chunk load failed', e);
        if (alive) setError(e instanceof Error ? e.message : String(e));
      });

    return () => { alive = false; };
  }, [active, Comp, loader, attempt]);

  const retry = useCallback(() => {
    setError(null);
    setAttempt((n) => n + 1);
  }, []);

  return { Comp, error, retry };
}

/**
 * 兼容旧版直接返回组件的调用点。
 */
export function useLazyComponent<P = Record<string, never>>(
  active: boolean,
  loader: () => Promise<{ default: ComponentType<P> }>,
): ComponentType<P> | null {
  return useLazyState(active, loader).Comp;
}

export function LazyErrorFallback({
  title = '界面模块刚完成更新或网络中断',
  detail,
  onRetry,
  onClose,
}: {
  title?: string;
  detail?: string | null;
  onRetry?: () => void;
  onClose?: () => void;
}) {
  return (
    <div class="stm-load-error-card" role="alert">
      <i class="fa-solid fa-compass-drafting stm-load-error-ico" aria-hidden="true" />
      <b>{title}</b>
      <p>若刚拉取过插件新版本，浏览器可能仍持有旧入口脚本，刷新页面即可恢复正常。</p>
      {detail && <code class="stm-load-error-code">{detail}</code>}
      <div class="stm-load-error-acts">
        {onRetry && (
          <button data-stn-intent="retry" type="button" class="stm-ghost-pill" onClick={onRetry}>
            <i class="fa-solid fa-rotate-right" aria-hidden="true" /> 重试载入
          </button>
        )}
        <button data-stn-intent="refresh" type="button" class="stm-solid-btn" onClick={() => window.location.reload()}>
          <i class="fa-solid fa-arrows-rotate" aria-hidden="true" /> 刷新页面
        </button>
        {onClose && (
          <button type="button" class="stm-ghost-pill" onClick={onClose}>关闭</button>
        )}
      </div>
    </div>
  );
}

interface BoundaryProps {
  resetKey?: string | number;
  onClose?: () => void;
  fallbackHeader?: ComponentChildren;
  children: ComponentChildren;
}

interface BoundaryState {
  err: string | null;
}

/**
 * 视图级渲染异常边界：防止极端角色卡脏数据在 Preact diff 中抛错导致整个面板退化为空白页。
 */
export class ViewErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { err: null };

  static getDerivedStateFromError(error: unknown): BoundaryState {
    return { err: error instanceof Error ? `${error.name}: ${error.message}` : String(error) };
  }

  componentDidCatch(error: unknown): void {
    console.error('[StarNav] view render error caught by boundary', error);
  }

  componentDidUpdate(prevProps: BoundaryProps): void {
    if (this.state.err && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ err: null });
    }
  }

  render() {
    if (this.state.err) {
      const card = (
        <LazyErrorFallback
          title="当前页面渲染遇到异常数据"
          detail={this.state.err}
          onRetry={() => this.setState({ err: null })}
          onClose={this.props.onClose}
        />
      );
      if (this.props.fallbackHeader) {
        return (
          <>
            {this.props.fallbackHeader}
            <div class="stn-sheet-body">{card}</div>
          </>
        );
      }
      return card;
    }
    return this.props.children;
  }
}
