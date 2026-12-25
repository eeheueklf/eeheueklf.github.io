// 글을 보다가 문단을 누르면 그 자리가 원본 마크다운 입력 칸으로 바뀐다. 캡처를 붙여넣으면 설명을 물어보고 사진을 넣는다.
// 화면 조각은 전부 shadow DOM 에 둔다: 본문 스타일이 섞이지 않고, 형광펜이 세는 본문 글자 수도 그대로다
import css from './client.css?inline';

type Mark = { start: number; end: number; hash: string };
/** 덩어리 하나: 표식과, 그 표식에서 다음 표식 앞까지의 요소들 */
type Block = { mark: Mark; elements: HTMLElement[] };
/** mark 가 없으면 글 끝에 이어 쓰는 중 */
type Draft = { mark?: Mark; original: string; text: string; images: string[] };

const body = document.querySelector<HTMLElement>('[data-highlight]');
const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
if (body && local) start(body, body.dataset.highlight!);

class ApiError extends Error {
  constructor(message: string, readonly status = 0) {
    super(message);
  }
}

async function api<T>(method: string, path: string, query: Record<string, string | number>, data?: Blob | string): Promise<T> {
  const params = new URLSearchParams(Object.entries(query).map(([key, value]) => [key, String(value)]));
  let response: Response;
  try {
    response = await fetch(`/__editor/${path}?${params}`, { method, headers: { 'X-Editor': '1' }, body: data });
  } catch {
    throw new ApiError('개발 서버에 닿지 않아요. yarn dev 가 켜져 있는지 봐 주세요');
  }
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(result.message ?? '알 수 없는 오류예요', response.status);
  return result;
}

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

