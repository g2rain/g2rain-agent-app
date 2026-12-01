import type { RouteLocationRaw, Router } from 'vue-router';

/**
 * 应用内页面栈：「返回」回到上一个页面；没有上一页（直接打开、刷新进入）时去调用方给出的缺省页。
 * qiankun 下使用 memory 路由，无法借助浏览器 history.state 判断上一页，故自行记录。
 */
interface BackStack {
  /** 已访问页面的完整路径，栈顶为上一页 */
  pages: string[];
  /** 下一次导航由返回触发，不再入栈 */
  skipNext: boolean;
}

const stacks = new WeakMap<Router, BackStack>();

/**
 * 为路由开启页面栈记录；创建路由后调用一次。
 *
 * @param router 路由
 */
export function trackBackStack(router: Router): void {
  const stack: BackStack = { pages: [], skipNext: false };
  stacks.set(router, stack);

  // 浏览器后退（或 memory 路由 go(-1)）同样出栈
  router.options.history.listen((_to, _from, info) => {
    if (info.direction === 'back') {
      stack.pages.pop();
      stack.skipNext = true;
    }
  });

  router.afterEach((to, from, failure) => {
    if (stack.skipNext) {
      stack.skipNext = false;
      return;
    }
    if (failure || from.matched.length === 0 || from.fullPath === to.fullPath) return;
    stack.pages.push(from.fullPath);
  });
}

/**
 * 返回上一页；没有上一页时去缺省页，缺省页为空则交给路由历史后退。
 *
 * @param router 路由
 * @param fallback 没有上一页时的去处
 */
export function navigateBack(router: Router, fallback: RouteLocationRaw | null): void {
  const stack = stacks.get(router);
  const previous = stack?.pages.pop();
  if (stack && previous !== undefined) {
    stack.skipNext = true;
    void router.push(previous);
    return;
  }
  if (fallback) {
    void router.push(fallback);
    return;
  }
  router.back();
}
