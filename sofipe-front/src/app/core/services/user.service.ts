import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { API } from '../api-routes';
import { ApiResponse, User, UserRequest, UserUpdateRequest } from '../models/api.models';

/** Aceita a resposta com envelope ({ data }) ou direta. */
const unwrap = <T>(r: ApiResponse<T> | T): T => ((r as ApiResponse<T>)?.data ?? r) as T;

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);

  /** O id do usuário vem com nomes diferentes conforme a versão da API. */
  static idOf(u: User): number | undefined {
    return u.idUser ?? u.userId ?? u.id;
  }

  list(): Observable<User[]> {
    return this.http
      .get<ApiResponse<User[]> | User[]>(API.usersList)
      .pipe(map((r) => (Array.isArray(r) ? r : (unwrap(r) ?? []))));
  }

  register(body: UserRequest): Observable<User> {
    return this.http.post<ApiResponse<User>>(API.usersRegister, body).pipe(map(unwrap));
  }

  update(id: number, body: UserUpdateRequest): Observable<User> {
    return this.http.put<ApiResponse<User>>(API.usersUpdate(id), body).pipe(map(unwrap));
  }

  delete(id: number): Observable<unknown> {
    return this.http.delete(API.usersDelete(id));
  }
}