function shadowed(html: string) {
  const host = document.createElement('div');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>${css}</style>${html}`;
  return { host, pick: <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)! };
}

function start(body: HTMLElement, post: string) {
  const KEY = `editor:${post}`;
  let editing: { close: () => boolean; focus: () => void } | null = null;

  // ── 덩어리 찾기 ──
  const parseMark = (node: Node): Mark | null => {
    if (node.nodeType !== Node.COMMENT_NODE) return null;
    const match = /^src:(\d+):(\d+):(\w+)$/.exec(node.nodeValue ?? '');
    return match && { start: Number(match[1]), end: Number(match[2]), hash: match[3] };
  };

  function blockFrom(comment: Node, mark: Mark): Block {
    const elements: HTMLElement[] = [];
    for (let node = comment.nextSibling; node && !parseMark(node); node = node.nextSibling) {
      if (node instanceof HTMLElement) elements.push(node);
    }
    return { mark, elements };
  }

  /** 누른 곳에서 위로 올라가며 바로 앞의 표식을 찾는다 */
  function blockAt(target: Node): Block | null {
    for (let node: Node | null = target; node && node !== body; node = node.parentNode) {
      for (let before = node.previousSibling; before; before = before.previousSibling) {
        const mark = parseMark(before);
        if (mark) return blockFrom(before, mark);
      }
    }
    return null;
  }

  function blocks() {
    const walker = document.createTreeWalker(body, NodeFilter.SHOW_COMMENT);
    const found: Block[] = [];
    while (walker.nextNode()) {
      const mark = parseMark(walker.currentNode);
      if (mark) found.push(blockFrom(walker.currentNode, mark));
    }
    return found;
  }

  /** <details> 처럼 다른 덩어리를 품은 요소. 감추면 안의 글까지 사라진다 */
  const holdsOthers = (element: HTMLElement) => element.innerHTML.includes('<!--src:');

  // ── 누른 글자가 원본의 몇 번째인지 ──
  const count = (text: string, part: string) => text.split(part).length - 1;

  function caretAt(block: Block, x: number, y: number) {
    const spot = document.caretPositionFromPoint?.(x, y);
    const old = spot ? null : document.caretRangeFromPoint?.(x, y);
    const node = spot?.offsetNode ?? old?.startContainer;
    const offset = spot?.offset ?? old?.startOffset ?? 0;
    const first = block.elements[0];
    if (!node || !first || !block.elements.some(element => element.contains(node))) return () => 0;
    const range = document.createRange();
    range.setStartBefore(first);
    range.setEnd(node, offset);
    const before = range.toString();
    // 바로 앞 글자들을 원본에서 찾는다. 같은 말이 여러 번 나오면 몇 번째인지까지 맞춘다
    return (source: string) => {
      for (let length = Math.min(12, before.length); length > 0; length--) {
        const part = before.slice(-length);
        let at = source.indexOf(part);
        if (at < 0) continue;
        for (let nth = count(before, part); nth > 1; nth--) {
          const next = source.indexOf(part, at + part.length);
          if (next < 0) break;
          at = next;
        }
        return at + part.length;
      }
      return 0;
    };
  }

  // ── 고치던 글 지키기: VS Code 에서 저장해 화면이 새로고침돼도 남는다 ──
  function keep(draft: Draft | null) {
    try {
      if (draft) sessionStorage.setItem(KEY, JSON.stringify(draft));
      else sessionStorage.removeItem(KEY);
    } catch {}
  }

  function kept(): Draft | null {
    try {
      return JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
    } catch {
      return null;
    }
  }

  // ── 입력 칸 ──
  function edit(draft: Draft, block: Block | null, caret: number, lost = false) {
    const { host, pick } = shadowed(`
      <section class="editor" aria-label="글 고치기">
        <textarea data-text spellcheck="false" aria-label="마크다운 원본"></textarea>
        <form class="photo" data-photo hidden>
          <img data-preview alt="" />
          <label>사진 설명
            <input data-alt type="text" autocomplete="off" placeholder="무엇을 보여 주는 사진인가요?" />
          </label>
          <button type="button" data-drop>빼기</button>
          <button class="main" data-insert>넣기</button>
        </form>
        <footer>
          <p data-status role="status"></p>
          <button type="button" data-cancel>취소</button>
          <button type="button" class="main" data-save>저장</button>
        </footer>
      </section>`);
    const area = pick<HTMLTextAreaElement>('text');
    const photo = pick<HTMLFormElement>('photo');
    const preview = pick<HTMLImageElement>('preview');
    const alt = pick<HTMLInputElement>('alt');
    const insert = pick<HTMLButtonElement>('insert');
    const saveButton = pick<HTMLButtonElement>('save');
    const status = pick('status');

    const mac = /Mac/.test(navigator.platform);
    const HELP = `${mac ? '⌘' : 'Ctrl'}+Enter 저장 · Esc 취소 · 캡처는 붙여넣기`;
    const say = (message = HELP, bad = false) => {
      status.textContent = message;
      status.toggleAttribute('data-bad', bad);
    };

    const hidden = block?.elements.filter(element => !holdsOthers(element)) ?? [];
    let busy = false;
    let discard = false; // 고친 게 있을 때 취소는 두 번 눌러야 버린다
    let picture: Blob | null = null;

    const changed = () => area.value !== draft.original;

    function finish() {
      if (preview.src) URL.revokeObjectURL(preview.src);
      keep(null);
      editing = null;
      host.remove();
      for (const element of hidden) element.style.removeProperty('display');
    }

    /** 이번에 넣었지만 글에 안 남은 사진 파일을 치운다 */
    const tidy = (text: string) => Promise.allSettled(draft.images
      .filter(path => !text.includes(path))
      .map(path => api('DELETE', 'image', { post, path })));

    function cancel() {
      if (busy) return;
      if ((changed() || picture) && !discard) {
        discard = true;
        return say('고친 내용이 있어요. 한 번 더 취소하면 버려요', true);
      }
      void tidy(draft.original);
      finish();
    }

    async function save() {
      if (busy || lost) return;
      if (picture) {
        alt.focus();
        return say('붙여넣은 사진을 먼저 넣거나 빼 주세요', true);
      }
      if (!changed()) return cancel();
      busy = true;
      area.readOnly = true;
      say('저장하는 중…');
      try {
        await api('POST', 'block', {}, JSON.stringify({ post, mark: draft.mark, text: area.value }));
      } catch (error) {
        busy = false;
        area.readOnly = false;
        return say(messageOf(error), true);
      }
      await tidy(area.value);
      keep(null);
      say('저장했어요');
      // 원본이 바뀌면 개발 서버가 새로고침해 준다. 못 해 줬을 때만 직접 한다
      setTimeout(() => location.reload(), 4000);
    }

    // ── 사진 ──
    function dropPicture() {
      URL.revokeObjectURL(preview.src);
      preview.removeAttribute('src');
      picture = null;
      photo.hidden = true;
      alt.value = '';
      say();
      area.focus();
    }

    async function insertPicture() {
      if (!picture || busy) return;
      busy = insert.disabled = true;
      say('사진을 저장하는 중…');
      try {
        const { path } = await api<{ path: string }>('POST', 'image', { post }, picture);
        draft.images.push(path);
        const label = alt.value.trim().replace(/[\\[\]]/g, '\\$&');
        const before = area.value.slice(0, area.selectionStart);
        const after = area.value.slice(area.selectionEnd);
        const gap = (text: RegExpExecArray | null) => '\n'.repeat(Math.max(0, 2 - (text?.[0].match(/\n/g)?.length ?? 0)));
        const lead = before.trim() ? gap(/\s*$/.exec(before)) : '';
        const tail = after.trim() ? gap(/^\s*/.exec(after)) : '';
        dropPicture();
        type(`${lead}![${label}](${/[\s()]/.test(path) ? `<${path}>` : path})${tail}`);
        say(`${path} 로 저장했어요`);
      } catch (error) {
        say(messageOf(error), true);
      } finally {
        busy = insert.disabled = false;
      }
    }

    /** 되돌리기(Ctrl+Z)가 되도록 사람이 친 것처럼 넣는다 */
    function type(text: string) {
      area.focus();
      if (!document.execCommand('insertText', false, text)) {
        area.setRangeText(text, area.selectionStart, area.selectionEnd, 'end');
        area.dispatchEvent(new Event('input'));
      }
    }

    host.addEventListener('paste', e => {
      const image = pastedImage(e);
      if (!image || lost) return;
      e.preventDefault();
      if (busy) return;
      if (preview.src) URL.revokeObjectURL(preview.src);
      picture = image;
      preview.src = URL.createObjectURL(image);
      photo.hidden = false;
      discard = false;
      say('설명을 적고 Enter 를 누르면 커서 자리에 들어가요');
      alt.focus({ preventScroll: true });
      host.scrollIntoView({ block: 'nearest' });
    });
    photo.addEventListener('submit', e => {
      e.preventDefault();
      void insertPicture();
    });
    pick('drop').addEventListener('click', () => { if (!busy) dropPicture(); });

    area.addEventListener('input', () => {
      draft.text = area.value;
      discard = false;
      keep(changed() ? draft : null);
      if (!lost) say();
    });
    host.addEventListener('keydown', e => {
      // 한글을 조합하는 중의 Enter·Esc 는 글자를 마치는 키다
      if (e.isComposing) return;
      const command = e.ctrlKey || e.metaKey;
      if (e.key === 'Escape') {
        e.preventDefault();
        if (picture) { if (!busy) dropPicture(); } else cancel();
      } else if (command && (e.key === 'Enter' || e.code === 'KeyS')) {
        e.preventDefault();
        void save();
      }
    });
    saveButton.addEventListener('click', save);
    pick('cancel').addEventListener('click', cancel);

    area.value = draft.text;
    if (block?.elements[0]) block.elements[0].before(host);
    else body.append(host);
    // hidden 속성은 본문 CSS 의 display 에 진다 (표·사진)
    for (const element of hidden) element.style.setProperty('display', 'none', 'important');
    tools.host.hidden = true;
    editing = {
      close: () => {
        if (busy || changed() || picture) return false;
        cancel();
        return true;
      },
      focus: () => {
        area.focus();
        if (!busy) say('고치던 곳을 먼저 저장하거나 취소해 주세요', true);
        host.scrollIntoView({ block: 'nearest' });
      },
    };
    saveButton.disabled = lost;
    if (lost) say('그사이 원본이 바뀌어 저장할 수 없어요. 필요한 내용을 복사한 뒤 취소해 주세요', true);
    else say();
    area.focus({ preventScroll: true });
    area.setSelectionRange(caret, caret);
    host.scrollIntoView({ block: 'nearest' });
  }

  let opening = false;
  async function open(block: Block | null, caret: (source: string) => number = source => source.length) {
    if (opening) return;
    if (editing && !editing.close()) return editing.focus();
    opening = true;
    try {
      const text = block ? (await api<{ text: string }>('GET', 'block', { post, ...block.mark })).text : '';
      edit({ mark: block?.mark, original: text, text, images: [] }, block, caret(text));
    } catch (error) {
      // 화면이 원본보다 오래됐다
      if (error instanceof ApiError && error.status === 409) location.reload();
      else notify(messageOf(error));
    } finally {
      opening = false;
    }
  }

  // ── 문단을 누르거나, 가리키면 왼쪽에 뜨는 단추를 누른다 (사진·코드·링크는 단추로) ──
  const tools = shadowed('<button type="button" class="handle" data-handle>고치기</button>');
  const more = shadowed('<button type="button" class="more" data-more>+ 이어 쓰기</button>');
  const toast = shadowed('<p class="toast" data-toast role="status" hidden></p>');
  tools.host.hidden = true;
  tools.host.style.cssText = 'position:absolute;z-index:10';
  document.body.append(tools.host, toast.host);
  body.after(more.host);

  let toastTimer = 0;
  function notify(message: string) {
    const box = toast.pick('toast');
    box.textContent = message;
    box.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { box.hidden = true; }, 4000);
  }

  let pointed: Block | null = null;
  body.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse' || editing) return;
    const block = blockAt(e.target as Node);
    if (!block?.elements[0]) return;
    pointed = block;
    tools.host.hidden = false;
    const rect = block.elements[0].getBoundingClientRect();
    tools.host.style.left = `${scrollX + Math.max(4, rect.left - tools.host.offsetWidth - 10)}px`;
    tools.host.style.top = `${scrollY + rect.top}px`;
  });
  tools.pick('handle').addEventListener('click', () => { if (pointed) void open(pointed); });
  more.pick('more').addEventListener('click', () => void open(null));

  let hadSelection = false;
  body.addEventListener('pointerdown', () => { hadSelection = !getSelection()?.isCollapsed; });
  body.addEventListener('click', e => {
    const target = e.target as Element;
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    // 글자를 고르거나(형광펜) 고른 것을 푸는 클릭, 원래 할 일이 있는 요소는 그대로 둔다
    if (hadSelection || !getSelection()?.isCollapsed) return;
    if (target.shadowRoot || target.closest('a, button, img, input, summary, mark[data-mine]')) return;
    const block = blockAt(target);
    if (block) void open(block, caretAt(block, e.clientX, e.clientY));
  });

  // 캡처에는 글자가 없다. 표나 문서를 복사하면 글자와 그림이 함께 오는데 그때는 글자를 넣는다
  function pastedImage(e: ClipboardEvent) {
    if (e.clipboardData?.getData('text/plain')) return null;
    return [...(e.clipboardData?.files ?? [])].find(file => file.type.startsWith('image/')) ?? null;
  }
  document.addEventListener('paste', e => {
    if (!e.defaultPrevented && !editing && pastedImage(e)) notify('사진을 넣을 문단을 먼저 눌러 주세요');
  });

  // ── 새로고침 전에 고치던 것 이어서 ──
  const draft = kept();
  if (draft) {
    const same = draft.mark && blocks()
      .filter(block => block.mark.hash === draft.mark!.hash)
      .sort((a, b) => Math.abs(a.mark.start - draft.mark!.start) - Math.abs(b.mark.start - draft.mark!.start))[0];
    if (same) draft.mark = same.mark;
    edit(draft, same ?? null, draft.text.length, !!draft.mark && !same);
  }
}
