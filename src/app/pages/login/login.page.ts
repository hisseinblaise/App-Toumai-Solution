import { Component, OnInit, signal, computed } from '@angular/core';
import { FormControl, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

import { Router } from '@angular/router';
import { ChangeDetectionStrategy, inject } from '@angular/core';


// Simuler un Service d'Authentification
class AuthService {
  private router = inject(Router);

  // Méthode simulant l'appel à l'API REST de Node.js pour la connexion
  async login(email: string, password: string): Promise<boolean> {
    console.log(`Tentative de connexion pour : ${email}`);
    // Ici, le code réel ferait un fetch ou httpClient.post vers /api/auth/login
    // et gérerait le token JWT dans localStorage ou un service de persistance.

    await new Promise(resolve => setTimeout(resolve, 1500)); // Simuler le délai API

    if (email === 'admin@toumai.com' && password === 'password') {
      // Simuler le stockage d'un token JWT (dans le monde réel, ce serait sécurisé)
      localStorage.setItem('auth_token', 'simulated_jwt_token');
      localStorage.setItem('user_role', 'Admin');
      this.router.navigate(['/dashboard']);
      return true;
    } else if (email === 'membre@toumai.com' && password === 'password') {
      localStorage.setItem('auth_token', 'simulated_jwt_token_member');
      localStorage.setItem('user_role', 'Membre');
      this.router.navigate(['/dashboard']);
      return true;
    } else {
      return false;
    }
  }
}
@Component({
  selector: 'app-login',
  // --- TEMPLATE (équivalent login.html) ---
  templateUrl: './login.page.html',

  styleUrl: './login.page.scss',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule, CommonModule, FormsModule, IonicModule ],
  providers: [AuthService],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);

  // Signaux pour gérer l'état de l'interface utilisateur
  isSubmitting = signal(false);
  errorMsg = signal<string | null>(null);

  // Formulaire réactif pour la connexion
  loginForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required]),
  });

  // Propriété calculée pour l'état de soumission
  isFormValid = computed(() => this.loginForm.valid && !this.isSubmitting());

  ngOnInit() {
    // Redirection si l'utilisateur est déjà connecté (vérification du token simulé)
    if (localStorage.getItem('auth_token')) {
      this.router.navigate(['/dashboard']);
    }
  }

  async onSubmit(): Promise<void> {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.errorMsg.set(null); // Réinitialiser l'erreur

    const { email, password } = this.loginForm.value;

    try {
      const success = await this.authService.login(email!, password!);

      if (!success) {
        this.errorMsg.set('Identifiants incorrects. Veuillez réessayer.');
        this.isSubmitting.set(false);
      }
      // La redirection se fait dans le service en cas de succès
    } catch (error) {
      console.error('Erreur de connexion:', error);
      this.errorMsg.set('Une erreur s\'est produite. Veuillez vérifier la connexion au serveur.');
      this.isSubmitting.set(false);
    }
  }
}
