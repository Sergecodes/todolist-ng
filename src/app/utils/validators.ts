export class Validators {
  static validateTodoForm(form: any, persons: any[]): { [key: string]: string } {
    const errors: { [key: string]: string } = {};

    // Titre validation (min 3 chars after trim)
    const titre = form.titre?.trim() || '';
    if (titre.length < 3) {
      errors['titre'] = 'Le titre doit contenir au moins 3 caractères';
    }

    // Person validation
    if (!form.personId) {
      errors['personId'] = 'Veuillez sélectionner une personne';
    }

    // Date validation
    if (!form.startDate) {
      errors['startDate'] = 'La date de début est requise';
    }
    if (!form.endDate) {
      errors['endDate'] = 'La date de fin est requise';
    }
    if (form.startDate && form.endDate) {
      const start = new Date(form.startDate);
      const end = new Date(form.endDate);
      if (start > end) {
        errors['endDate'] = 'La date de fin doit être postérieure à la date de début';
      }
    }

    return errors;
  }

  static validatePersonForm(form: any, existingPersons: any[], editingId?: string): { [key: string]: string } {
    const errors: { [key: string]: string } = {};

    // Name validation (min 3 chars after trim)
    const name = form.name?.trim() || '';
    if (name.length < 3) {
      errors['name'] = 'Le nom doit contenir au moins 3 caractères';
    }

    // Unique name validation
    const nameExists = existingPersons.some(p => 
      p.name.toLowerCase() === name.toLowerCase() && p.id !== editingId
    );
    if (nameExists) {
      errors['name'] = 'Ce nom existe déjà';
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email || !emailRegex.test(form.email)) {
      errors['email'] = 'L\'email doit être valide';
    }

    // Phone validation
    if (!form.phone || form.phone.trim().length < 3) {
      errors['phone'] = 'Le téléphone est requis';
    }

    return errors;
  }
}
