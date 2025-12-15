import { Injectable, inject } from '@angular/core';
import { Database, ref, push, set, onValue } from '@angular/fire/database';
import { Observable } from 'rxjs';

export interface Message {
  id?: string;
  text: string;
  createdAt: number;
}

@Injectable({ providedIn: 'root' })
export class Messages {
  private db = inject(Database);
  private baseRef = ref(this.db, 'messages');

  list(): Observable<Message[]> {
    return new Observable<Message[]>((subscriber) => {
      const unsub = onValue(
        this.baseRef,
        (snap) => {
          const val = snap.val() ?? {};
          const arr: Message[] = Object.entries(val).map(([id, data]: any) => ({
            id,
            ...(data as Omit<Message, 'id'>),
          }));
          // opcionális: idő szerint
          arr.sort((a, b) => a.createdAt - b.createdAt);
          subscriber.next(arr);
        },
        (err) => subscriber.error(err)
      );

      return () => unsub();
    });
  }

  async add(text: string): Promise<void> {
    const newRef = push(this.baseRef);
    await set(newRef, { text, createdAt: Date.now() } satisfies Omit<Message, 'id'>);
  }
}
