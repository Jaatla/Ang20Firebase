import { Injectable, inject, signal, computed, effect, runInInjectionContext, EnvironmentInjector,  } from '@angular/core';
import { Database, ref, onValue, push, set, update, remove } from '@angular/fire/database';

export interface Message {
  id?: string;
  text: string;
  createdAt: number;
}

@Injectable({ providedIn: 'root' })
export class Messages {
  private injector = inject(EnvironmentInjector);

  private db = inject(Database);
  private messagesRef = ref(this.db, 'messages');

  // -------- STATE (signals) --------
  private _messages = signal<Message[]>([]);
  private _loading = signal(true);
  private _error = signal<string | null>(null);

  // -------- READONLY kifelé --------
  messages = this._messages.asReadonly();
  loading = this._loading.asReadonly();
  error = this._error.asReadonly();

  // -------- DERIVED STATE --------
  count = computed(() => this._messages().length);

  constructor() {
    // 🔥 RTDB realtime sync
    onValue(
      this.messagesRef,
      snapshot => {
        const val = snapshot.val() ?? {};
        const list: Message[] = Object.entries(val).map(
          ([id, data]: any) => ({ id, ...data })
        );

        list.sort((a, b) => a.createdAt - b.createdAt);

        this._messages.set(list);
        this._loading.set(false);
      },
      err => {
        this._error.set(err.message);
        this._loading.set(false);
      }
    );
  }

  // -------- ACTIONS --------
  // async add(text: string) {
  //   const newRef = push(this.messagesRef);
  //   await set(newRef, {
  //     text,
  //     createdAt: Date.now(),
  //   });
  // }
  async add(text: string) {
    return runInInjectionContext(this.injector, async () => {
      const newRef = push(this.messagesRef);
      await set(newRef, { text, createdAt: Date.now() });
      // await push(this.messagesRef, { text, createdAt: Date.now() });
      
    });
  }

    async update(id: string, newText: string) {
    return runInInjectionContext(this.injector, async () => {
      const msgRef = ref(this.db, `messages/${id}`);

      await update(msgRef, {
        text: newText,
      });
    });
  }

  // ---------- DELETE ----------
  async delete(id: string) {
    return runInInjectionContext(this.injector, async () => {
      const msgRef = ref(this.db, `messages/${id}`);
      await remove(msgRef);
    });
  }


}
