import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';

// Both official processes use one JSON object per line over stdio.
export class Peer {
  child;
  pending = new Map();
  sequence = 0;
  closed = false;
  receive: (packet: any) => void = () => {};
  disconnected: (reason: string) => void = () => {};
  constructor(command: string, args: string[], options = {}) {
    this.child = spawn(command, args, { ...options, stdio: ['pipe','pipe','pipe'], windowsHide: true });
    this.child.stderr.resume();
    this.child.stdin.on('error', e => this.close(e.message));
    this.child.once('error', e => this.close(e.message));
    this.child.once('exit', code => this.close('Процесс завершился (' + code + ')'));
    const lines = createInterface({ input: this.child.stdout, crlfDelay: Infinity });
    lines.on('line', line => {
      let packet;
      try { packet = JSON.parse(line); } catch { return; }
      const entry = this.pending.get(packet.id);
      if (entry && !packet.method) {
        clearTimeout(entry.timer);
        this.pending.delete(packet.id);
        if (packet.error) entry.reject(new Error(packet.error.message));
        else entry.resolve(packet.result);
      } else this.receive(packet);
    });
  }
  send(packet: any) {
    if (this.closed) throw Error('Соединение закрыто');
    this.child.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...packet }) + '\n');
  }
  call(method: string, params = {}, timeout = 30000): Promise<any> {
    const id = ++this.sequence;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { this.pending.delete(id); reject(Error('Истекло время ожидания ' + method)); }, timeout);
      this.pending.set(id, { resolve, reject, timer });
      try { this.send({ id, method, params }); } catch (e) {
        clearTimeout(timer); this.pending.delete(id); reject(e);
      }
    });
  }
  close(reason = 'Отключено') {
    if (this.closed) return;
    this.closed = true;
    this.child.stdin.end();
    this.child.kill();
    for (const entry of this.pending.values()) { clearTimeout(entry.timer); entry.reject(Error(reason)); }
    this.pending.clear();
    this.disconnected(reason);
  }
}
