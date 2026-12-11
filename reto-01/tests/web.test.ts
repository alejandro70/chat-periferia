import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

class Element {
  children: Element[] = [];
  listeners = new Map<string, (event: { preventDefault(): void }) => void>();
  dataset: Record<string, string> = {};
  attributes: Record<string, string> = {};
  textContent = '';
  value = '';
  hidden = false;
  disabled = false;
  scrollTop = 0;
  scrollHeight = 0;
  constructor(public tagName: string) {}
  append(...children: Element[]) { this.children.push(...children); }
  replaceChildren(...children: Element[]) { this.children = children; this.textContent = ''; }
  setAttribute(name: string, value: string) { this.attributes[name] = value; }
  addEventListener(name: string, callback: (event: { preventDefault(): void }) => void) { this.listeners.set(name, callback); }
  fire(name: string) { this.listeners.get(name)?.({ preventDefault() {} }); }
  descendants(): Element[] { return this.children.flatMap(child => [child, ...child.descendants()]); }
  querySelectorAll(selector: string) {
    assert.equal(selector, 'button[data-case]');
    return this.descendants().filter(item => item.tagName === 'button' && item.dataset.case);
  }
}

type Request = { body: { sessionId?: string; message: string; decision?: unknown }; resolve: (value: unknown) => void; reject: (error: Error) => void };

function setup() {
  const html = readFileSync('web/index.html', 'utf8');
  const caseNames = [...html.matchAll(/data-case="([^"]+)"/g)].map(match => match[1]!);
  const elements = Object.fromEntries(['history', 'status', 'decisions', 'chat', 'message', 'help', 'cases', 'spinner']
    .map(id => [id, new Element(id === 'help' ? 'button' : 'div')])) as Record<string, Element>;
  const get = (id: string) => elements[id]!;
  get('cases').hidden = true;
  get('spinner').hidden = true;
  for (const name of caseNames) {
    const button = new Element('button');
    button.dataset.case = name;
    get('cases').append(button);
  }
  const submit = new Element('button');
  get('chat').append(submit);
  const root = new Element('main');
  root.append(...Object.values(elements));
  const requests: Request[] = [];
  let failRefresh = false;
  const document = {
    querySelector: (selector: string) => get(selector.slice(1)),
    querySelectorAll: (selector: string) => {
      assert.equal(selector, 'button');
      return root.descendants().filter(item => item.tagName === 'button');
    },
    createElement: (tag: string) => new Element(tag),
    createTextNode: (text: string) => { const node = new Element('#text'); node.textContent = text; return node; },
  };
  const fetch = (url: string, options?: { body: string }) => {
    if (url === '/api/chat') {
      return new Promise((resolve, reject) => requests.push({ body: JSON.parse(options!.body), resolve, reject }));
    }
    if (failRefresh) return Promise.resolve({ ok: false });
    if (url.endsWith('/files')) return Promise.resolve({ ok: true, json: async () => ({ files: ['paquete.pdf'] }) });
    return Promise.resolve({ ok: true, json: async () => ({
      cases: [{ caso: 'ec-corp-andina', packageReady: true, fields: [
        { id: '1', etiqueta: 'RUC', estado: 'requiere_confirmacion', valor: '123' },
      ] }],
    }) });
  };
  runInNewContext(readFileSync('web/app.js', 'utf8'), { document, fetch, Error, JSON });
  const flush = () => new Promise<void>(resolve => setImmediate(resolve));
  const respond = async (sessionId: string) => {
    requests.at(-1)!.resolve({ ok: true, json: async () => ({ sessionId, toolCalls: [], reply: 'resultado' }) });
    await flush();
  };
  return { get, caseNames, requests, flush, respond, failRefresh: () => { failRefresh = true; } };
}

