// 글 위쪽의 시리즈 칸: 있는 시리즈를 누르거나 새 이름을 적으면 글머리의 series 를 바꾼다
import { api, messageOf, shadowed } from './shared';
import type { Editing } from './client';

type Series = { current: string; names: { name: string; count: number }[] };

// 띄어쓰기나 대소문자만 다르면 같은 시리즈로 본다
const loose = (name: string) => name.replace(/\s+/g, '').toLowerCase();

export default function seriesBar(post: string, turn: { enter: (editing: Editing) => boolean; leave: () => void }) {
  const { host, pick } = shadowed(`
    <button type="button" class="more series" data-open></button>
    <form class="editor" aria-label="시리즈 고치기" data-form hidden>
      <div class="names" data-names></div>
      <div class="photo">
        <label>시리즈 이름
          <input data-name type="text" autocomplete="off" placeholder="비우면 시리즈에서 빠져요" />
        </label>
      </div>
      <footer>
        <p data-status role="status"></p>
        <button type="button" data-cancel>취소</button>
        <button class="main" data-save>저장</button>
      </footer>
    </form>`);
  const open = pick<HTMLButtonElement>('open');
  const form = pick<HTMLFormElement>('form');
  const names = pick('names');
  const input = pick<HTMLInputElement>('name');
  const status = pick('status');
  let series: Series = { current: '', names: [] };
  let busy = false;

  const say = (message: string, bad = false) => {
    status.textContent = message;
    status.toggleAttribute('data-bad', bad);
  };
  /** 적은 이름과 사실상 같은 기존 시리즈 */
  const known = () => series.names.find(({ name }) => name === input.value.trim())
    ?? series.names.find(({ name }) => loose(name) === loose(input.value));
  const wanted = () => known()?.name ?? input.value.replace(/\s+/g, ' ').trim();

  function label() {
    const { current, names } = series;
    const others = names.find(({ name }) => name === current)?.count ?? 0;
    open.textContent = !current ? '+ 시리즈에 넣기' : `시리즈: ${current} (${others ? `${others + 1}편` : '아직 이 글뿐'}) · 바꾸기`;
  }

  async function load() {
    series = await api<Series>('GET', 'series', { post });
    label();
  }

  function describe() {
    const name = wanted();
    for (const chip of names.children) chip.ariaPressed = String((chip as HTMLElement).dataset.value === name);
    const found = known();
    if (!name) say(series.current ? `저장하면 '${series.current}' 시리즈에서 빠져요` : '이름을 고르거나 적어 주세요');
    else if (name === series.current) say('지금 시리즈예요');
    else if (found) say(`${name === input.value.trim() ? '' : `있는 이름 '${name}' 으로 맞춰서 `}${found.count}편과 묶여요. 순서는 날짜순`);
    else say('새 시리즈예요. 같은 이름의 글이 하나 더 있어야 목록이 보여요');
  }

  function close() {
    form.hidden = true;
    open.hidden = false;
    turn.leave();
  }

  const editing: Editing = {
    close() {
      if (busy || wanted() !== series.current) return false;
      close();
      return true;
    },
    focus() {
      input.focus();
      if (!busy) say('시리즈를 먼저 저장하거나 취소해 주세요', true);
    },
  };

  open.addEventListener('click', async () => {
    try {
      await load(); // 그사이 다른 글에서 바뀐 이름까지
    } catch (error) {
      open.textContent = messageOf(error);
      return;
    }
    if (!turn.enter(editing)) return;
    names.replaceChildren(...series.names.map(({ name, count }) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.dataset.value = name;
      chip.textContent = `${name} ${count}`;
      chip.addEventListener('click', () => {
        input.value = name;
        describe();
        input.focus();
      });
      return chip;
    }));
    names.hidden = !series.names.length;
    input.value = series.current;
    open.hidden = true;
    form.hidden = false;
    describe();
    input.select();
  });

  input.addEventListener('input', describe);
  pick('cancel').addEventListener('click', () => { if (!busy) close(); });
  form.addEventListener('keydown', e => {
    if (e.isComposing || busy) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if ((e.ctrlKey || e.metaKey) && (e.key === 'Enter' || e.code === 'KeyS')) {
      e.preventDefault();
      form.requestSubmit();
    }
  });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (busy) return;
    const name = wanted();
    if (name === series.current) return close();
    busy = true;
    say('저장하는 중…');
    try {
      await api('POST', 'series', {}, JSON.stringify({ post, name }));
      say('저장했어요');
      // 개발 서버가 새로고침해 준다. 못 해 줬을 때만 직접 한다
      setTimeout(() => location.reload(), 4000);
    } catch (error) {
      busy = false;
      say(messageOf(error), true);
    }
  });

  open.hidden = true;
  void load().then(() => { open.hidden = false; }, () => {});
  return host;
}
