import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { User } from '@app/models/Identity/User';
import { UserUpdate } from '@app/models/Identity/UserUpdate';
import { environment } from '@evironments/environment';
import { Observable, ReplaySubject } from 'rxjs';
import { map, take } from 'rxjs/operators';

@Injectable()
export class AccountService {

private currentUserSource = new ReplaySubject<User>(1);  
public currentUser$ = this.currentUserSource.asObservable();
baseUrl = environment.apiURL + '/api/account/'
constructor(private http: HttpClient) { }

public getUser(): Observable<UserUpdate> {
  return this.http.get<UserUpdate>(this.baseUrl + 'getUser').pipe(take(1));
}

public updateUser(model: UserUpdate): Observable<void>{
  return this.http.put<UserUpdate>(this.baseUrl + 'UpdateUser', model).pipe(
    take(1),
    map((response: UserUpdate) => {
    this.setCurrentUser(response as User)}));
}

public login(model: any): Observable<void>{
  return this.http.post<User>(this.baseUrl + 'Login', model).pipe(
    take(1),
    map((response: User) => {
      const user = response;
      if (user) {
        this.setCurrentUser(user)
      }
    })  
  );
}



logout(): void {
  localStorage.removeItem('user');
  this.currentUserSource.next(null!);
  this.currentUserSource.complete();
}

public setCurrentUser(user: User): void {
  localStorage.setItem('user', JSON.stringify(user));
  this.currentUserSource.next(user);
}
public register(model: any): Observable<void>{
  return this.http.post<User>(this.baseUrl + 'register', model).pipe(
    take(1),
    map((response: User) => {
      const user = response;
      if (user) {
        this.setCurrentUser(user)
      }
    })  
  );
}
}
