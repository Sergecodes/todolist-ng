import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Todo, Person } from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class ExportService {

  exportTodosToExcel(todos: Todo[], persons: Person[]): void {
    const data = todos.map(todo => {
      const person = persons.find(p => p.id === todo.person.id);
      return {
        'Titre': todo.titre,
        'Personne': person ? person.name : 'Aucune',
        'Date début': new Date(todo.startDate).toLocaleDateString('fr-FR'),
        'Date fin': todo.endDate ? new Date(todo.endDate).toLocaleDateString('fr-FR') : '',
        'Priorité': todo.priority,
        'Labels': todo.labels.join(', '),
        'Statut': todo.completed ? 'Terminé' : 'En cours',
        'Description': todo.description
      };
    });

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Tâches');
    XLSX.writeFile(wb, `taches_${new Date().toISOString().split('T')[0]}.xlsx`);
  }

  exportPersonsToExcel(persons: Person[]): void {
    const data = persons.map(person => ({
      'Nom': person.name,
      'Email': person.email,
      'Téléphone': person.phone
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Personnes');
    XLSX.writeFile(wb, `personnes_${new Date().toISOString().split('T')[0]}.xlsx`);
  }

  exportTodosToPDF(todos: Todo[], persons: Person[]): void {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text('Liste des Tâches', 14, 20);
    
    const tableData = todos.map(todo => {
      const person = persons.find(p => p.id === todo.person.id);
      return [
        todo.titre,
        person ? person.name : 'Aucune',
        new Date(todo.startDate).toLocaleDateString('fr-FR'),
        todo.endDate ? new Date(todo.endDate).toLocaleDateString('fr-FR') : '',
        todo.priority,
        todo.labels.join(', '),
        todo.completed ? 'Terminé' : 'En cours'
      ];
    });

    autoTable(doc, {
      head: [['Titre', 'Personne', 'Début', 'Fin', 'Priorité', 'Labels', 'Statut']],
      body: tableData,
      startY: 30,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [52, 73, 94] }
    });

    doc.save(`taches_${new Date().toISOString().split('T')[0]}.pdf`);
  }

  exportPersonsToPDF(persons: Person[]): void {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text('Liste des Personnes', 14, 20);
    
    const tableData = persons.map(person => [
      person.name,
      person.email,
      person.phone
    ]);

    autoTable(doc, {
      head: [['Nom', 'Email', 'Téléphone']],
      body: tableData,
      startY: 30,
      styles: { fontSize: 10 },
      headStyles: { fillColor: [52, 73, 94] }
    });

    doc.save(`personnes_${new Date().toISOString().split('T')[0]}.pdf`);
  }
}
