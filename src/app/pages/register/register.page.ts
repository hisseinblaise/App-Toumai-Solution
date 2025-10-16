import { Component, OnInit, signal, computed } from '@angular/core';
import { FormControl, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ChangeDetectionStrategy, inject } from '@angular/core';
import { IonicModule } from "@ionic/angular";

// 🧩 Fonction de validation personnalisée : vérifie la correspondance des mots de passe
// ✅ VERSION CORRIGÉE
export const passwordsMatchValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const formGroup = control as FormGroup; // Cast pour accéder aux méthodes spécifiques de FormGroup
  const password = formGroup.get('password');
  const confirmPassword = formGroup.get('confirmPassword');

  if (password && confirmPassword && password.value !== confirmPassword.value) {
    return { passwordsMismatch: true };
  }
  return null;
};
// 🧩 Service d'authentification simulé
class AuthService {
  private router = inject(Router);

  async register(data: { email: string; password: string; nni?: string; profileImage?: string }): Promise<boolean> {
    console.log(`Tentative d'enregistrement pour : ${data.email}`);
    console.log(`Données utilisateur: NNI=${data.nni || 'N/A'}, Image=${data.profileImage ? 'Présente' : 'Absente'}`);

    // Simulation d'une requête API
    await new Promise(resolve => setTimeout(resolve, 1500));

    console.log(`Utilisateur enregistré : ${data.email}`);
    localStorage.setItem('auth_token', 'simulated_jwt_token_new_user');
    localStorage.setItem('user_role', 'Membre');
    this.router.navigate(['/dashboard']);
    return true;
  }
}

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['register.page.scss'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, IonicModule,RouterLink],
  providers: [AuthService],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterPage implements OnInit {
  private authService = inject(AuthService);
  // private router = inject(Router);

  // ⚙️ Signaux
  isSubmitting = signal(false);
errorMsg = signal<string | null>(null);
fileName = signal<string | null>(null);
isRegistered = signal(false); // Nouveau signal pour l'état d'inscription

  // 🧾 Formulaire d'inscription avec validateur personnalisé
  registerForm = new FormGroup({
  nni: new FormControl<string | null>(null),
  email: new FormControl<string>('', [Validators.required, Validators.email]),
  password: new FormControl<string>('', [Validators.required, Validators.minLength(6)]),
  confirmPassword: new FormControl<string>('', [Validators.required]),
  profileImage: new FormControl<string | null>(null),
}, { validators: passwordsMatchValidator });


  // 🎯 Getters pratiques
  get nni() { return this.registerForm.get('nni'); }
  get email() { return this.registerForm.get('email'); }
  get password() { return this.registerForm.get('password'); }
  get confirmPassword() { return this.registerForm.get('confirmPassword'); }
  get profileImage() { return this.registerForm.get('profileImage'); }

  // ✅ Vérifie si le formulaire est valide et non en cours de soumission
  isFormValid = computed(() => this.registerForm.valid && !this.isSubmitting());

  ngOnInit() {
    if (localStorage.getItem('auth_token')) {
      // this.router.navigate(['/dashboard']);
    }
  }

  // 📁 Gestion de la sélection de fichier
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      this.fileName.set(file.name);

      const reader = new FileReader();
      reader.onload = () => {
        this.registerForm.controls['profileImage'].setValue(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      this.fileName.set(null);
      this.registerForm.controls['profileImage'].setValue(null);
    }
  }

  // 🚀 Soumission du formulaire
  // async onSubmit(): Promise<void> {
  //   if (this.registerForm.invalid) {
  //     this.registerForm.markAllAsTouched();
  //     return;
  //   }

  //   this.isSubmitting.set(true);
  //   this.errorMsg.set(null);

  //   const { email, password, nni, profileImage } = this.registerForm.value;

  //   try {
  //     const userData = {
  //       email: email!,
  //       password: password!,
  //       nni: nni || undefined,
  //       profileImage: profileImage || undefined,
  //     };

  //     const success = await this.authService.register(userData);

  //     if (!success) {
  //       this.errorMsg.set("Échec de l'inscription. Veuillez réessayer.");
  //     }
  //   } catch (error) {
  //     console.error('Erreur d’inscription:', error);
  //     this.errorMsg.set("Une erreur s’est produite. Veuillez vérifier la connexion au serveur.");
  //   } finally {
  //     this.isSubmitting.set(false);
  //   }
  // }
 // 🚀 Soumission du formulaire
async onSubmit(): Promise<void> {
    if (this.registerForm.invalid) {
        this.registerForm.markAllAsTouched();
        return;
    }

    this.isSubmitting.set(true);
    this.errorMsg.set(null);

    // 1. Déstructurez les valeurs du formulaire
    const { email, password, nni, profileImage } = this.registerForm.value;

    try {
        // 2. DÉCLAREZ ET INITIALISEZ 'userData' ICI
        const userData = {
            email: email!,
            password: password!,
            nni: nni || undefined,
            profileImage: profileImage || undefined,
        };

        // 3. Utilisez 'userData' dans l'appel de service
        const success = await this.authService.register(userData);
        
        // ... le reste de la logique de succès/échec
        
    } catch (error) {
        console.error('Erreur d’inscription:', error);
        this.errorMsg.set("Une erreur s’est produite. Veuillez vérifier la connexion au serveur.");
    } finally {
        this.isSubmitting.set(false);
    }
} 
}
