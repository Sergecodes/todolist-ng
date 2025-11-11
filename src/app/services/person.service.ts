import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Person } from '../models/task.model';
import { API_URL } from '../constants/app.constants';

@Injectable({
  providedIn: 'root'
})
export class PersonService {
  private personsSubject = new BehaviorSubject<Person[]>([]);
  public persons$ = this.personsSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadPersons();
  }

  loadPersons(): void {
    this.http.get<Person[]>(`${API_URL}/persons`).subscribe({
      next: (persons) => this.personsSubject.next(persons),
      error: (error) => console.error('Error loading persons:', error)
    });
  }

  getPersons(): Observable<Person[]> {
    return this.http.get<Person[]>(`${API_URL}/persons`).pipe(
      tap(persons => this.personsSubject.next(persons))
    );
  }

  getPerson(id: string): Observable<Person> {
    return this.http.get<Person>(`${API_URL}/persons/${id}`);
  }

  addPerson(person: Omit<Person, 'id'>): Observable<Person> {
    return this.http.post<Person>(`${API_URL}/persons`, person).pipe(
      tap(() => this.loadPersons())
    );
  }

  updatePerson(id: string, person: Partial<Person>): Observable<Person> {
    return this.http.patch<Person>(`${API_URL}/persons/${id}`, person).pipe(
      tap(() => this.loadPersons())
    );
  }

  deletePerson(id: string): Observable<void> {
    return this.http.delete<void>(`${API_URL}/persons/${id}`).pipe(
      tap(() => this.loadPersons())
    );
  }
}