test('la ayuda inicia cada caso en una sesión nueva y limpia la salida antes de responder', async () => {
  const { get, caseNames, requests, respond } = setup();
  assert.deepEqual(caseNames, ['co-industrias-delta', 'hn-agroexport-sula', 'ec-corp-andina']);
  for (const [index, name] of caseNames.entries()) {
    get('help').fire('click');
    assert.equal(get('cases').hidden, false);
    assert.equal(get('help').attributes['aria-expanded'], 'true');
    get('cases').children[index]!.fire('click');
    assert.equal(get('history').children.length, 0);
    assert.equal(get('decisions').children.length, 0);
    assert.equal(get('cases').hidden, true);
    assert.equal(get('spinner').hidden, false);
    assert.equal(requests.at(-1)!.body.message, `Procesa el caso ${name}.`);
    assert.equal(requests.at(-1)!.body.sessionId, undefined);
    assert.equal(get('help').disabled, true);
    get('cases').children[0]!.fire('click');
    assert.equal(requests.length, index + 1);
    await respond(`session-${index}`);
    assert.equal(get('spinner').hidden, true);
    assert.equal(get('help').disabled, false);
    assert.ok(get('history').children.some(child => child.textContent.includes('resultado')));
    assert.ok(get('decisions').descendants().some(child => child.tagName === 'a'));
  }
});

test('las decisiones usan la sesión activa y la espera bloquea otros envíos', async () => {
  const { get, requests, respond } = setup();
  get('cases').children[2]!.fire('click');
  await respond('session-1');
  const confirm = get('decisions').descendants().find(item => item.textContent === 'Confirmar candidato')!;
  confirm.fire('click');
  assert.deepEqual(requests.at(-1)!.body.decision, { caso: 'ec-corp-andina', id: '1', confirm: true });
  assert.equal(requests.at(-1)!.body.sessionId, 'session-1');
  assert.equal(get('spinner').hidden, false);
  get('message').value = 'No enviar todavía';
  get('chat').fire('submit');
  assert.equal(requests.length, 2);
  await respond('session-1');
  assert.equal(get('spinner').hidden, true);
  assert.ok(get('decisions').descendants().filter(item => item.tagName === 'button').every(item => !item.disabled));
  const correctionInput = get('decisions').descendants().find(item => item.tagName === 'input')!;
  correctionInput.value = '456';
  get('decisions').descendants().find(item => item.textContent === 'Guardar corrección')!.fire('click');
  assert.deepEqual(requests.at(-1)!.body.decision, { caso: 'ec-corp-andina', id: '1', value: '456' });
  assert.equal(requests.at(-1)!.body.sessionId, 'session-1');
  await respond('session-1');
  get('message').value = 'Continuar';
  get('chat').fire('submit');
  assert.equal(requests.at(-1)!.body.message, 'Continuar');
  assert.equal(requests.at(-1)!.body.sessionId, 'session-1');
  assert.equal(get('spinner').hidden, false);
  await respond('session-1');
});

test('si falla el nuevo inicio, la salida anterior permanece limpia y se puede reintentar', async () => {
  const { get, requests, flush, respond } = setup();
  get('cases').children[0]!.fire('click');
  await respond('session-1');
  get('cases').children[1]!.fire('click');
  requests.at(-1)!.reject(new Error('Sin conexión'));
  await flush();
  assert.deepEqual(get('history').children.map(item => item.textContent), ['Error: Sin conexión']);
  assert.equal(get('decisions').children.length, 0);
  assert.equal(get('spinner').hidden, true);
  assert.equal(get('help').disabled, false);
  get('cases').children[2]!.fire('click');
  assert.equal(requests.at(-1)!.body.sessionId, undefined);
  await respond('session-2');
});

test('un error al actualizar los resultados libera la interfaz y comunica el fallo', async () => {
  const { get, failRefresh, respond } = setup();
  failRefresh();
  get('cases').children[0]!.fire('click');
  await respond('session-1');
  assert.ok(get('history').children.some(item => item.textContent.includes('No se pudo consultar la sesión')));
  assert.equal(get('spinner').hidden, true);
  assert.equal(get('help').disabled, false);
});
