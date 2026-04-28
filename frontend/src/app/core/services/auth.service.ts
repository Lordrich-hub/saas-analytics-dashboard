import { Injectable } from '@angular/core';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

const firebaseApp = initializeApp(environment.firebase);
const firebaseAuth = getAuth(firebaseApp);

@Injectable({ providedIn: 'root' })
export class AuthService {
  private userSubject = new BehaviorSubject<User | null>(null);
  readonly user$: Observable<User | null> = this.userSubject.asObservable();

  constructor() {
    onAuthStateChanged(firebaseAuth, (user) => this.userSubject.next(user));
  }

  login(email: string, password: string): Promise<void> {
    return signInWithEmailAndPassword(firebaseAuth, email, password).then(() => undefined);
  }

  logout(): Promise<void> {
    return signOut(firebaseAuth);
  }

  async getIdToken(): Promise<string | null> {
    const user = this.userSubject.getValue();
    if (!user) return null;
    return user.getIdToken();
  }

  get currentUser(): User | null {
    return this.userSubject.getValue();
  }
}
